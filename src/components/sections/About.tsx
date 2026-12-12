import { ProfileImage } from "@/components/ui/ProfileImage";
import { Reveal } from "@/components/motion/Reveal";
import { about, profile } from "@/content/site";

/**
 * 02 — ABOUT
 * Violet / silver atmosphere. The 3D scene (src/three/scenes/AboutScene.tsx)
 * locks to the element marked data-scene-anchor="about" behind the portrait.
 */
export function About() {
  return (
    <section id="about" data-section="about" aria-labelledby="about-heading" className="relative w-full">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div data-parallax="0.4" className="absolute left-[-10%] top-[10%] h-[70%] w-[60%] rounded-full bg-violet/10 blur-[120px]" />
        <div data-scroll-line className="absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-transparent via-violet/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-20 px-6 py-28 md:px-12 md:py-40 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        {/* Portrait with its 3D halo */}
        <Reveal className="relative mx-auto w-[64vw] max-w-[340px] lg:mx-0 lg:w-full">
          <div data-scene-anchor="about" className="relative">
            <ProfileImage shape="arch" sizes="(max-width: 1024px) 64vw, 340px" className="backdrop-blur-md" />
          </div>
          <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-mist lg:text-left">
            {profile.name} — {profile.title}
          </p>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="text-mist">02</span>
              <span aria-hidden="true" className="h-px w-8 bg-violet/60" />
              <span className="text-violet">About</span>
            </p>
            <h2
              id="about-heading"
              className="font-display text-4xl font-semibold leading-[1.04] tracking-tight text-white md:text-6xl"
            >
              {about.heading}
            </h2>
          </Reveal>

          <div className="mt-8 max-w-xl space-y-5 text-lg leading-relaxed text-silver/75">
            {about.intro.map((p, i) => (
              <Reveal key={i} delay={0.1 + i * 0.08} as="p">
                {p}
              </Reveal>
            ))}
          </div>

          {/* Focus areas as a precise spec grid */}
          <ul className="mt-12 grid border-l border-t border-white/10 sm:grid-cols-2">
            {about.focus.map((f, i) => (
              <Reveal
                key={f.label}
                as="li"
                delay={0.15 + i * 0.07}
                className="group relative border-b border-r border-white/10 p-6 transition-colors duration-500 hover:bg-violet/[0.05]"
              >
                <span className="font-mono text-[10px] tracking-[0.25em] text-violet">0{i + 1}</span>
                <p className="mt-3 font-display text-xl text-white">{f.label}</p>
                <p className="mt-1 text-sm text-mist">{f.detail}</p>
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-px w-0 bg-gradient-to-r from-violet to-cyan transition-[width] duration-700 ease-cinematic group-hover:w-full"
                />
              </Reveal>
            ))}
          </ul>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
            {about.details.map((d) => (
              <div key={d.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.25em] text-mist">{d.label}</dt>
                <dd className="mt-1.5 text-silver">{d.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
