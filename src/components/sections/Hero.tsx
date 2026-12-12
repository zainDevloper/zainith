import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ProfileImage } from "@/components/ui/ProfileImage";
import { profile } from "@/content/site";
import { HeroMotion } from "./HeroMotion";
import { Magnetic } from "@/components/motion/Magnetic";

/**
 * 01 — HERO
 * The 3D centerpiece (src/three/scenes/HeroScene.tsx) is drawn in the shared
 * canvas and locks itself to the element marked `data-hero-anchor` below.
 */
export function Hero() {
  return (
    <section
      id="hero"
      data-section="hero"
      aria-labelledby="hero-heading"
      className="relative mx-auto grid min-h-svh w-full max-w-7xl items-center gap-16 overflow-x-clip px-6 pb-28 pt-32 md:px-12 lg:grid-cols-[1.15fr_1fr] lg:gap-8"
    >
      <div data-hero-copy className="relative z-10">
        <p className="eyebrow hero-reveal mb-6" style={{ "--d": "0.1s" } as React.CSSProperties}>
          {profile.brand}
        </p>
        <h1
          id="hero-heading"
          className="font-display text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-8xl"
        >
          <span className="hero-reveal block" style={{ "--d": "0.2s" } as React.CSSProperties}>
            Zain Ul
          </span>
          <span
            className="hero-reveal block bg-gradient-to-r from-white via-silver to-cyan bg-clip-text text-transparent"
            style={{ "--d": "0.32s" } as React.CSSProperties}
          >
            Abdeen
          </span>
        </h1>
        <p
          className="hero-reveal mt-6 flex items-center gap-3 font-mono text-sm uppercase tracking-[0.2em] text-cyan/90"
          style={{ "--d": "0.45s" } as React.CSSProperties}
        >
          <span aria-hidden="true" className="h-px w-8 bg-cyan/70" />
          {profile.title}
        </p>
        <p
          className="hero-reveal mt-8 max-w-xl text-lg leading-relaxed text-silver/80 md:text-xl"
          style={{ "--d": "0.55s" } as React.CSSProperties}
        >
          {profile.tagline}
        </p>
        <div
          className="hero-reveal mt-10 flex flex-wrap gap-4"
          style={{ "--d": "0.68s" } as React.CSSProperties}
        >
          <Magnetic>
          <a
            href="#projects"
            className="group inline-flex items-center gap-2 rounded-full bg-cyan px-7 py-3.5 font-medium text-void shadow-[0_0_40px_-8px_rgba(62,224,255,0.7)] transition-[transform,box-shadow] duration-500 ease-cinematic hover:-translate-y-0.5 hover:shadow-[0_0_60px_-6px_rgba(62,224,255,0.9)]"
          >
            Explore Projects
            <ArrowUpRight aria-hidden="true" className="size-4 transition-transform duration-500 ease-cinematic group-hover:rotate-45" />
          </a>
          </Magnetic>
          <Magnetic>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-7 py-3.5 font-medium text-white backdrop-blur transition-colors duration-500 hover:border-cyan/60 hover:bg-cyan/[0.06]"
          >
            Contact Me
          </a>
          </Magnetic>
        </div>
      </div>

      {/* The 3D core orbits around this frame */}
      <div className="relative flex items-center justify-center py-16 lg:py-0">
        <div
          data-hero-anchor
          className="hero-reveal relative w-[58vw] max-w-[300px] lg:w-full lg:max-w-[290px]"
          style={{ "--d": "0.4s" } as React.CSSProperties}
        >
          <ProfileImage
            priority
            sizes="(max-width: 1024px) 58vw, 290px"
            className="shadow-[0_40px_120px_-30px_rgba(47,107,255,0.55)] backdrop-blur-md"
          />
        </div>
      </div>

      <a
        href="#about"
        aria-label="Scroll to About"
        data-hero-scroll
        className="hero-reveal absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3 text-mist transition-colors hover:text-cyan"
        style={{ "--d": "0.9s" } as React.CSSProperties}
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">Scroll</span>
        <span aria-hidden="true" className="relative h-10 w-px overflow-hidden bg-white/10">
          <span className="scroll-cue absolute inset-x-0 top-0 h-4 bg-cyan" />
        </span>
        <ArrowDown className="size-3.5" />
      </a>

      <HeroMotion />
    </section>
  );
}
