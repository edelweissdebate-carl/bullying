// Sends email through Resend (https://resend.com) using plain fetch, no dependencies.
// Env vars: RESEND_API_KEY, FROM_EMAIL, COUNSELOR_EMAIL

const esc = (s = "") =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

async function sendMail({ to, bcc, subject, html, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.FROM_EMAIL || "Sanctuary Connect <onboarding@resend.dev>";

  if (!key) {
    // Local/preview: don't fail, just show what would have been sent.
    if (process.env.VERCEL_ENV === "production") {
      throw new Error("Email is not configured (missing RESEND_API_KEY).");
    }
    console.log("\n[DRY RUN – no RESEND_API_KEY] Email would be sent:");
    console.log({ from, to, bcc, subject, replyTo });
    return { dryRun: true };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      ...(bcc && bcc.length ? { bcc } : {}),
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Resend error ${res.status}: ${text}`);
  }
  return res.json();
}

module.exports = { sendMail, esc };
