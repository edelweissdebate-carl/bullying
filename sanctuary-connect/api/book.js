const crypto = require("crypto");
const { findVolunteer } = require("./_lib/volunteers");
const { sendMail, esc } = require("./_lib/mail");

const TOPIC_LABELS = {
  stress: "School stress & pressure",
  friends: "Friendships & feeling alone",
  teasing: "Teasing or being left out",
  family: "Worries at home",
  bullying: "Bullying",
  online: "Online / cyberbullying",
  unsafe: "Feeling unsafe or hopeless",
};

const MODE_LABELS = {
  email: "Email",
  phone: "Phone number",
  facebook: "Facebook",
  irl: "In person (IRL)",
};

const clean = (v, max = 300) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

function parseBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch { return {}; }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const b = parseBody(req);

  // Honeypot for bots
  if (b.website) return res.status(200).json({ ok: true });

  // 1) Consent must be given
  if (b.consent !== true) {
    return res.status(400).json({ error: "Data privacy consent is required before we can take your details." });
  }

  // 2) Who is being booked
  const isCounselor = b.volunteerId === "counselor";
  const volunteer = isCounselor ? null : findVolunteer(b.volunteerId);
  if (!isCounselor && !volunteer) return res.status(400).json({ error: "Please choose a volunteer." });

  // 3) Personal info
  const name = clean(b.name, 80);
  const gradeSection = clean(b.gradeSection, 60);
  if (name.length < 2) return res.status(400).json({ error: "Please enter your name." });
  if (gradeSection.length < 2) return res.status(400).json({ error: "Please enter your grade & section." });

  // 4) Contact modes: at least one, each with its required detail
  const modes = b.contact && typeof b.contact === "object" ? b.contact : {};
  const contact = [];
  const email = clean(modes.email, 120);
  const phone = clean(modes.phone, 30);
  const facebook = clean(modes.facebook, 150);
  const irl = clean(modes.irl, 200);
  if (email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "That email address doesn't look right." });
    contact.push(["email", email]);
  }
  if (phone) {
    if (!/^[+\d][\d\s\-()]{6,}$/.test(phone)) return res.status(400).json({ error: "That phone number doesn't look right." });
    contact.push(["phone", phone]);
  }
  if (facebook) contact.push(["facebook", facebook]);
  if (irl) contact.push(["irl", irl]);
  if (!contact.length) {
    return res.status(400).json({ error: "Please tell us at least one way the volunteer can reach you (email, phone, Facebook, or in person)." });
  }

  // 5) Slot (volunteers only)
  let slotLabel = "Call-back requested (no fixed time)";
  if (!isCounselor) {
    const date = clean(b.date, 10);
    const time = clean(b.time, 12);
    const d = new Date(date + "T00:00:00");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const diffDays = (d - today) / 86400000;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(d) || diffDays < 0 || diffDays > 21) {
      return res.status(400).json({ error: "Please pick a valid date." });
    }
    if (!volunteer.days.includes(d.getDay()) || !volunteer.times.includes(time)) {
      return res.status(400).json({ error: "That time slot isn't available. Please pick another." });
    }
    slotLabel = `${d.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" })} · ${time}`;
  }

  const topic = TOPIC_LABELS[clean(b.topic, 20)] || "Not specified";
  const note = clean(b.note, 600);
  const ref = "SC-" + crypto.randomBytes(3).toString("hex").toUpperCase();
  const counselorEmail = process.env.COUNSELOR_EMAIL;
  const toEmail = isCounselor ? counselorEmail : volunteer.email;

  if (!toEmail) return res.status(500).json({ error: "Guidance Counselor email is not set up yet." });

  const contactRows = contact
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#6b7280">${MODE_LABELS[k]}</td><td style="padding:6px 0"><strong>${esc(v)}</strong></td></tr>`)
    .join("");

  const html = `
  <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:auto;color:#1F2A44">
    <div style="background:#1F2A44;color:#fff;padding:22px 26px;border-radius:14px 14px 0 0">
      <div style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;opacity:.75">Sanctuary Connect</div>
      <div style="font-size:22px;margin-top:4px">${isCounselor ? "New request for the Guidance Counselor" : "You have a new booking"}</div>
    </div>
    <div style="background:#fff;border:1px solid #e8e1d3;border-top:0;padding:24px 26px;border-radius:0 0 14px 14px">
      <p>Hi ${isCounselor ? "Counselor" : esc(volunteer.name.replace("Volunteer ", ""))}, a learner has reached out${isCounselor ? " and asked for a counselor call-back" : " and booked a session with you"}.</p>
      <table style="font-size:15px;border-collapse:collapse">
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Reference</td><td><strong>${ref}</strong></td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Learner</td><td><strong>${esc(name)}</strong></td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Grade &amp; section</td><td><strong>${esc(gradeSection)}</strong></td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">When</td><td><strong>${esc(slotLabel)}</strong></td></tr>
        <tr><td style="padding:6px 12px 6px 0;color:#6b7280">Concern</td><td><strong>${esc(topic)}</strong></td></tr>
      </table>
      <h3 style="margin:22px 0 6px;font-size:15px">How to reach them</h3>
      <table style="font-size:15px;border-collapse:collapse">${contactRows}</table>
      ${note ? `<h3 style="margin:22px 0 6px;font-size:15px">Their note</h3><p style="background:#faf6ee;padding:12px 14px;border-radius:10px;margin:0">${esc(note)}</p>` : ""}
      <p style="margin-top:22px;padding:12px 14px;background:#eef6f5;border-radius:10px;font-size:14px">
        <strong>Reminder:</strong> keep this private and stay within peer support. If anything serious comes up (threats, abuse, self-harm), stop and refer the learner to the Guidance Counselor right away.
      </p>
    </div>
  </div>`;

  try {
    await sendMail({
      to: toEmail,
      bcc: !isCounselor && counselorEmail ? [counselorEmail] : undefined, // Guidance keeps a copy of every booking
      subject: `${isCounselor ? "Counselor request" : "New booking"} ${ref} · ${slotLabel}`,
      html,
    });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "We couldn't send the notification. Please try again in a moment." });
  }

  return res.status(200).json({
    ok: true,
    ref,
    when: slotLabel,
    who: isCounselor ? "the Guidance Counselor" : volunteer.name,
    contactModes: contact.map(([k]) => MODE_LABELS[k]),
  });
};
