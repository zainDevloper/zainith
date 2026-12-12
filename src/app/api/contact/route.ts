import { connection } from "next/server";
import { validateContact, type ContactInput, type ContactResponse } from "@/lib/contact";

/**
 * CONTACT API
 *
 * Sends contact-form messages by email using Resend (https://resend.com),
 * through its REST API, so no extra package is needed.
 *
 * Required environment variables (see .env.example):
 *   RESEND_API_KEY      — secret key from Resend (server only, never NEXT_PUBLIC_)
 *   CONTACT_TO_EMAIL    — inbox that receives the messages
 *   CONTACT_FROM_EMAIL  — sender address on a domain verified in Resend
 *
 * If any are missing, the API refuses to pretend: it answers "not_configured"
 * and the form tells the visitor the message was NOT sent.
 *
 * Protection: same-site requests only, JSON only, 20 KB size limit,
 * a hidden honeypot field, server-side validation, and a simple per-visitor
 * rate limit (5 messages per 10 minutes per server instance).
 */

const MAX_BODY_BYTES = 20_000;
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const hits = new Map<string, number[]>();

/** Best-effort limiter. On Vercel each server instance keeps its own memory. */
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT.windowMs);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > RATE_LIMIT.max;
}

/** Blocks form posts sent from other websites. */
function crossSite(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false; // same-origin fetches from some browsers / server tools omit it
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

function config() {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  return apiKey && to && from ? { apiKey, to, from } : null;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const json = (body: ContactResponse | { configured: boolean }, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Lets the form know (at request time) whether email delivery is set up. */
export async function GET() {
  await connection();
  return json({ configured: config() !== null });
}

export async function POST(request: Request) {
  if (crossSite(request)) return json({ ok: false, code: "bad_request" }, 403);
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return json({ ok: false, code: "bad_request" }, 415);
  }
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) return json({ ok: false, code: "rate_limited" }, 429);

  let body: ContactInput;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ ok: false, code: "bad_request" }, 413);
    const raw = JSON.parse(text);
    body = {
      name: String(raw?.name ?? ""),
      email: String(raw?.email ?? ""),
      subject: String(raw?.subject ?? ""),
      message: String(raw?.message ?? ""),
      company: String(raw?.company ?? ""),
    };
  } catch {
    return json({ ok: false, code: "bad_request" }, 400);
  }

  // Honeypot filled in → almost certainly a bot. Reject without sending.
  if (body.company) return json({ ok: false, code: "spam" }, 400);

  const errors = validateContact(body);
  if (Object.keys(errors).length > 0) return json({ ok: false, code: "invalid", errors }, 422);

  const cfg = config();
  if (!cfg) return json({ ok: false, code: "not_configured" }, 503);

  const name = body.name.trim();
  const email = body.email.trim();
  const subject = body.subject.trim();
  const message = body.message.trim();

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: cfg.from,
        to: [cfg.to],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
        html: `<p><strong>From:</strong> ${escapeHtml(name)} &lt;${escapeHtml(email)}&gt;</p>
<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
<hr />
<p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
      }),
    });

    if (!res.ok) {
      // Log details on the server only; never send provider errors to the browser.
      console.error("Contact email failed:", res.status, await res.text().catch(() => ""));
      return json({ ok: false, code: "delivery_failed" }, 502);
    }
    return json({ ok: true });
  } catch (err) {
    console.error("Contact email error:", err);
    return json({ ok: false, code: "delivery_failed" }, 502);
  }
}
