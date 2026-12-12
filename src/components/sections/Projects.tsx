import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/motion/Reveal";
import { automationWork, projects } from "@/content/site";
import { FeaturedProject, ProjectCard } from "./ProjectShowcase";

/**
 * 05 — PROJECTS. Real projects only, described as they are.
 * The first project in site.ts is the featured card with the 3D concept visual.
 */
export function Projects() {
  const [featured, ...rest] = projects;
  return (
    <Section
      id="projects"
      index="05"
      eyebrow="Projects"
      title="Selected work, shown as it really is."
      intro="Every project here is described exactly as it stands — no mock screenshots, no invented results."
      backdrop={
        <div className="absolute left-[20%] top-[30%] h-[50%] w-[60%] rounded-full bg-cyan/[0.06] blur-[140px]" />
      }
    >
      <div className="space-y-6">
        {featured && <FeaturedProject project={featured} index={0} />}

        {rest.length > 0 && (
          <ul className="grid gap-6 md:grid-cols-2">
            {rest.map((p, i) => (
              <li key={p.id}>
                <ProjectCard project={p} index={i + 1} />
              </li>
            ))}
          </ul>
        )}

        {automationWork.areas.length > 0 && (
          <Reveal>
            <div className="flex flex-col gap-6 rounded-[2rem] border border-white/10 p-8 md:flex-row md:items-center md:justify-between md:p-10">
              <div>
                <h3 className="font-display text-2xl font-semibold tracking-tight text-white md:text-3xl">
                  {automationWork.title}
                </h3>
                <p className="mt-2 max-w-md text-silver/70">{automationWork.intro}</p>
              </div>
              <ul className="flex flex-wrap gap-3 md:justify-end">
                {automationWork.areas.map((a) => (
                  <li
                    key={a}
                    className="rounded-full border border-cyan/30 bg-cyan/[0.05] px-4 py-2 text-sm text-cyan"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </div>
    </Section>
  );
}
