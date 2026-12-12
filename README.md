# ZA — Digital Experience

A cinematic, 3D personal portfolio for **Zain Ul Abdeen — AI Engineer | Software Developer | Automation Developer**.

Live: https://zainith.vercel.app

> I build intelligent AI agents, automation systems & next-generation software.

Seven sections (Hero, About, Services, Technologies, Projects, Journey, Contact). Each one is its own 3D environment, and all of them render in **one shared WebGL canvas**.

---

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber, Drei |
| Motion | GSAP + ScrollTrigger, Framer Motion, Lenis smooth scrolling |
| Icons | Lucide React |
| Email | Resend (REST API — no SDK needed) |
| Hosting | Vercel |

---

## Getting started

Requirements: **Node.js 20.9 or newer** and npm.

```bash
npm install        # install dependencies
npm run dev        # start the dev server → http://localhost:3000
```

Other scripts:

```bash
npm run lint       # check code quality
npm run build      # production build
npm run start      # run the production build locally
```

---

## Editing content

**All website text lives in one file: `src/content/site.ts`.**

- Change the About text, services, technologies, projects, journey and contact details there.
- Only confirmed information goes there. Anything left empty (an empty list, no links) is simply **hidden** on the site.
- FlowX Ecommerce keeps `status: "In Development"` until it's actually finished. The first project in the list is shown as the large featured card.

**Portrait:** `public/images/profile.png` (shown in Hero and About). If the file is ever removed, a "ZA" monogram appears instead. The site checks for the photo when it's built, so restart `npm run dev` or redeploy after replacing it.

---

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. **Never commit `.env.local`.**

| Variable | Required | Visible to browser | Purpose |
| --- | --- | --- | --- |
| `RESEND_API_KEY` | For the contact form | No | Secret API key from [Resend](https://resend.com) → API Keys |
| `CONTACT_TO_EMAIL` | For the contact form | No | Inbox that receives messages (`zainulabdeen34554@gmail.com`) |
| `CONTACT_FROM_EMAIL` | For the contact form | No | `Zain Ul Abdeen <onboarding@resend.dev>`, or a sender on a domain verified in Resend |
| `NEXT_PUBLIC_SITE_URL` | Optional | Yes | Only for a custom domain. Defaults to `https://zainith.vercel.app` (set in `site.ts`). |

If any of the three contact variables is missing, the form **does not pretend** to work. It shows "Contact delivery is not configured yet", and every submission reports that the message was not sent.

### Setting up Resend

1. Create a free account at [resend.com](https://resend.com).
2. **Domains → Add Domain**, then add the DNS records it shows at your domain provider and wait until it's verified.
3. **API Keys → Create API Key** and copy it into `RESEND_API_KEY`.
4. Set `CONTACT_FROM_EMAIL` to an address on the verified domain, and `CONTACT_TO_EMAIL` to your inbox.

For a quick test before you have a domain, `CONTACT_FROM_EMAIL=onboarding@resend.dev` works, but only when `CONTACT_TO_EMAIL` is your Resend account's own email address.

---

## Project structure

```
src/
  app/
    layout.tsx            fonts, SEO metadata, loading screen, navigation, the shared 3D canvas
    page.tsx              the seven sections + structured data
    api/contact/route.ts  contact form backend (Resend)
    icon.svg, opengraph-image.tsx, twitter-image.tsx, robots.ts, sitemap.ts
  components/
    layout/               Navbar, full-screen menu, preloader, scroll progress, ambient audio
    sections/             one component per section (+ their interactive parts)
    motion/               Reveal, Magnetic, page-wide GSAP scroll effects
    ui/                   Section wrapper, ProfileImage
  content/site.ts         ← all editable text
  three/
    SceneCanvas.tsx       the ONE WebGL canvas
    scenes/               one 3D scene per section
    shared/               particles, camera rig, per-section atmosphere, anchoring helpers
  lib/                    contact validation, Lenis access, motion constants, site URL
  hooks/                  active section, reduced motion, device tier
```

**How the 3D works:** each section marks an element with `data-scene-anchor="…"`, and its 3D scene follows that element on screen. The HTML layout therefore decides where the 3D appears on every screen size. Scenes that are off-screen are hidden and skip their per-frame work.

---

## Accessibility & performance

- Keyboard navigation throughout, with visible focus rings and a "Skip to content" link.
- The full-screen menu and project details close with **Esc** and keep keyboard focus inside while open.
- **Reduced motion** is respected everywhere: the 3D shows still images, scroll animations are off, and smooth scrolling is disabled.
- Phones and tablets get fewer particles, simpler geometry and a lower pixel ratio. The pixel ratio also drops automatically if the frame rate falls.
- Ambient sound is **off by default** and only starts when the speaker button is clicked.

---

## Deploying to Vercel

1. **Push to GitHub** (see below).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository. Vercel detects Next.js automatically, so keep the default build settings.
3. Under **Environment Variables**, add `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` and, once you have a domain, `NEXT_PUBLIC_SITE_URL`.
4. Click **Deploy**.
5. Optional: **Settings → Domains** to connect a custom domain. Then set `NEXT_PUBLIC_SITE_URL` to it and redeploy.

Changing environment variables requires a **redeploy** to take effect.

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "ZA — Digital Experience portfolio"
git branch -M main
git remote add origin https://github.com/<your-username>/za-portfolio.git
git push -u origin main
```

`.gitignore` already excludes `node_modules`, build output and all `.env*` files (except `.env.example`).

---

## Content honesty

This portfolio only shows confirmed information; anything unavailable is hidden rather than invented. There are no invented clients, testimonials, metrics, awards or skill percentages.
