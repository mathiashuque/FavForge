"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** "onLoad" animates once on mount (hero); "onView" animates once when scrolled into view (later sections). */
  mode?: "onLoad" | "onView";
  delay?: number;
};

export function Reveal({ children, className, mode = "onLoad", delay = 0 }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.35, delay } },
  };

  if (mode === "onView") {
    return (
      <motion.div className={className} initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-80px" }} variants={variants}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div className={className} initial="hidden" animate="visible" variants={variants}>
      {children}
    </motion.div>
  );
}
