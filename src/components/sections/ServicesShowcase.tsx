"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Code2, Cpu, AppWindow, Plug, Workflow, type LucideIcon } from "lucide-react";
import { services, type ServiceIcon } from "@/content/site";
import { sceneStore } from "@/three/store";

const icons: Record<ServiceIcon, LucideIcon> = {
  bot: Bot,
  cpu: Cpu,
  code: Code2,
  browser: AppWindow,
  plug: Plug,
  workflow: Workflow,
};

/**
 * Interactive service index.
 * - Desktop: a list on the left and a 3D stage on the right. Hovering, focusing
 *   or scrolling to a service shows its own 3D glyph on the stage.
 * - Mobile: every row shows its own glyph beside it.
 */
export function ServicesShowcase() {
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const hovering = useRef(false);

  useEffect(() => {
    sceneStore.activeService = active;
    sceneStore.invalidate();
  }, [active]);

  // While scrolling, the row crossing the middle of the screen becomes active.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (hovering.current) return;
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  const current = services[active];

  return (
    <div className="grid gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <ol
        className="relative"
        onPointerEnter={() => (hovering.current = true)}
        onPointerLeave={() => (hovering.current = false)}
      >
        {services.map((s, i) => {
          const Icon = icons[s.icon];
          const isActive = i === active;
          return (
            <li
              key={s.id}
              data-index={i}
              ref={(el) => {
                rows.current[i] = el;
              }}
              className="relative border-t border-white/10 last:border-b"
              style={{ "--accent": s.accent } as React.CSSProperties}
            >
              <div
                onPointerEnter={() => setActive(i)}
                className="group grid w-full grid-cols-[1fr_auto] items-start gap-4 py-7 lg:grid-cols-[3rem_1fr] lg:py-8"
              >
                <span aria-hidden="true" className="hidden pt-2 font-mono text-xs tracking-widest text-mist lg:block">
                  0{i + 1}
                </span>
                <div>
                  <h3>
                    <button
                      type="button"
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-pressed={isActive}
                      className="flex items-center gap-3 rounded-lg text-left"
                    >
                      <Icon
                        aria-hidden="true"
                        className="size-5 shrink-0 transition-colors duration-500"
                        style={{ color: isActive ? s.accent : "#7d89a6" }}
                      />
                      <span
                        className={`font-display text-2xl font-semibold tracking-tight transition-colors duration-500 md:text-3xl ${
                          isActive ? "text-white" : "text-silver/60 group-hover:text-silver"
                        }`}
                      >
                        {s.title}
                      </span>
                    </button>
                  </h3>
                  <p
                    className={`mt-3 max-w-lg leading-relaxed transition-opacity duration-500 lg:pl-8 ${
                      isActive ? "text-silver/85" : "text-mist"
                    }`}
                  >
                    {s.summary}
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2 lg:pl-8" aria-label={`${s.title} highlights`}>
                    {s.points.map((p) => (
                      <li
                        key={p}
                        className="rounded-full border px-3 py-1 text-xs transition-colors duration-500"
                        style={{
                          borderColor: isActive ? `${s.accent}55` : "rgba(255,255,255,0.08)",
                          color: isActive ? s.accent : "#8c97b3",
                        }}
                      >
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
                {/* Mobile: this row's own 3D glyph sits here */}
                <span
                  aria-hidden="true"
                  data-scene-anchor={`service-${i}`}
                  className="relative block size-24 shrink-0 rounded-2xl border border-white/10 bg-white/[0.02] sm:size-28 lg:hidden"
                  style={{ boxShadow: `inset 0 0 40px -12px ${s.accent}55` }}
                />
              </div>
              {isActive && (
                <motion.span
                  layoutId="service-active"
                  aria-hidden="true"
                  className="absolute -left-px top-0 h-full w-px"
                  style={{ background: `linear-gradient(to bottom, transparent, ${s.accent}, transparent)` }}
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Desktop stage */}
      <div className="hidden lg:block">
        <div className="sticky top-28">
          <div
            data-scene-anchor="services"
            className="relative aspect-square w-full rounded-[2.5rem] border border-white/10"
            style={{
              background: `radial-gradient(circle at 50% 50%, ${current.accent}1f, transparent 62%)`,
              transition: "background 0.8s",
            }}
          >
            {/* precision corner marks */}
            {["left-5 top-5 border-l border-t", "right-5 top-5 border-r border-t", "left-5 bottom-5 border-l border-b", "right-5 bottom-5 border-r border-b"].map(
              (c) => (
                <span key={c} aria-hidden="true" className={`absolute size-5 border-silver/40 ${c}`} />
              ),
            )}
            <div className="absolute inset-x-8 bottom-8 flex items-end justify-between">
              <motion.p
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-mono text-[11px] uppercase tracking-[0.25em]"
                style={{ color: current.accent }}
                aria-live="polite"
              >
                {current.title}
              </motion.p>
              <p className="font-mono text-[11px] tracking-[0.25em] text-mist">
                0{active + 1} / 0{services.length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
