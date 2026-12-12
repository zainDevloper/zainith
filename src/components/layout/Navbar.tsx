"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { profile, sections } from "@/content/site";
import { useActiveSection } from "@/hooks/useActiveSection";
import { lenisRef, scrollToSection } from "@/lib/lenis";
import { MenuOverlay } from "./MenuOverlay";
import { AmbientAudio } from "./AmbientAudio";
import { ScrollProgress } from "./ScrollProgress";
import { sceneStore } from "@/three/store";

const ids: string[] = sections.map((s) => s.id);

/** Floating navigation bar + full-screen menu toggle. */
export function Navbar() {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const activeIndex = Math.max(0, ids.indexOf(active));

  // Tell the 3D scene which environment to show.
  useEffect(() => {
    sceneStore.section = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pause smooth scrolling (and page scrolling) while the menu is open.
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      lenisRef.current?.stop();
      root.style.overflow = "hidden";
    } else {
      lenisRef.current?.start();
      root.style.overflow = "";
    }
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    toggleRef.current?.focus();
  }, []);

  const go = useCallback((id: string) => {
    setOpen(false);
    lenisRef.current?.start();
    document.documentElement.style.overflow = "";
    // wait one frame so scrolling is unlocked before we move
    requestAnimationFrame(() => scrollToSection(id));
  }, []);

  return (
    <>
      <ScrollProgress />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 md:px-6 md:pt-5">
        <nav
          aria-label="Main"
          className={`pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-4 rounded-full border py-2 pl-2 pr-2 transition-[background-color,border-color,box-shadow] duration-500 ${
            scrolled || open
              ? "border-white/10 bg-night/70 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              go("hero");
            }}
            className="group flex items-center gap-3 rounded-full pr-3"
            aria-label={`${profile.brand} — back to top`}
          >
            <span className="relative grid size-10 place-items-center rounded-full border border-cyan/30 bg-void font-display text-sm font-bold tracking-tight text-white shadow-[0_0_24px_-6px_rgba(62,224,255,0.8)] transition-transform duration-500 ease-cinematic group-hover:rotate-[-8deg]">
              {profile.monogram}
              <span className="absolute inset-0 rounded-full ring-1 ring-inset ring-cyan/20" />
            </span>
            <span className="hidden font-mono text-[10px] uppercase leading-tight tracking-[0.22em] text-mist sm:block">
              Digital
              <br />
              Experience
            </span>
            <span
              aria-hidden="true"
              className="hidden border-l border-white/10 pl-3 font-mono text-[10px] tracking-[0.2em] text-mist xl:block"
            >
              <span className="text-cyan">0{activeIndex + 1}</span> / 0{sections.length}
            </span>
          </a>

          <ul className="hidden items-center gap-1 lg:flex">
            {sections.slice(1).map((s) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(s.id);
                    }}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative block rounded-full px-4 py-2 text-sm transition-colors duration-300 ${
                      isActive ? "text-white" : "text-mist hover:text-silver"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 rounded-full border border-cyan/25 bg-cyan/[0.08]"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                    <span className="relative">{s.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
          <AmbientAudio />
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="group flex h-10 items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] pl-4 pr-3 text-sm text-silver transition-colors hover:border-cyan/50 hover:text-white"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em]">
              {open ? "Close" : "Menu"}
            </span>
            <span aria-hidden="true" className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-current transition-transform duration-500 ease-cinematic ${
                  open ? "top-1.5 rotate-45" : "top-0.5"
                }`}
              />
              <span
                className={`absolute left-0 h-px bg-current transition-all duration-500 ease-cinematic ${
                  open ? "top-1.5 w-5 -rotate-45" : "top-2.5 w-3"
                }`}
              />
            </span>
          </button>
          </div>
        </nav>
      </header>

      <MenuOverlay open={open} active={active} onClose={close} onNavigate={go} toggleRef={toggleRef} />
    </>
  );
}
