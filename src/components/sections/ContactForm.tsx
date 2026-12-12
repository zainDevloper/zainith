"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Loader2, Send, Info } from "lucide-react";
import { Magnetic } from "@/components/motion/Magnetic";
import {
  LIMITS,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactInput,
  type ContactResponse,
} from "@/lib/contact";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string };

const empty: ContactInput = { name: "", email: "", subject: "", message: "", company: "" };

const fieldMeta: { id: ContactField; label: string; type?: string; autoComplete?: string; textarea?: boolean }[] = [
  { id: "name", label: "Name", autoComplete: "name" },
  { id: "email", label: "Email", type: "email", autoComplete: "email" },
  { id: "subject", label: "Subject" },
  { id: "message", label: "Message", textarea: true },
];

/**
 * Contact form.
 * - Validates in the browser as you go, and again on the server.
 * - Shows "Message sent" ONLY when the server confirms the email was delivered
 *   to the email provider. If email isn't configured, it says so honestly.
 */
export function ContactForm() {
  const uid = useId();
  const [values, setValues] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ContactField, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [configured, setConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/contact", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled) setConfigured(d ? Boolean(d.configured) : false);
      })
      .catch(() => !cancelled && setConfigured(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const update = (field: keyof ContactInput, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (field !== "company" && touched[field]) setErrors(validateContact(next));
    if (status.kind === "error") setStatus({ kind: "idle" });
  };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    setTouched({ name: true, email: true, subject: true, message: true });
    const firstBad = fieldMeta.find((f) => found[f.id]);
    if (firstBad) {
      document.getElementById(`${uid}-${firstBad.id}`)?.focus();
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = (await res.json().catch(() => null)) as ContactResponse | null;

      if (res.ok && data?.ok === true) {
        setStatus({ kind: "sent" });
        setValues(empty);
        setTouched({});
        return;
      }
      if (data && !data.ok && data.code === "invalid") {
        setErrors(data.errors);
        setStatus({ kind: "error", message: "Please fix the highlighted fields." });
      } else if (data && !data.ok && data.code === "not_configured") {
        setConfigured(false);
        setStatus({
          kind: "error",
          message:
            "Your message was not sent: email delivery for this form isn't set up yet. Please try again later.",
        });
      } else if (data && !data.ok && data.code === "rate_limited") {
        setStatus({
          kind: "error",
          message: "Too many messages in a short time. Please wait a few minutes and try again.",
        });
      } else {
        setStatus({
          kind: "error",
          message: "Your message could not be sent right now. Please try again in a moment.",
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message: "Your message could not be sent. Please check your connection and try again.",
      });
    }
  };

  const sending = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6" aria-describedby={`${uid}-status`}>
      <AnimatePresence>
        {configured === false && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="note"
            className="flex gap-3 rounded-2xl border border-amber-300/30 bg-amber-300/[0.06] p-4 text-sm text-amber-100/90"
          >
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-300" />
            <p>
              <strong className="font-semibold">Contact delivery is not configured yet.</strong> Messages can&apos;t
              be sent from this form until email credentials are added.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Honeypot: hidden from people and screen readers, tempting for bots */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-company`}>Company</label>
        <input
          id={`${uid}-company`}
          tabIndex={-1}
          autoComplete="off"
          value={values.company}
          onChange={(e) => update("company", e.target.value)}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {fieldMeta.map((f) => {
          const id = `${uid}-${f.id}`;
          const err = touched[f.id] ? errors[f.id] : undefined;
          const common = {
            id,
            name: f.id,
            value: values[f.id],
            disabled: sending,
            "aria-invalid": err ? true : undefined,
            "aria-describedby": err ? `${id}-error` : f.textarea ? `${id}-hint` : undefined,
            onBlur: () => {
              setTouched((t) => ({ ...t, [f.id]: true }));
              setErrors(validateContact(values));
            },
            className: `peer w-full rounded-xl border bg-void/60 px-4 pb-3 pt-6 text-base text-white outline-none transition-colors duration-300 placeholder:text-transparent focus:border-cyan/70 focus:bg-void/80 disabled:opacity-60 ${
              err ? "border-red-400/70" : "border-white/10 hover:border-white/20"
            }`,
            placeholder: f.label,
          };
          return (
            <div key={f.id} className={`relative ${f.textarea || f.id === "subject" ? "sm:col-span-2" : ""}`}>
              {f.textarea ? (
                <textarea
                  {...common}
                  rows={6}
                  maxLength={LIMITS.message.max}
                  onChange={(e) => update(f.id, e.target.value)}
                  className={`${common.className} resize-y`}
                />
              ) : (
                <input
                  {...common}
                  type={f.type ?? "text"}
                  autoComplete={f.autoComplete}
                  onChange={(e) => update(f.id, e.target.value)}
                />
              )}
              <label
                htmlFor={id}
                className="pointer-events-none absolute left-4 top-2 font-mono text-[10px] uppercase tracking-[0.2em] text-mist transition-colors peer-focus:text-cyan"
              >
                {f.label}
                <span aria-hidden="true" className="text-cyan"> *</span>
              </label>
              {f.textarea && !err && (
                <p id={`${id}-hint`} className="mt-2 text-xs text-mist">
                  {values.message.trim().length}/{LIMITS.message.max} — at least {LIMITS.message.min} characters
                </p>
              )}
              {err && (
                <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 text-sm text-red-300">
                  <AlertTriangle aria-hidden="true" className="size-3.5" />
                  {err}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <Magnetic strength={0.18}>
        <button
          type="submit"
          disabled={sending}
          className="group inline-flex items-center gap-2.5 rounded-full bg-cyan px-7 py-3.5 font-medium text-void shadow-[0_0_40px_-8px_rgba(62,224,255,0.7)] transition-[transform,opacity] duration-500 ease-cinematic hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-60"
        >
          {sending ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <Send aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </>
          )}
        </button>
        </Magnetic>
        <p className="text-xs text-mist">All fields are required.</p>
      </div>

      <div id={`${uid}-status`} aria-live="polite" role="status">
        <AnimatePresence mode="wait">
          {status.kind === "sent" && (
            <motion.p
              key="sent"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-2 rounded-2xl border border-cyan/30 bg-cyan/[0.06] p-4 text-sm text-cyan"
            >
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              Message sent. Thank you — I&apos;ll reply to the email address you provided.
            </motion.p>
          )}
          {status.kind === "error" && (
            <motion.p
              key="error"
              role="alert"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-start gap-2 rounded-2xl border border-red-400/30 bg-red-400/[0.06] p-4 text-sm text-red-200"
            >
              <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {status.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}
