/**
 * ============================================================
 *  ALL WEBSITE TEXT LIVES IN THIS ONE FILE.
 * ============================================================
 *
 * HONESTY RULE
 * Only confirmed information goes here. If something isn't available,
 * leave it out (empty list / null) — the website then simply hides it.
 * Nothing on the site says "To be added" or "Coming soon".
 */

/* ------------------------------------------------------------------ */
/*  PROFILE                                                            */
/* ------------------------------------------------------------------ */
export const profile = {
  brand: "ZA — Digital Experience",
  monogram: "ZA",
  name: "Zain Ul Abdeen",
  title: "AI Engineer | Software Developer | Automation Developer",
  tagline:
    "I build intelligent AI agents, automation systems & next-generation software.",
  location: "Lahore, Pakistan",
  /** The live website address (used for SEO: canonical URL, sitemap, share links). */
  url: "https://zainith.vercel.app",
  portrait: "/images/profile.png",
  portraitAlt: "Portrait of Zain Ul Abdeen",
};

/** The seven sections, in page order. `id` is used for #links and navigation. */
export const sections = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "technologies", label: "Technologies" },
  { id: "projects", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof sections)[number]["id"];

/* ------------------------------------------------------------------ */
/*  ABOUT                                                              */
/* ------------------------------------------------------------------ */
export const about = {
  heading: "Engineering intelligent systems that do real work.",
  // Keep exactly as written (confirmed text).
  intro: [
    "I'm Zain Ul Abdeen, an AI engineer and software developer.",
    "My work sits where software development meets artificial intelligence: building AI agents, intelligent systems and automation that take repetitive, complex work off people's hands.",
  ],
  focus: [
    { label: "Software development", detail: "Reliable, maintainable code" },
    { label: "AI engineering", detail: "Models put to practical use" },
    { label: "Intelligent systems", detail: "Software that can reason and adapt" },
    { label: "Automation", detail: "Fewer manual, repetitive steps" },
  ],
  details: [
    { label: "Based in", value: "Lahore, Pakistan" },
    { label: "Studying", value: "BS Software Engineering, UET Lahore" },
    { label: "Currently building", value: "FlowX Ecommerce" },
  ],
};

/* ------------------------------------------------------------------ */
/*  SERVICES                                                           */
/* ------------------------------------------------------------------ */
export type ServiceIcon = "bot" | "cpu" | "code" | "browser" | "plug" | "workflow";

export const services: {
  id: string;
  title: string;
  summary: string;
  points: string[];
  icon: ServiceIcon;
  accent: string;
}[] = [
  {
    id: "ai-agents",
    title: "AI Agent Development",
    summary:
      "Custom AI agents that understand a goal, use tools and complete multi-step tasks on your behalf.",
    points: ["Task-focused agents", "Tool and API use", "Human review where it matters"],
    icon: "bot",
    accent: "#3ee0ff",
  },
  {
    id: "intelligent-automation",
    title: "Intelligent Automation",
    summary:
      "Automation that goes beyond fixed rules, using AI to handle documents, decisions and messy real-world inputs.",
    points: ["AI-assisted decisions", "Unstructured data handling", "Exception routing"],
    icon: "cpu",
    accent: "#2f6bff",
  },
  {
    id: "software",
    title: "Software Development",
    summary:
      "Well-structured software built around real requirements: clear architecture, clean code, easy to maintain.",
    points: ["Planning and architecture", "Clean, tested code", "Maintainable foundations"],
    icon: "code",
    accent: "#c9d2e3",
  },
  {
    id: "web-apps",
    title: "Web Application Development",
    summary:
      "Fast, modern web applications with accessible interfaces that work across desktop and mobile.",
    points: ["Responsive interfaces", "Performance-minded builds", "Accessible by default"],
    icon: "browser",
    accent: "#8b6cff",
  },
  {
    id: "ai-integration",
    title: "AI Integration",
    summary:
      "Bringing AI capabilities into the products and systems you already use, without rebuilding everything.",
    points: ["AI model and API integration", "Fits existing systems", "Secure key handling"],
    icon: "plug",
    accent: "#6aa8ff",
  },
  {
    id: "workflow-automation",
    title: "Workflow Automation",
    summary:
      "Connecting the apps and steps in a business process so work flows from one stage to the next automatically.",
    points: ["App-to-app connections", "Scheduled and triggered flows", "Clear hand-offs"],
    icon: "workflow",
    accent: "#7dd3fc",
  },
];

