const { findVolunteer } = require("./_lib/volunteers");
const { sendMail, esc } = require("./_lib/mail");

const clean = (v, max = 800) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  let b = req.body;
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true });

  const volunteer = findVolunteer(b.volunteerId);
  const rating = Number(b.rating);
  if (!volunteer) return res.status(400).json({ error: "Please choose the volunteer you met." });
  if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ error: "Please give a rating from 1 to 5." });

  const counselor = process.env.COUNSELOR_EMAIL;
  if (!counselor) return res.status(500).json({ error: "Feedback inbox is not set up yet." });

  const comment = clean(b.comment);
  const safe = b.feltSafe === "yes" ? "Yes" : b.feltSafe === "no" ? "No" : "Not answered";

  try {
    await sendMail({
      to: counselor,
      subject: `Private feedback · ${volunteer.name} · ${rating}/5`,
      html: `<div style="font-family:Segoe UI,Arial,sans-serif;max-width:520px;color:#1F2A44">
        <h2 style="margin:0 0 8px">Private session feedback</h2>
        <p style="color:#6b7280;margin:0 0 16px">For Guidance coaching only. Not shown publicly.</p>
        <p><strong>Volunteer:</strong> ${esc(volunteer.name)}<br>
           <strong>Rating:</strong> ${"★".repeat(rating)}${"☆".repeat(5 - rating)} (${rating}/5)<br>
           <strong>Felt safe &amp; respected:</strong> ${safe}</p>
        ${comment ? `<p style="background:#faf6ee;padding:12px 14px;border-radius:10px">${esc(comment)}</p>` : ""}
      </div>`,
    });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: "We couldn't send your feedback. Please try again." });
  }
  res.status(200).json({ ok: true });
};
