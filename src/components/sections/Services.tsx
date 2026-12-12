import { Section } from "@/components/ui/Section";
import { ServicesShowcase } from "./ServicesShowcase";

/** 03 — SERVICES. Each service has its own colour, icon and 3D glyph (ServicesScene). */
export function Services() {
  return (
    <Section
      id="services"
      index="03"
      eyebrow="Services"
      title="Six ways I turn ideas into working systems."
      intro="From autonomous agents to everyday workflow automation — choose a service to see it take shape."
      backdrop={
        <div className="absolute right-[-10%] top-[20%] h-[60%] w-[50%] rounded-full bg-electric/10 blur-[140px]" />
      }
    >
      <ServicesShowcase />
    </Section>
  );
}
