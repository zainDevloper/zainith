"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, GraduationCap, Rocket } from "lucide-react";
import { journey, type JourneyEntry } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);

const kindIcon: Record<JourneyEntry["kind"], typeof Rocket> = {
  education: GraduationCap,
  work: Briefcase,
  project: Rocket,
};

/**
 * A vertical timeline. A line of light fills downward as you scroll
 * (GSAP ScrollTrigger), and a 3D double helix (JourneyScene) runs behind it.
 */
export function JourneyTimeline() {
  const track = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (fill.current) fill.current.style.transform = "scaleY(1)";
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        fill.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: track.current, start: "top 65%", end: "bottom 55%", scrub: true },
        },
      );
    });
    return () => ctx.revert();
  }, []);

  return (
    <div ref={track} className="relative">
      {/* the line + its 3D helix anchor */}
      <div aria-hidden="true" className="absolute inset-y-0 left-5 w-px md:left-1/2 md:-translate-x-1/2">
        <div data-scene-anchor="journey" className="absolute inset-y-0 left-1/2 w-40 -translate-x-1/2" />
        <div className="absolute inset-0 bg-white/10" />
        <div
          ref={fill}
          className="absolute inset-0 origin-top bg-gradient-to-b from-cyan via-electric to-violet shadow-[0_0_18px_rgba(62,224,255,0.7)]"
          style={{ transform: "scaleY(0)" }}
        />
      </div>

      <ol className="relative space-y-16 md:space-y-28">
        {journey.map((entry, i) => {
          const Icon = kindIcon[entry.kind];
          const right = i % 2 === 1;
          return (
            <li key={i} className="relative grid md:grid-cols-2 md:gap-24">
              {/* node on the line */}
              <span
                aria-hidden="true"
                className="absolute left-5 top-2 grid size-10 -translate-x-1/2 place-items-center rounded-full border border-cyan/50 bg-void text-cyan shadow-[0_0_30px_-4px_rgba(62,224,255,0.8)] md:left-1/2"
              >
                <Icon className="size-4" />
              </span>

              <Reveal
                className={`pl-16 md:pl-0 ${right ? "md:col-start-2" : "md:col-start-1 md:text-right"}`}
                y={40}
              >
                <p className="font-mono text-xs uppercase tracking-[0.25em] text-cyan">{entry.period}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-white md:text-3xl">{entry.title}</h3>
                {entry.org && <p className="mt-2 text-silver">{entry.org}</p>}
                <p className="mt-3 leading-relaxed text-silver/70">{entry.detail}</p>
                {entry.points && entry.points.length > 0 && (
                  <ul className={`mt-4 flex flex-wrap gap-2 ${right ? "" : "md:justify-end"}`}>
                    {entry.points.map((pt) => (
                      <li
                        key={pt}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-silver"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
