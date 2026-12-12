import type Lenis from "lenis";

/**
 * Gives any component access to the one Lenis smooth-scroll instance
 * (set by SmoothScroll). Use scrollToSection() instead of jumping directly.
 */
export const lenisRef: { current: Lenis | null } = { current: null };

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisRef.current) {
    lenisRef.current.scrollTo(el, { offset: 0 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}
