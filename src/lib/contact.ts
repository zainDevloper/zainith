/**
 * Contact form rules, shared by the browser (instant feedback) and the
 * server (the real check — never trust the browser alone).
 */

export type ContactInput = {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Hidden "honeypot" field. Real people leave it empty; spam bots fill it in. */
  company?: string;
};

export type ContactField = "name" | "email" | "subject" | "message";
export type ContactErrors = Partial<Record<ContactField, string>>;

export const LIMITS = {
  name: { min: 2, max: 100 },
  subject: { min: 3, max: 150 },
  message: { min: 20, max: 5000 },
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(input: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < LIMITS.name.min) errors.name = "Please enter your name.";
  else if (name.length > LIMITS.name.max) errors.name = `Please keep your name under ${LIMITS.name.max} characters.`;

  if (!email) errors.email = "Please enter your email address.";
  else if (!EMAIL.test(email) || email.length > 254) errors.email = "Please enter a valid email address.";

  if (subject.length < LIMITS.subject.min) errors.subject = "Please add a short subject.";
  else if (subject.length > LIMITS.subject.max)
    errors.subject = `Please keep the subject under ${LIMITS.subject.max} characters.`;

  if (message.length < LIMITS.message.min)
    errors.message = `Please write at least ${LIMITS.message.min} characters so I understand your request.`;
  else if (message.length > LIMITS.message.max)
    errors.message = `Please keep your message under ${LIMITS.message.max} characters.`;

  return errors;
}

/** What the API answers. The form only shows success when `ok` is true. */
export type ContactResponse =
  | { ok: true }
  | { ok: false; code: "invalid"; errors: ContactErrors }
  | { ok: false; code: "not_configured" | "delivery_failed" | "bad_request" | "spam" | "rate_limited" };