/* ------------------------------------------------------------------ */
/*  TECHNOLOGIES                                                       */
/* ------------------------------------------------------------------ */
export type Tech = { name: string; short: string; note?: string };

export const technologies = {
  /** Tools Zain actually uses. No skill levels or percentages. */
  personal: {
    groups: [
      { label: "AI & AI Tools", items: ["DeepSeek", "ChatGPT (GPT-6)", "OpenAI API (Basic Experience)"] },
      {
        label: "Automation & Integration",
        items: ["n8n", "Python Automation", "API Integration", "Browser Automation"],
      },
      {
        label: "Programming Languages",
        items: ["Python", "JavaScript", "C++", "HTML", "CSS", "SQL", "Java"],
      },
      {
        label: "Backend & Databases",
        items: ["Node.js", "FastAPI", "Supabase", "MySQL", "Flask", "Firebase"],
      },
      {
        label: "Development Tools & Platforms",
        items: ["Git", "GitHub", "VS Code", "Docker", "VMware Servers", "Linux", "Vercel", "Cursor", "Claude Code"],
      },
    ],
  },

  /** The tools THIS WEBSITE is built with (a fact about the site). */
  builtWith: [
    { name: "Next.js", short: "N", note: "App Router framework" },
    { name: "TypeScript", short: "TS", note: "Typed JavaScript" },
    { name: "React", short: "R", note: "UI library" },
    { name: "Tailwind CSS", short: "TW", note: "Styling" },
    { name: "Three.js", short: "3D", note: "WebGL graphics" },
    { name: "React Three Fiber", short: "R3F", note: "React renderer for Three.js" },
    { name: "GSAP", short: "GS", note: "Scroll animation" },
    { name: "Framer Motion", short: "FM", note: "UI motion" },
    { name: "Lenis", short: "LN", note: "Smooth scrolling" },
  ] satisfies Tech[],
};

/* ------------------------------------------------------------------ */
/*  PROJECTS                                                           */
/* ------------------------------------------------------------------ */
export type ProjectLink = { label: string; href: string };

export type Project = {
  id: string;
  title: string;
  /** Only set for projects that are still being built. */
  status?: "In Development";
  /** Short label shown on the card, e.g. "Team project". */
  label: string;
  summary: string;
  description: string;
  /** Confirmed capabilities only. Leave empty if none are confirmed. */
  highlights: string[];
  tech: string[];
  /** Real public links only. Empty = no buttons shown. */
  links: ProjectLink[];
};

