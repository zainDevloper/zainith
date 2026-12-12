import { Section } from "@/components/ui/Section";
import { JourneyTimeline } from "./JourneyTimeline";

/** 06 — JOURNEY. Education, independent work and current focus — confirmed milestones only. */
export function Journey() {
  return (
    <Section
      id="journey"
      index="06"
      eyebrow="Journey"
      title="The path so far."
      intro="Education, independent work and what I'm building now."
      backdrop={
        <div className="absolute left-1/2 top-0 h-full w-[40%] -translate-x-1/2 bg-gradient-to-b from-transparent via-violet/[0.06] to-transparent blur-3xl" />
      }
    >
      <JourneyTimeline />
    </Section>
  );
}
