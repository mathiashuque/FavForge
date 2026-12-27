"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import { AREAS } from "@/components/checker/areas";
import { CheckPixel } from "@/components/checker/CheckPixel";
import type { Finding } from "@/lib/checker/report";

/** Checks that do not pass in the example, by area and position. */
const ISSUES: Record<string, Finding["severity"]> = {
  "indexing-2": "warning",
  "metadata-1": "fail",
  "content-3": "warning",
  "social-1": "fail",
  "social-2": "warning",
  "favicon-3": "warning",
  "favicon-8": "warning",
};

/** Decorative sample of the checker's board; its pixels light up once when scrolled into view. */
export function CheckerExample({ label, areas }: { label: string; areas: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <div ref={ref} aria-hidden="true">
      <p className="text-sm text-muted">{label}</p>
      <div className="mt-3 border-t border-line">
        {AREAS.map((area, areaIndex) => (
          <div key={area.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
            <span className="text-sm font-medium text-ink">{areas[areaIndex]}</span>
            <span className="flex max-w-[60%] flex-wrap justify-end gap-1">
              {Array.from({ length: area.checks }, (_, index) => (
                <CheckPixel key={index} state={inView ? (ISSUES[`${area.id}-${index}`] ?? "pass") : "unlit"} delay={areaIndex * 0.12 + index * 0.03} />
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
