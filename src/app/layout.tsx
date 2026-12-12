import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Manrope, Syne } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { MotionProvider } from "@/components/providers/MotionProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Preloader } from "@/components/layout/Preloader";
import { ScrollEffects } from "@/components/motion/ScrollEffects";
import { SceneLayer } from "@/three/SceneLayer";
import { profile } from "@/content/site";
import { getSiteUrl } from "@/lib/site-url";

const siteUrl = getSiteUrl();
import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  // Absolute URLs + canonical only once a real domain is set (NEXT_PUBLIC_SITE_URL).
  ...(siteUrl ? { metadataBase: siteUrl, alternates: { canonical: "/" } } : {}),
  title: {
    default: `${profile.name} — ${profile.title}`,
    template: `%s — ${profile.name}`,
  },
  description: profile.tagline,
  applicationName: profile.brand,
  authors: [{ name: profile.name }],
  creator: profile.name,
  keywords: [
    "AI Engineer",
    "Software Developer",
    "Automation Developer",
    "Lahore",
    "AI agents",
    "Automation",
    "Web applications",
    profile.name,
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: `${profile.name} — ${profile.title}`,
    description: profile.tagline,
    siteName: profile.brand,
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — ${profile.title}`,
    description: profile.tagline,
  },
};

export const viewport: Viewport = {
  themeColor: "#03040a",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${manrope.variable} ${jetbrains.variable} antialiased`}
    >
      <head>
        {/* Marks that JavaScript is running (so the Hero entrance waits for the loading
            screen) and releases it after 4s no matter what — a safety net. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('za-js');setTimeout(function(){document.documentElement.classList.add('za-ready')},4000);",
          }}
        />
      </head>
      <body className="min-h-svh">
        <Preloader />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cyan focus:px-4 focus:py-2 focus:text-void"
        >
          Skip to content
        </a>
        <SceneLayer />
        <SmoothScroll />
        <ScrollEffects />
        <MotionProvider>
          <Navbar />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
