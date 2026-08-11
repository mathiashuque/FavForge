"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CheckReport, Finding, FindingCategory, PreviewAsset } from "@/lib/checker/report";

type CheckerResultProps = {
  report: CheckReport;
  dictionary: Dictionary["checker"];
  onCheckAnother: () => void;
};

const CATEGORIES: FindingCategory[] = ["classic", "search", "apple", "manifest"];

function severityGlyph(severity: Finding["severity"]): string {
  if (severity === "pass") return "✓";
  if (severity === "warning") return "!";
  if (severity === "fail") return "✕";
  return "i";
}

function severityClasses(severity: Finding["severity"]): string {
  if (severity === "pass") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (severity === "warning") return "border-amber-200 bg-amber-50 text-amber-700";
  if (severity === "fail") return "border-red-200 bg-red-50 text-red-700";
  return "border-zinc-200 bg-zinc-50 text-zinc-600";
}

function fillTemplate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return Object.entries(params).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

function FindingRow({ finding, dictionary }: { finding: Finding; dictionary: Dictionary["checker"] }) {
  const message = dictionary.result.findings[finding.messageKey] ?? finding.messageKey;
  return (
    <li className={`flex items-start gap-3 rounded-md border px-3 py-2 text-sm ${severityClasses(finding.severity)}`}>
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border border-current text-[11px] font-bold"
      >
        {severityGlyph(finding.severity)}
      </span>
      <span className="sr-only">{dictionary.result.severity[finding.severity]}: </span>
      <span className="leading-5">
        {fillTemplate(message, finding.params)}
        {finding.evidence && <span className="ml-1 font-mono text-xs opacity-80">({finding.evidence})</span>}
      </span>
    </li>
  );
}

function CategorySection({
  category,
  findings,
  dictionary,
}: {
  category: FindingCategory;
  findings: Finding[];
  dictionary: Dictionary["checker"];
}) {
  const hasIssue = findings.some((f) => f.severity === "warning" || f.severity === "fail");
  const [open, setOpen] = useState(hasIssue);

  if (findings.length === 0) return null;

  return (
    <section className="rounded-lg border border-zinc-200/80 bg-white/60">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
      >
        <span>{dictionary.result.categories[category]}</span>
        <span className="text-xs font-medium text-zinc-500">{open ? dictionary.result.showLess : dictionary.result.showDetails}</span>
      </button>
      {open && (
        <ul className="space-y-2 border-t border-zinc-200/80 px-4 py-3">
          {findings.map((finding) => (
            <FindingRow key={finding.id} finding={finding} dictionary={dictionary} />
          ))}
        </ul>
      )}
    </section>
  );
}

function PreviewCard({ label, asset, alt, dictionary }: { label: string; asset: PreviewAsset; alt: string; dictionary: Dictionary["checker"] }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-zinc-200/80 bg-white/60 p-4">
      <div className="flex size-16 items-center justify-center rounded-md border border-dashed border-zinc-300 bg-zinc-50">
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote, unknown-dimension asset from an arbitrary third-party origin
          <img src={asset.url} alt={alt} className="size-10 object-contain" loading="lazy" />
        ) : (
          <span className="text-[10px] text-zinc-400">{dictionary.result.previews.noPreview}</span>
        )}
      </div>
      <span className="text-xs font-medium text-zinc-600">{label}</span>
    </div>
  );
}

export function CheckerResult({ report, dictionary, onCheckAnother }: CheckerResultProps) {
  const { summary, findings, previews } = report;
  const byCategory = (category: FindingCategory) => findings.filter((f) => f.category === category);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="motion-reduce:transition-none mt-8 space-y-8"
      aria-live="polite"
    >
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950">{dictionary.result.summaryHeading[summary.status]}</h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600">{dictionary.result.summaryDescription[summary.status]}</p>
        <button
          type="button"
          onClick={onCheckAnother}
          className="mt-4 rounded-md border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900"
        >
          {dictionary.result.checkAnother}
        </button>
      </div>

      <div className="space-y-3">
        {CATEGORIES.map((category) => (
          <CategorySection key={category} category={category} findings={byCategory(category)} dictionary={dictionary} />
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-zinc-900">{dictionary.result.previews.heading}</h3>
        <p className="mt-1 text-xs text-zinc-500">{dictionary.result.previews.disclaimer}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <PreviewCard label={dictionary.result.previews.browser} asset={previews.browser} alt={dictionary.result.previews.browser} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.search} asset={previews.search} alt={dictionary.result.previews.search} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.ios} asset={previews.ios} alt={dictionary.result.previews.ios} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.android} asset={previews.android} alt={dictionary.result.previews.android} dictionary={dictionary} />
        </div>
      </div>
    </motion.section>
  );
}
