import { Section } from "@/components/ui/Section";
import { TechShowcase } from "./TechShowcase";

/** 04 — TECHNOLOGIES. Tools Zain actually uses + the stack this website is built with. */
export function Technologies() {
  return (
    <Section
      id="technologies"
      index="04"
      eyebrow="Technologies"
      title="Tools, honestly listed."
      intro="No skill bars or made-up percentages — just the tools I actually work with, plus the stack behind this site."
      backdrop={
        <div className="absolute inset-0 opacity-[0.05] [background-image:radial-gradient(#c9d2e3_1px,transparent_1px)] [background-size:28px_28px]" />
      }
    >
      <TechShowcase />
    </Section>
  );
}
