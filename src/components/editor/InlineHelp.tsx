"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

type InlineHelpProps = {
  id: string;
  label: string;
  children: ReactNode;
};

/**
 * A compact, dependency-free help disclosure: click/tap or keyboard-activate the
 * button to toggle a panel. Works without hover, closes on outside click/tap,
 * Escape, or focus leaving the control — never traps focus or blocks the
 * neighboring field's own keyboard operation.
 */
export function InlineHelp({ id, label, children }: InlineHelpProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <span
      ref={containerRef}
      className="relative inline-flex"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex size-4 shrink-0 items-center justify-center rounded-full border cursor-pointer border-edge text-[10px] font-semibold text-muted hover:border-ink hover:text-ink"
      >
        ?
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="note"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="absolute left-1/2 top-full z-10 mt-2 w-56 -ml-28 rounded-md border border-edge bg-surface p-3 text-xs leading-5 text-ink"
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
