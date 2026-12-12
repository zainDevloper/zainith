import { ArrowUpRight, Mail } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { contact } from "@/content/site";
import { ContactForm } from "./ContactForm";

/** 07 — CONTACT. Signal-beacon 3D scene (ContactScene) + a real, honest contact form. */
export function Contact() {
  return (
    <section id="contact" data-section="contact" aria-labelledby="contact-heading" className="relative w-full">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div data-parallax="0.4" className="absolute bottom-0 left-[-10%] h-[70%] w-[60%] rounded-full bg-electric/[0.12] blur-[150px]" />
        <div data-scroll-line className="absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-cyan/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl gap-16 px-6 py-28 md:px-12 md:py-36 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="flex flex-col">
          <Reveal>
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="text-mist">07</span>
              <span aria-hidden="true" className="h-px w-8 bg-cyan/50" />
              Contact
            </p>
            <h2
              id="contact-heading"
              className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-white md:text-6xl"
            >
              {contact.heading}
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-silver/70">{contact.intro}</p>
          </Reveal>

          <div data-scene-anchor="contact" aria-hidden="true" className="relative my-6 h-56 w-full sm:h-72 lg:my-auto lg:h-80" />

          <Reveal className="space-y-5">
            {contact.email && (
              <div className="flex items-center gap-3">
                <Mail aria-hidden="true" className="size-4 shrink-0 text-cyan" />
                <a href={`mailto:${contact.email}`} className="break-all text-silver hover:text-cyan">
                  {contact.email}
                </a>
              </div>
            )}
            {contact.socials.length > 0 && (
              <ul className="flex flex-wrap items-center gap-3" aria-label="Social links">
                {contact.socials.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 rounded-full border border-white/10 px-4 py-2 text-sm text-silver transition-colors hover:border-cyan/50 hover:text-white"
                    >
                      {s.label}
                      <ArrowUpRight aria-hidden="true" className="size-3.5 transition-transform duration-500 group-hover:rotate-45" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <div className="rounded-[2rem] border border-white/10 bg-night/60 p-6 shadow-[0_40px_120px_-40px_rgba(47,107,255,0.45)] backdrop-blur-xl sm:p-10">
            <h3 className="font-display text-2xl text-white">Send a message</h3>
            <p className="mb-8 mt-2 text-sm text-mist">Tell me what you&apos;d like to build.</p>
            <ContactForm />
          </div>
        </Reveal>
      </div>

      <footer className="relative mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-8 font-mono text-[10px] uppercase tracking-[0.25em] text-mist md:px-12">
        <span>© 2026 Zain Ul Abdeen</span>
        <span>ZA — Digital Experience</span>
      </footer>
    </section>
  );
}
