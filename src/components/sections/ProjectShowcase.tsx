"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import type { Project } from "@/content/site";
import { lenisRef } from "@/lib/lenis";
import { EASE as ease } from "@/lib/motion";

function StatusBadge() {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-violet/40 bg-violet/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-violet">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-violet" />
      </span>
      In Development
    </span>
  );
}

function LabelChip({ children }: { children: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-silver/80">
      {children}
    </span>
  );
}

function TechTags({ tech }: { tech: string[] }) {
  if (tech.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
      {tech.map((t) => (
        <li key={t} className="rounded-full border border-cyan/25 px-3 py-1 text-xs text-cyan">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Real public links only — nothing is rendered when a project has none. */
function ProjectLinks({ project }: { project: Project }) {
  if (project.links.length === 0) return null;
  return (
    <>
      {project.links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${l.label} — ${project.title} (opens in a new tab)`}
          className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white transition-colors duration-500 hover:border-cyan/60 hover:bg-cyan/[0.06]"
        >
          {l.label}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:rotate-45" />
        </a>
      ))}
    </>
  );
}

function ProjectDetails({ project, onClose }: { project: Project; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lenisRef.current?.stop();
    document.documentElement.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panel.current) {
        const items = [...panel.current.querySelectorAll<HTMLElement>("button,a[href]")];
        const i = items.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        items[(i + (e.shiftKey ? items.length - 1 : 1)) % items.length]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lenisRef.current?.start();
      document.documentElement.style.overflow = "";
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-void/70 p-0 backdrop-blur-md sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-detail-title"
        data-lenis-prevent
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 60, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.6, ease }}
        className="relative max-h-[90svh] w-full max-w-3xl overflow-y-auto rounded-t-[2rem] border border-white/10 bg-night p-8 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.9)] sm:rounded-[2rem] md:p-12"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-5 top-5 grid size-10 place-items-center rounded-full border border-white/10 text-silver transition-colors hover:border-cyan/50 hover:text-white"
        >
          <X className="size-4" />
        </button>

        <div className="flex flex-wrap items-center gap-3 pr-12">
          {project.status && <StatusBadge />}
          <LabelChip>{project.label}</LabelChip>
        </div>
        <h3 id="project-detail-title" className="mt-5 font-display text-3xl font-semibold text-white md:text-5xl">
          {project.title}
        </h3>

        <div className="mt-10 space-y-8">
          <div>
            <h4 className="font-mono text-[10px] uppercase tracking-[0.25em] text-mist">Overview</h4>
            <p className="mt-3 leading-relaxed text-silver/80">{project.description}</p>
          </div>
          {project.highlights.length > 0 && (
            <div>
              <h4 className="font-mono text-[10px] uppercase tracking-[0.25em] text-mist">Highlights</h4>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {project.highlights.map((g) => (
                  <li key={g} className="flex gap-3 text-silver/80">
                    <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-cyan" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {project.tech.length > 0 && (
            <div>
              <h4 className="mb-3 font-mono text-[10px] uppercase tracking-[0.25em] text-mist">Technologies</h4>
              <TechTags tech={project.tech} />
            </div>
          )}
          {project.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <ProjectLinks project={project} />
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function useDetails() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);
  return { open, setOpen, opener, close };
}

function DetailsButton({
  onClick,
  buttonRef,
  solid,
  title,
}: {
  onClick: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  solid?: boolean;
  title: string;
}) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={`View details — ${title}`}
      className={
        solid
          ? "group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-medium text-void transition-transform duration-500 ease-cinematic hover:-translate-y-0.5"
          : "group inline-flex items-center gap-2 rounded-full px-1 py-2.5 text-sm text-silver transition-colors hover:text-white"
      }
    >
      {solid ? "View project details" : "Details"}
      <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
    </button>
  );
}

/** Large featured project panel (with the 3D concept visual) + its detail dialog. */
export function FeaturedProject({ project, index }: { project: Project; index: number }) {
  const { open, setOpen, opener, close } = useDetails();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 120, damping: 20 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-5, 5]), { stiffness: 120, damping: 20 });

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <>
      <motion.article
        aria-labelledby={`${project.id}-title`}
        onPointerMove={onMove}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry, transformPerspective: 1400 }}
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 1, ease }}
        className="relative grid overflow-hidden rounded-[2rem] border border-white/10 lg:grid-cols-[1.1fr_1fr]"
      >
        {/* Visual: live 3D concept scene (not a screenshot) */}
        <div className="relative min-h-[320px] border-b border-white/10 lg:min-h-[520px] lg:border-b-0 lg:border-r">
          <div data-scene-anchor="projects" className="absolute inset-0" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,#c9d2e3_1px,transparent_1px),linear-gradient(to_bottom,#c9d2e3_1px,transparent_1px)] [background-size:40px_40px]"
          />
          <p className="absolute bottom-5 left-6 font-mono text-[10px] uppercase tracking-[0.25em] text-mist">
            Concept visual — not a product screenshot
          </p>
        </div>

        <div className="flex flex-col justify-between gap-10 bg-night/60 p-8 backdrop-blur-md md:p-12">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {project.status && <StatusBadge />}
                <LabelChip>{project.label}</LabelChip>
              </div>
              <span className="font-mono text-xs tracking-widest text-mist">0{index + 1}</span>
            </div>
            <h3
              id={`${project.id}-title`}
              className="mt-6 font-display text-3xl font-semibold tracking-tight text-white md:text-5xl"
            >
              {project.title}
            </h3>
            <p className="mt-4 text-lg text-cyan/90">{project.summary}</p>
            <p className="mt-4 leading-relaxed text-silver/75">{project.description}</p>
          </div>
          <TechTags tech={project.tech} />
          <div className="flex flex-wrap items-center gap-4">
            <DetailsButton solid onClick={() => setOpen(true)} buttonRef={opener} title={project.title} />
            <ProjectLinks project={project} />
          </div>
        </div>
      </motion.article>

      <AnimatePresence>{open && <ProjectDetails project={project} onClose={close} />}</AnimatePresence>
    </>
  );
}

/** Standard project card (same visual language as the featured panel). */
export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { open, setOpen, opener, close } = useDetails();

  return (
    <>
      <motion.article
        aria-labelledby={`${project.id}-title`}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ duration: 0.9, delay: (index % 2) * 0.1, ease }}
        className="group/card relative flex h-full flex-col justify-between gap-8 overflow-hidden rounded-[2rem] border border-white/10 bg-night/60 p-8 backdrop-blur-md transition-colors duration-500 hover:border-white/25 md:p-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-56 rounded-full bg-electric/10 opacity-0 blur-3xl transition-opacity duration-700 group-hover/card:opacity-100"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              {project.status && <StatusBadge />}
              <LabelChip>{project.label}</LabelChip>
            </div>
            <span className="font-mono text-xs tracking-widest text-mist">0{index + 1}</span>
          </div>
          <h3
            id={`${project.id}-title`}
            className="mt-6 font-display text-2xl font-semibold tracking-tight text-white md:text-3xl"
          >
            {project.title}
          </h3>
          <p className="mt-3 leading-relaxed text-silver/75">{project.summary}</p>
          {project.highlights.length > 0 && (
            <ul className="mt-5 space-y-1.5">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-3 text-sm text-silver/70">
                  <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-cyan" />
                  {h}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="relative space-y-6">
          <TechTags tech={project.tech} />
          <div className="flex flex-wrap items-center gap-3">
            <ProjectLinks project={project} />
            <DetailsButton onClick={() => setOpen(true)} buttonRef={opener} title={project.title} />
          </div>
        </div>
      </motion.article>

      <AnimatePresence>{open && <ProjectDetails project={project} onClose={close} />}</AnimatePresence>
    </>
  );
}
