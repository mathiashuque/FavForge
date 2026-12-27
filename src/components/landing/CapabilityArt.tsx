"use client";

import { motion } from "motion/react";
import { BrandMark } from "@/components/landing/BrandMark";

const EASE = [0.2, 0.7, 0.2, 1] as const;
const viewport = { once: true, margin: "-80px" } as const;
const frame = "relative flex h-40 items-center justify-center";

/** One mark in the three shapes the previews cover. */
function PreviewArt() {
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={viewport} transition={{ staggerChildren: 0.15 }} className={`${frame} gap-5`}>
      {["rounded-[22%]", "rounded-full", "rounded-none"].map((shape) => (
        <motion.div
          key={shape}
          variants={{ hidden: { opacity: 0, scale: 0.4 }, visible: { opacity: 1, scale: 1, transition: { type: "spring", stiffness: 260, damping: 16 } } }}
        >
          <BrandMark className={`size-14 ${shape}`} />
        </motion.div>
      ))}
    </motion.div>
  );
}

/** A slider drives the size of the mark, as in the editor. */
function TuneArt() {
  const timing = { duration: 2.4, times: [0, 0.35, 0.7, 1], ease: "easeInOut" as const };
  return (
    <div className={`${frame} flex-col gap-5`}>
      <motion.div initial={{ scale: 0.6 }} whileInView={{ scale: [0.6, 1.3, 0.8, 1] }} viewport={viewport} transition={timing}>
        <BrandMark className="size-14 rounded-[22%]" />
      </motion.div>
      <div className="relative h-1 w-28 bg-edge">
        <motion.div
          initial={{ scaleX: 0.1 }}
          whileInView={{ scaleX: [0.1, 0.95, 0.35, 0.6] }}
          viewport={viewport}
          transition={timing}
          className="absolute inset-0 origin-left bg-ember"
        />
        <motion.div
          initial={{ left: "10%" }}
          whileInView={{ left: ["10%", "95%", "35%", "60%"] }}
          viewport={viewport}
          transition={timing}
          className="absolute -top-[5px] -ml-[7px] size-3.5 rounded-[3px] bg-ember"
        />
      </div>
    </div>
  );
}

/** Generated files stack into the package. */
function PackageArt() {
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={viewport} transition={{ staggerChildren: 0.14 }} className={`${frame} flex-col gap-1`}>
      {["favicon-96x96.png", "apple-touch-icon.png", "icon-512.png", "site.webmanifest"].map((file) => (
        <motion.span
          key={file}
          variants={{ hidden: { opacity: 0, y: -24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } } }}
          className="w-44 border border-line bg-surface px-2.5 py-1 whitespace-nowrap font-mono text-xs text-ink"
        >
          {file}
        </motion.span>
      ))}
    </motion.div>
  );
}

const ART = [PreviewArt, TuneArt, PackageArt];

/** Decorative illustration for a landing capability, in the same order as the dictionary items. */
export function CapabilityArt({ index }: { index: number }) {
  const Art = ART[index];
  return Art ? (
    <div aria-hidden="true" className="relative">
      <div className="pixel-grid absolute inset-0 bg-center [--cell:16px] [mask-image:radial-gradient(closest-side,black_40%,transparent)]" />
      <Art />
    </div>
  ) : null;
}
