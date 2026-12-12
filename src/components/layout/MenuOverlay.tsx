"use client";

import { useEffect, useRef, type RefObject } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { contact, profile, sections } from "@/content/site";
import { EASE as ease } from "@/lib/motion";

type Props = {
  open: boolean;
  active: string;
  onClose: () => void;
  onNavigate: (id: string) => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
};


/**
 * Full-screen menu. Opens with a circular reveal from the menu button,
 * closes with Escape, and keeps keyboard focus inside while open.
 */
export function MenuOverlay({ open, active, onClose, onNavigate, toggleRef }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  // Escape to close + keep Tab focus inside the menu (and its toggle button).
  useEffect(() => {
    if (!open) return;
    const first = panel.current?.querySelector<HTMLElement>("a,button");
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;
      const items = [
        toggleRef.current,
        ...panel.current.querySelectorAll<HTMLElement>("a[href],button"),
      ].filter(Boolean) as HTMLElement[];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose, toggleRef]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="site-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-40 overflow-y-auto bg-void/95 backdrop-blur-2xl"
          initial={{ clipPath: "circle(0% at calc(100% - 64px) 44px)" }}
          animate={{ clipPath: "circle(150% at calc(100% - 64px) 44px)" }}
          exit={{ clipPath: "circle(0% at calc(100% - 64px) 44px)" }}
          transition={{ duration: 0.85, ease }}
          data-lenis-prevent
        >
          {/* atmosphere */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_80%_10%,rgba(47,107,255,0.22),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(139,108,255,0.14),transparent_50%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#c9d2e3_1px,transparent_1px),linear-gradient(to_bottom,#c9d2e3_1px,transparent_1px)] [background-size:80px_80px]"
          />

          <div className="relative mx-auto grid min-h-full max-w-6xl gap-16 px-6 pb-16 pt-32 md:px-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <nav aria-label="Sections">
              <ol className="space-y-1">
                {sections.map((s, i) => {
                  const isActive = active === s.id;
                  return (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.05, ease }}
                    >
                      <a
                        href={`#${s.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(s.id);
                        }}
                        aria-current={isActive ? "location" : undefined}
                        className="group flex items-baseline gap-5 py-1.5 focus-visible:outline-offset-8"
                      >
                        <span
                          className={`w-8 font-mono text-xs tracking-widest ${isActive ? "text-cyan" : "text-mist"}`}
                        >
                          0{i + 1}
                        </span>
                        <span
                          className={`font-display text-4xl font-semibold tracking-tight transition-[color,transform] duration-500 ease-cinematic group-hover:translate-x-3 sm:text-5xl md:text-6xl ${
                            isActive ? "text-white" : "text-silver/45 group-hover:text-white"
                          }`}
                        >
                          {s.label}
                        </span>
                        {isActive && (
                          <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-cyan sm:inline">
                            ● You are here
                          </span>
                        )}
                      </a>
                    </motion.li>
                  );
                })}
              </ol>
            </nav>

            <motion.aside
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.8, delay: 0.45 }}
              className="space-y-8 border-t border-white/10 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"
            >
              <div>
                <p className="eyebrow mb-3">{profile.brand}</p>
                <p className="font-display text-2xl text-white">{profile.name}</p>
                <p className="mt-1 text-mist">{profile.title}</p>
              </div>
              <p className="max-w-sm leading-relaxed text-silver/70">{profile.tagline}</p>
              <div className="space-y-2 text-sm">
                {contact.email ? (
                  <a className="text-cyan hover:underline" href={`mailto:${contact.email}`}>
                    {contact.email}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate("contact")}
                    className="text-cyan underline-offset-4 hover:underline"
                  >
                    Send a message →
                  </button>
                )}
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-mist">
                Press Esc to close
              </p>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
