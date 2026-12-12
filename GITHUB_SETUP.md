# Upload to GitHub & go live on Vercel — step by step

> **Already live at https://zainith.vercel.app?** To update that site and set up contact email, follow **VERCEL_AND_EMAIL.md** instead. This guide is for a brand-new setup.

This guide is for Windows. Follow the parts in order. Total time: about 20 minutes.

---

## Part 1 — One-time preparation

1. **Unzip the project** to `C:\Dev\za-portfolio`. If your old folder is there, rename the old one first (e.g. `za-portfolio-old`).
2. **Install the packages.** Open PowerShell and run:
   ```powershell
   cd C:\Dev\za-portfolio
   npm install
   npm run dev
   ```
   Open http://localhost:3000 and check that the site works. Press `Ctrl + C` in PowerShell to stop it.
3. **Install Git** (skip if you already have it): https://git-scm.com/download/win
   Use the default options, then **close and reopen PowerShell**.
4. **Create a GitHub account:** https://github.com/signup

---

## Part 2 — Upload to GitHub

### A. Create an empty repository on GitHub
1. Go to https://github.com/new
2. **Repository name:** `za-portfolio`
3. Choose **Public** or **Private** (both work with Vercel).
4. **Do NOT tick** "Add a README", ".gitignore" or "license". It must be empty.
5. Click **Create repository** and copy the URL it shows, e.g.
   `https://github.com/your-name/za-portfolio.git`

### B. Run the upload script
In PowerShell:
```powershell
cd C:\Dev\za-portfolio
powershell -ExecutionPolicy Bypass -File .\upload-to-github.ps1
```
The script will:
1. Check that Git is installed.
2. Ask for your name and email the first time.
3. Make sure no secret files (`.env.local`) or `node_modules` get uploaded.
4. Ask for a short description of the upload (just press Enter for the default).
5. Ask for the repository URL from step A (first time only).
6. Upload. A GitHub sign-in window may open the first time; sign in there.

When it says **DONE!**, refresh your repository page on GitHub and you'll see the files.

### Prefer typing the commands yourself?
```powershell
cd C:\Dev\za-portfolio
git init
git add .
git commit -m "ZA — Digital Experience portfolio"
git branch -M main
git remote add origin https://github.com/your-name/za-portfolio.git
git push -u origin main
```

### Uploading changes later
Run the same script again. It only uploads what changed:
```powershell
powershell -ExecutionPolicy Bypass -File .\upload-to-github.ps1
```

---

## Part 3 — Go live on Vercel

1. Go to https://vercel.com/signup and choose **Continue with GitHub**.
2. Click **Add New… → Project**, find `za-portfolio` and click **Import**.
3. Leave the build settings as they are (Vercel detects Next.js).
4. Open **Environment Variables** and add these (see Part 4 to get the values):

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` | your Resend API key |
   | `CONTACT_TO_EMAIL` | `zainulabdeen34554@gmail.com` |
   | `CONTACT_FROM_EMAIL` | `Zain Ul Abdeen <onboarding@resend.dev>` (see Part 4) |

5. Click **Deploy** and wait about 1–2 minutes. You'll get a live link like `https://za-portfolio.vercel.app`.

From now on, **every upload to GitHub redeploys the site automatically.**

> Changed an environment variable? Go to **Deployments**, then **⋯** on the latest one, then **Redeploy**.

---

## Part 4 — Make the contact form send email (Resend)

1. Sign up at https://resend.com
2. **API Keys → Create API Key.** Copy it; this is `RESEND_API_KEY`.
3. Choose a sender:
   - **With your own domain (recommended):** **Domains → Add Domain**, then add the DNS records it shows at your domain provider and wait for "Verified". Then use something like
     `CONTACT_FROM_EMAIL = ZA Portfolio <hello@yourdomain.com>`
   - **Quick test without a domain:**
     `CONTACT_FROM_EMAIL = onboarding@resend.dev`
     In this mode Resend only delivers to **your own Resend account email**, so set `CONTACT_TO_EMAIL` to that address.
4. Add the values in Vercel (Part 3, step 4) and redeploy.
5. Test: send yourself a message from the live site. The form only says **"Message sent"** when the email was really accepted.

To test on your own computer, copy `.env.example` to `.env.local`, fill in the same values, and run `npm run dev`.

---

## Part 5 — Optional: your own domain

1. Buy a domain (e.g. Namecheap or Cloudflare, about $10–15 a year).
2. In Vercel: **Project → Settings → Domains → Add**, then follow the DNS instructions.
3. Add the environment variable `NEXT_PUBLIC_SITE_URL = https://yourdomain.com` and redeploy. This turns on the canonical URL, the sitemap and proper share links.

---

## Never upload these
- `.env.local` or any `.env` file with real keys (only `.env.example` is safe).
- `node_modules` (Vercel installs it itself).

`.gitignore` and the upload script already protect against both.

## Problems?
| Message | Fix |
| --- | --- |
| `git is not recognized` | Install Git, then close and reopen PowerShell |
| `running scripts is disabled` | Use the full command: `powershell -ExecutionPolicy Bypass -File .\upload-to-github.ps1` |
| `remote origin already exists` | Fine. The script reuses it. |
| `failed to push… rejected` | The GitHub repository wasn't empty. Create a new empty one and use its URL. |
| Vercel build fails | Open the build log in Vercel and send me the error message |