/** The first project is shown as the large featured card with the 3D visual. */
export const projects: Project[] = [
  {
    id: "flowx-ecommerce",
    title: "FlowX Ecommerce",
    status: "In Development",
    label: "Independent project",
    summary: "A full-flow eCommerce automation tool, currently under development.",
    description:
      "A full-flow eCommerce automation tool currently under development, designed to streamline eCommerce operations through an integrated workflow.",
    highlights: [],
    tech: [],
    links: [],
  },
  {
    id: "online-compiler",
    title: "Online Compiler & Code Execution Platform",
    label: "Independent project",
    summary:
      "An online platform to write code, run it on a server and see the results — no local compiler needed.",
    description:
      "An online compiler and code execution platform built independently. Users write code in the browser, it runs through a server-side execution system, and the results come back to the page — all over an internet connection, without installing a compiler locally.",
    highlights: [
      "Write code online",
      "Server-side code execution",
      "View execution results",
      "Multi-language code execution support",
      "No local compiler installation needed",
    ],
    tech: ["Python", "Django", "SQL", "VS Code"],
    links: [],
  },
  {
    id: "ai-virtual-lab",
    title: "AI Virtual Lab",
    label: "Academic project",
    summary: "A virtual computer lab for students.",
    description:
      "A virtual computer lab for students, developed in Python during the second year of software studies.",
    highlights: [],
    tech: ["Python"],
    links: [],
  },
  {
    id: "blood-bank",
    title: "Blood Bank Management System",
    label: "Team project · 3 members",
    summary: "A website and an Android application, built as a team of three during DAE.",
    description:
      "A team project developed during DAE with a team of three. The team built both a website and an Android application.",
    highlights: ["Website", "Android application"],
    tech: [],
    links: [
      { label: "Website", href: "https://lnkd.in/d8ja7s_h" },
      { label: "Android App", href: "https://shorturl.at/F28p3" },
    ],
  },
  {
    id: "darulfalah-portal",
    title: "Darulfalah International Portal",
    label: "Early web project",
    summary: "A digital admission form for students — one of my early real-world projects.",
    description:
      "One of my early real-world projects and my second project during my DAE journey: a digital admission form for students.",
    highlights: [
      "Enter personal details",
      "Enter academic information",
      "Select programs",
      "Submit required documents",
    ],
    tech: [],
    links: [{ label: "View Project", href: "https://lnkd.in/dTfN7DhU" }],
  },
];

/** Broader AI automation and client work (areas only — no invented clients or results). */
export const automationWork = {
  title: "AI Automation & Client Projects",
  intro: "Broader AI automation and client project work, alongside the projects above.",
  areas: ["Voice Agents", "Business Process Automation", "Workflow Automation"],
};

/* ------------------------------------------------------------------ */
/*  JOURNEY                                                            */
/* ------------------------------------------------------------------ */
export type JourneyEntry = {
  period: string;
  title: string;
  org?: string;
  detail: string;
  points?: string[];
  kind: "education" | "work" | "project";
};

export const journey: JourneyEntry[] = [
  {
    period: "April 2023 – June 2026",
    title: "Computer Information Technology (CIT)",
    org: "Govt. College of Allama Iqbal Town, Lahore",
    detail: "Grade: A+",
    kind: "education",
  },
  {
    period: "About 3 years · Ongoing",
    title: "Freelance & Independent Project-Based Experience",
    detail: "Independent and freelance work across AI, software and automation.",
    points: [
      "AI Engineering",
      "Software Development",
      "AI Automation Development",
      "Paid AI Automation Projects",
      "Local and International Client Projects",
      "eCommerce and Marketplace Management",
      "Independent Software Projects",
    ],
    kind: "work",
  },
  {
    period: "September 2026 – September 2030 · Currently pursuing",
    title: "BS Software Engineering",
    org: "University of Engineering and Technology (UET), Lahore",
    detail:
      "Currently pursuing a Bachelor's degree, developing expertise in programming, software development, problem-solving, data structures, algorithms, and modern software engineering practices through academic learning and practical projects.",
    kind: "education",
  },
  {
    period: "Present",
    title: "Building FlowX Ecommerce",
    detail: "A full-flow eCommerce automation tool, currently in development.",
    kind: "project",
  },
];

/* ------------------------------------------------------------------ */
/*  CONTACT                                                            */
/* ------------------------------------------------------------------ */
export const contact = {
  heading: "Let's build something intelligent.",
  intro:
    "Have an idea for an AI agent, an automation or a piece of software? Send a message and tell me about it.",
  email: "zainulabdeen34554@gmail.com" as string | null,
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/zainulabdeen-tech/" },
    { label: "GitHub", href: "https://github.com/zainDevloper" },
  ] as { label: string; href: string }[],
};
