# Sanctuary Connect

Student-led peer-support booking site for BNCHS (Maka-Diyos). Plain HTML/CSS/JS + Vercel serverless functions. No build step.

## Deploy to Vercel
1. Put this folder in a GitHub repo (or run `npx vercel` inside it).
2. In Vercel: **Add New → Project → import the repo**. Framework preset: **Other**. No build command. Output directory: leave blank (Vercel serves `public/`).
3. **Settings → Environment Variables** (see `.env.example`):
   - `RESEND_API_KEY`: from https://resend.com (free tier is fine)
   - `FROM_EMAIL`: e.g. `Sanctuary Connect <hello@yourdomain.com>` (verify the domain in Resend)
   - `COUNSELOR_EMAIL`: Guidance Counselor's email
4. Redeploy. Done.

> Resend's test sender (`onboarding@resend.dev`) can only email the Resend account owner. To email real volunteers you must verify a domain in Resend.

## Add the real volunteers
Edit `api/_lib/volunteers.js`. Replace the sample names, emails, bios, available days (1=Mon … 5=Fri) and time slots. Emails stay on the server and are never sent to the browser.

## What the site does
- Anonymous intake with tailored follow-up questions
- Crisis bypass: serious answers or danger keywords skip volunteers → hotlines + Guidance Counselor request
- Grab/Shopee-style volunteer browsing and slot booking
- Data-privacy consent popup (must tick) appears only **before** name/contact questions
- Client must give at least one contact mode: Email, Phone, Facebook or In person
- Volunteer is emailed on every booking; the Guidance Counselor gets a copy
- Private post-session ratings go only to the Guidance Counselor

## Run locally
`npm run dev` → http://localhost:3000 (emails print to the console when no API key is set)

## Before launch, please check
- Hotline numbers in `public/app.js` (`HOTLINES`) are current
- Have the Guidance Counselor and school review the privacy notice wording
