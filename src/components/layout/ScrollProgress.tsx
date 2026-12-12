"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** A hairline at the very top of the screen showing how far down the page you are. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[55] h-px origin-left bg-gradient-to-r from-cyan via-electric to-violet"
      style={{ scaleX }}
    />
  );
}
