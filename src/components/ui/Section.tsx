import type { ReactNode } from "react";
import type { SectionId } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

type Props = {
  id: SectionId;
  index: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** Extra decorative layer rendered behind the content (gradients, grids…). */
  backdrop?: ReactNode;
};

/** Shared wrapper so all sections share the same structure, spacing and heading style. */
export function Section({ id, index, eyebrow, title, intro, children, className = "", backdrop }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      data-section={id}
      className={`relative w-full scroll-mt-0 ${className}`}
    >
      {backdrop && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div data-parallax="0.35" className="absolute inset-0">
            {backdrop}
          </div>
        </div>
      )}
      <div
        aria-hidden="true"
        data-scroll-line
        className="absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-cyan/30 to-transparent"
      />
      <div className="relative mx-auto w-full max-w-7xl px-6 py-28 md:px-12 md:py-36">
        <Reveal>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="text-mist">{index}</span>
            <span aria-hidden="true" className="h-px w-8 bg-cyan/50" />
            {eyebrow}
          </p>
          <h2
            id={headingId}
            className="font-display max-w-4xl text-4xl font-semibold leading-[1.04] tracking-tight text-white md:text-6xl"
          >
            {title}
          </h2>
          {intro && <div className="mt-6 max-w-2xl text-lg leading-relaxed text-silver/70">{intro}</div>}
        </Reveal>
        {children && <div className="mt-14 md:mt-20">{children}</div>}
      </div>
    </section>
  );
}
