"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { DURATION, EASE } from "@/lib/motion";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** How far the element travels up while appearing (px). */
  y?: number;
  as?: "div" | "li" | "p" | "span";
};

/**
 * Fades and lifts its content into view the first time it scrolls on screen.
 * Framer Motion's MotionConfig (reducedMotion="user") turns the movement off
 * for visitors who prefer reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 32, as = "div" }: Props) {
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: DURATION.base, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}
