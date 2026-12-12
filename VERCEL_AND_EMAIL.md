# Updating zainith.vercel.app + setting up contact email

Your site is already live at **https://zainith.vercel.app**. This guide updates it with the new version and makes the contact form send real email. Your existing Vercel project stays as it is.

---

## Step 0 — Replace the exposed API key (do this first)

An API key that was ever shared must be treated as stolen.

1. Open https://resend.com/api-keys
2. Find the old key, click **⋯ → Delete** (revoke it).
3. Click **Create API Key**: name `zainith-portfolio`, permission **Sending access**, then **Add**.
4. Copy the new key and keep it only in your clipboard for Step 2. **Never** paste it into a chat, a file, GitHub or this README.

---

## Step 1 — Check which email your Resend account uses

The sender `onboarding@resend.dev` is Resend's **test sender**. Resend only delivers it to **the email address your Resend account was created with**.

- **Resend account email = `zainulabdeen34554@gmail.com`** → you're fine. Continue with Step 2.
- **Resend account uses a different email** → messages to `zainulabdeen34554@gmail.com` will be rejected with a 403 error, and the form will show "could not be sent". You have two fixes:
  1. **Recommended:** verify a domain in Resend (Resend → **Domains → Add Domain**, then add the DNS records it shows at your domain provider and wait for "Verified"). Then set `CONTACT_FROM_EMAIL` to a sender on that domain, e.g. `Zain Ul Abdeen <hello@yourdomain.com>`. *Note: a `vercel.app` address can't be verified; you need your own domain.*
  2. Or create a Resend account using `zainulabdeen34554@gmail.com` and make the API key there.

To check: Resend → your profile / **Settings → Team** shows the account email.

---

## Step 2 — Add the 3 environment variables privately in Vercel

1. Open https://vercel.com/dashboard and click the project behind **zainith.vercel.app**.
2. **Settings → Environment Variables.**
3. Add each one (Environments: tick **Production**, **Preview** and **Development**):

| Key | Value | Sensitive? |
| --- | --- | --- |
| `RESEND_API_KEY` | the new key from Step 0 | **Yes**, tick "Sensitive" |
| `CONTACT_TO_EMAIL` | `zainulabdeen34554@gmail.com` | No |
| `CONTACT_FROM_EMAIL` | `Zain Ul Abdeen <onboarding@resend.dev>` | No |

4. Click **Save** after each one.

Vercel stores these on the server. The site's code reads them only inside `src/app/api/contact/route.ts`; they never reach the browser.

---

## Step 3 — Put the new version online (redeploy)

Use the way your project is connected:

**A. Connected to GitHub (most common).** In Vercel, **Settings → Git** shows a repository.
1. Unzip the new project over your local copy (keep your `.git` folder if you have one).
2. Upload it to **that same repository**:
   ```powershell
   cd C:\Dev\za-portfolio
   powershell -ExecutionPolicy Bypass -File .\upload-to-github.ps1
   ```
3. Vercel builds and deploys automatically. Watch **Deployments** until it says **Ready** (about 1–2 minutes).

**B. Not connected to Git** (deployed with the Vercel CLI):
```powershell
cd C:\Dev\za-portfolio
npm install
npx vercel --prod
```
Choose your existing project when asked.

**Only changed environment variables?** Go to **Deployments**, click **⋯** on the latest one, then **Redeploy**. Variables only take effect after a redeploy.

---

## Step 4 — Test the contact form

1. Open https://zainith.vercel.app and scroll to **Contact**.
2. The yellow "Contact delivery is not configured yet" notice must be **gone**. If it's still there, a variable is missing or you didn't redeploy.
3. Fill in name, a real email, subject and a message of at least 20 characters, then click **Send message**.
4. You should see **"Message sent."** The site only shows this when Resend actually accepted the email.

## Step 5 — Verify delivery

1. Check the inbox of `zainulabdeen34554@gmail.com`, **including Spam / Promotions**. The subject starts with `[Portfolio]`.
2. Click **Reply**: it goes straight to the visitor's email (the form sets reply-to).
3. Resend → **Emails** shows each message with its status (Delivered, Bounced and so on).

If the email is in Spam, mark it "Not spam" once. With a verified domain (Step 1, fix 1), deliverability improves further.

---

## Troubleshooting

| What you see | Cause | Fix |
| --- | --- | --- |
| Yellow "not configured" notice | One of the 3 variables is missing, or no redeploy since adding it | Check Step 2, then redeploy |
| "Your message could not be sent right now" | Resend rejected the email | Vercel → project → **Logs**, look for `Contact email failed:` |
| Logs: `403 … only send testing emails to your own email address` | Resend account email ≠ `CONTACT_TO_EMAIL` | Step 1 |
| Logs: `401 … API key is invalid` | Wrong, old or revoked key | Make a new key (Step 0), update `RESEND_API_KEY`, redeploy |
| Logs: `403 … domain is not verified` | `CONTACT_FROM_EMAIL` uses an unverified domain | Finish domain verification, or go back to `onboarding@resend.dev` |
| "Too many messages in a short time" | Spam protection: 5 messages per 10 minutes per visitor | Wait 10 minutes |
| Deployment fails | Build error | **Deployments → the failed one → Build Logs**; send a screenshot of the red error |
| Old content still showing | Browser cache | Hard refresh with `Ctrl + F5` |

---

## Security checklist
- [ ] Old key revoked in Resend (Step 0)
- [ ] New key only in Vercel, marked Sensitive
- [ ] No `.env.local` in GitHub (the upload script blocks it)
- [ ] Key never pasted in chats, README or code
