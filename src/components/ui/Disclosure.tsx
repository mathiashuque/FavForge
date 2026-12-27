"use client";

import { useRef, useState, type ReactNode } from "react";
import { motion } from "motion/react";

type DisclosureProps = {
  id: string;
  label: string;
  /** Current value of the section, readable while it is closed. */
  status?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Set when a field inside is invalid, so a closed section never hides an error. */
  errorLabel?: string;
  children: ReactNode;
};

/** Collapsible settings section. Content stays mounted while closed so its state survives. */
export function Disclosure({ id, label, status, open, onOpenChange, errorLabel, children }: DisclosureProps) {
  // Clip only while collapsed or animating: an open panel must not cut off help popovers.
  // Once fully closed it is `invisible`, set by class so that reopening makes fields focusable in the same render.
  const [settled, setSettled] = useState<"open" | "closed" | null>(open ? "open" : "closed");
  const panelRef = useRef<HTMLDivElement>(null);
  const panelClass = open && settled === "open" ? "" : !open && settled === "closed" ? "invisible overflow-hidden" : "overflow-hidden";

  function handleAnimationComplete() {
    setSettled(open ? "open" : "closed");
    // A field focused while the panel was still collapsed may have ended up off screen.
    const focused = document.activeElement;
    if (open && focused && panelRef.current?.contains(focused)) focused.scrollIntoView({ block: "nearest" });
  }

  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => onOpenChange(!open)}
          className="group flex w-full cursor-pointer items-center gap-3 py-1 text-left disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 10 10" shapeRendering="crispEdges" fill="currentColor" aria-hidden="true" className="size-2.5 shrink-0 text-muted group-hover:text-ember">
            <path d="M0 4h10v2H0z" />
            <path d="M4 0h2v10H4z" className={`origin-center transition-transform duration-200 ${open ? "scale-y-0" : ""}`} />
          </svg>
          <span className="text-sm font-semibold text-ink">{label}</span>
          {errorLabel && !open ? (
            <span className="ml-auto text-xs font-semibold text-bad">{errorLabel}</span>
          ) : (
            status && <span className="ml-auto min-w-0 truncate text-xs text-muted">{status}</span>
          )}
        </button>
      </h3>
      <motion.div
        ref={panelRef}
        id={id}
        inert={!open}
        initial={false}
        animate={open ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
        onAnimationStart={() => setSettled(null)}
        onAnimationComplete={handleAnimationComplete}
        className={panelClass}
      >
        <div className="pt-4">{children}</div>
      </motion.div>
    </div>
  );
}
