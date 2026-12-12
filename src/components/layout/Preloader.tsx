"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { whenSceneReady } from "@/three/store";
import { EASE } from "@/lib/motion";
import { profile } from "@/content/site";

const MIN_MS = 900; // long enough to read as intentional, short enough not to annoy
const MAX_MS = 3500; // never block the site longer than this

/**
 * Opening screen. Waits for the fonts and the first 3D frame (or 3.5s at most),
 * then lifts like a curtain and lets the Hero entrance play.
 * Safety nets: a CSS fallback hides it after 4.5s even if JavaScript fails,
 * and a tiny script in <head> releases the Hero animations after 4s.
 */
export function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;

    // Reduced motion: don't wait for the 3D scene, just the fonts (1s at most).
    const timeout = new Promise<void>((r) => setTimeout(r, reduce ? 1000 : MAX_MS));
    const waitFor = reduce ? [document.fonts.ready] : [document.fonts.ready, whenSceneReady()];
    Promise.race([Promise.all(waitFor), timeout]).then(() => {
      if (cancelled) return;
      const wait = reduce ? 0 : Math.max(0, MIN_MS - (performance.now() - start));
      timer = setTimeout(() => {
        document.documentElement.classList.add("za-ready");
        setVisible(false);
      }, wait);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          className="za-preloader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-void"
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          <div className="relative grid size-28 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
              <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(201,210,227,0.12)" strokeWidth="1" />
              <circle cx="50" cy="50" r="46" fill="none" stroke="#3ee0ff" strokeWidth="1.2" className="za-preloader-ring" pathLength={1} />
            </svg>
            <span className="font-display text-3xl font-bold tracking-tight text-white">{profile.monogram}</span>
          </div>
          <p className="mt-8 font-mono text-[10px] uppercase tracking-[0.35em] text-mist">{profile.brand}</p>
          <div className="mt-6 h-px w-40 overflow-hidden bg-white/10">
            <div className="za-preloader-bar h-full w-1/3 bg-gradient-to-r from-transparent via-cyan to-transparent" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
