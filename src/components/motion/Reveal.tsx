"use client";

import { motion, useReducedMotion, type Variants } from "motion/react";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** "onLoad" animates once on mount (hero); "onView" animates once when scrolled into view (later sections). */
  mode?: "onLoad" | "onView";
  delay?: number;
  /** When set, direct `RevealItem` descendants stagger in by this many seconds instead of arriving together. */
  staggerChildren?: number;
};

export function Reveal({ children, className, mode = "onLoad", delay = 0, staggerChildren }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.35,
        delay,
        ...(staggerChildren ? { staggerChildren: shouldReduceMotion ? 0 : staggerChildren, delayChildren: delay } : {}),
      },
    },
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

type RevealItemProps = {
  children: ReactNode;
  className?: string;
  /** Rendered element: "div" by default, "li" when the parent list needs valid markup. */
  as?: "div" | "li";
};

/** A staggered child of a `Reveal` with `staggerChildren` set; inherits its entrance timing from that ancestor. */
export function RevealItem({ children, className, as = "div" }: RevealItemProps) {
  const shouldReduceMotion = useReducedMotion();

  const variants: Variants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 8 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  };

  const MotionTag = as === "li" ? motion.li : motion.div;

  return (
    <MotionTag className={className} variants={variants}>
      {children}
    </MotionTag>
  );
}
