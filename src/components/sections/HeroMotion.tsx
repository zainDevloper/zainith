"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneStore } from "@/three/store";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll choreography for the Hero (renders nothing itself):
 * - tells the 3D scene how far the Hero has been scrolled (0 → 1)
 * - lifts and fades the text, and floats the portrait frame
 * Skipped completely for visitors who prefer reduced motion.
 */
export function HeroMotion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const scrub = { trigger: "#hero", start: "top top", end: "bottom top", scrub: true };

      ScrollTrigger.create({
        ...scrub,
        onUpdate: (self) => {
          sceneStore.heroProgress = self.progress;
        },
      });

      gsap.fromTo("[data-hero-copy]", { yPercent: 0, opacity: 1 }, { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: scrub });
      gsap.to("[data-hero-anchor]", { y: -60, ease: "none", scrollTrigger: scrub });
      // fromTo: start value given explicitly (the CSS entrance may still be running)
      gsap.fromTo("[data-hero-scroll]", { opacity: 1 }, {
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: "#hero", start: "top top", end: "15% top", scrub: true },
      });
    });

    return () => {
      ctx.revert();
      sceneStore.heroProgress = 0;
    };
  }, []);

  return null;
}
