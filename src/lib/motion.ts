/**
 * One shared motion language for the whole site.
 * Every animation uses these values so timing feels consistent.
 */
export const EASE = [0.16, 1, 0.3, 1] as const; // "cinematic" ease-out (same as --ease-cinematic in CSS)
export const DURATION = { fast: 0.4, base: 0.8, slow: 1.1 } as const;
