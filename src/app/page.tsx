import { Hero } from "@/components/sections/Hero";
import { About } from "@/components/sections/About";
import { Services } from "@/components/sections/Services";
import { Technologies } from "@/components/sections/Technologies";
import { Projects } from "@/components/sections/Projects";
import { Journey } from "@/components/sections/Journey";
import { Contact } from "@/components/sections/Contact";
import { contact, profile } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";

/**
 * The seven sections, in order. Each section's text lives in src/content/site.ts
 * and each section's 3D scene lives in src/three/scenes/.
 */
export default function Home() {
  const site = getSiteUrl();
  // Structured data for search engines — verified facts only.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.title,
    description: profile.tagline,
    address: { "@type": "PostalAddress", addressLocality: "Lahore", addressCountry: "PK" },
    ...(contact.email ? { email: `mailto:${contact.email}` } : {}),
    sameAs: contact.socials.map((s) => s.href),
    ...(site ? { url: site.toString() } : {}),
  };

  return (
    <main id="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <About />
      <Services />
      <Technologies />
      <Projects />
      <Journey />
      <Contact />
    </main>
  );
}
