"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import type { PointerEvent } from "react";
import { technologies, type Tech } from "@/content/site";
import { sceneStore } from "@/three/store";
import { DURATION, EASE } from "@/lib/motion";

/** Brand-coloured gradient for each monogram badge (kept within the ZA palette). */
const hues = ["#3ee0ff", "#2f6bff", "#8b6cff", "#6aa8ff", "#7dd3fc", "#c9d2e3"];

function TechChip({ tech, index }: { tech: Tech; index: number }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), { stiffness: 200, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 200, damping: 18 });
  const hue = hues[index % hues.length];

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const enter = () => {
    sceneStore.activeTech = index;
    sceneStore.invalidate();
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
    sceneStore.activeTech = -1;
    sceneStore.invalidate();
  };

  return (
    <motion.li
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: DURATION.base, delay: index * 0.05, ease: EASE }}
      style={{ perspective: 600 }}
    >
      <motion.div
        tabIndex={0}
        onPointerMove={onMove}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onFocus={enter}
        onBlur={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative flex items-center gap-4 rounded-2xl border border-white/10 bg-night/60 p-4 backdrop-blur transition-colors duration-500 hover:border-white/25 focus-visible:border-cyan/60"
      >
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-xl font-mono text-sm font-bold text-void"
          style={{
            background: `linear-gradient(135deg, ${hue}, #ffffff 160%)`,
            boxShadow: `0 10px 30px -10px ${hue}`,
            transform: "translateZ(24px)",
          }}
        >
          {tech.short}
        </span>
        <span style={{ transform: "translateZ(12px)" }}>
          <span className="block font-medium text-white">{tech.name}</span>
          {tech.note && <span className="block text-xs text-mist">{tech.note}</span>}
        </span>
      </motion.div>
    </motion.li>
  );
}

/** Personal toolkit + "Built with" constellation. */
export function TechShowcase() {
  // Categories without confirmed tools are hidden.
  const groups = technologies.personal.groups.filter((g) => g.items.length > 0);

  return (
    <div className="space-y-24">
      {/* Personal toolkit — edit in site.ts */}
      {groups.length > 0 && (
        <div>
          <h3 className="font-display text-2xl text-white md:text-3xl">Personal toolkit</h3>
          <p className="mt-2 max-w-xl text-mist">Tools I use in my own work.</p>
          <ul className="mt-8 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 xl:grid-cols-5">
            {groups.map((g, i) => (
              <li
                key={g.label}
                className={`bg-void/90 p-5 sm:p-6 ${i === groups.length - 1 && groups.length % 2 === 1 ? "sm:col-span-2 xl:col-span-1" : ""}`}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan">{g.label}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {g.items.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-sm text-silver transition-colors duration-300 hover:border-cyan/40 hover:text-white"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Built with — verified facts about this website */}
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <div data-scene-anchor="technologies" className="relative mx-auto aspect-square w-[78vw] max-w-[460px]">
            <div aria-hidden="true" className="absolute inset-[12%] rounded-full border border-white/5" />
            <div aria-hidden="true" className="absolute inset-[30%] rounded-full bg-electric/10 blur-3xl" />
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <h3 className="font-display text-2xl text-white md:text-3xl">This website is built with</h3>
          <p className="mt-2 max-w-xl text-mist">
            The stack behind this site. It describes how the website is made, not a list of personal
            expertise. Hover a tool to find it in the constellation.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {technologies.builtWith.map((t, i) => (
              <TechChip key={t.name} tech={t} index={i} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
