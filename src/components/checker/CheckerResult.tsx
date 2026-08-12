"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CheckReport, Finding, FindingCategory, PreviewAsset } from "@/lib/checker/report";

type CheckerResultProps = {
  report: CheckReport;
  dictionary: Dictionary["checker"];
  onCheckAnother: () => void;
};

const CATEGORIES: FindingCategory[] = ["classic", "search", "apple", "manifest"];
const SEVERITY_ORDER: Finding["severity"][] = ["fail", "warning", "pass", "info"];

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

function meterClasses(severity: Finding["severity"]): string {
  if (severity === "pass") return "bg-emerald-400";
  if (severity === "warning") return "bg-amber-400";
  if (severity === "fail") return "bg-red-400";
  return "bg-zinc-300";
}

function accentBorderClasses(severity: "pass" | "warning" | "fail"): string {
  if (severity === "pass") return "border-emerald-400";
  if (severity === "warning") return "border-amber-400";
  return "border-red-400";
}

function emblemClasses(status: CheckReport["summary"]["status"]): string {
  if (status === "perfect") return "border-emerald-200 bg-emerald-50 text-emerald-700";
  if (status === "needs-attention") return "border-amber-200 bg-amber-50 text-amber-700";
  return "border-red-200 bg-red-50 text-red-700";
}

function emblemGlyph(status: CheckReport["summary"]["status"]): string {
  if (status === "perfect") return "✓";
  if (status === "needs-attention") return "!";
  return "✕";
}

function fillTemplate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return Object.entries(params).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);
}

function severityCounts(findings: Finding[]): { severity: Finding["severity"]; count: number }[] {
  return SEVERITY_ORDER.map((severity) => ({ severity, count: findings.filter((f) => f.severity === severity).length })).filter(
    (entry) => entry.count > 0,
  );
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
      <span className="min-w-0 break-words leading-5">
        {fillTemplate(message, finding.params)}
        {finding.evidence && <span className="ml-1 break-all font-mono text-xs opacity-80">({finding.evidence})</span>}
      </span>
    </li>
  );
}

function CompositionMeter({ counts }: { counts: { severity: Finding["severity"]; count: number }[] }) {
  return (
    <div aria-hidden="true" className="mt-2 flex h-1 w-full gap-px overflow-hidden rounded-full bg-zinc-100">
      {counts.map((entry) => (
        <div key={entry.severity} style={{ flexGrow: entry.count }} className={meterClasses(entry.severity)} />
      ))}
    </div>
  );
}

function CategoryBadges({
  counts,
  dictionary,
}: {
  counts: { severity: Finding["severity"]; count: number }[];
  dictionary: Dictionary["checker"];
}) {
  const summaryText = counts.map((entry) => `${entry.count} ${dictionary.result.severity[entry.severity]}`).join(", ");
  return (
    <>
      <span aria-hidden="true" className="flex items-center gap-1">
        {counts
          .filter((entry) => entry.severity !== "info")
          .map((entry) => (
            <span
              key={entry.severity}
              className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${severityClasses(entry.severity)}`}
            >
              <span>{severityGlyph(entry.severity)}</span>
              <span>{entry.count}</span>
            </span>
          ))}
      </span>
      <span className="sr-only">{summaryText}</span>
    </>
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

  const counts = severityCounts(findings);
  const panelId = `checker-category-${category}`;

  return (
    <section className="overflow-hidden rounded-lg border border-zinc-200/80 bg-white/60">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full flex-col gap-2 px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
      >
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <span className="text-sm font-semibold text-zinc-900">{dictionary.result.categories[category]}</span>
          <span className="flex items-center gap-3">
            <CategoryBadges counts={counts} dictionary={dictionary} />
            <span className="flex items-center gap-1 text-xs font-medium text-zinc-500">
              {open ? dictionary.result.showLess : dictionary.result.showDetails}
              <motion.span
                aria-hidden="true"
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-block motion-reduce:transform-none"
              >
                ▾
              </motion.span>
            </span>
          </span>
        </span>
        <CompositionMeter counts={counts} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden motion-reduce:transition-none"
          >
            <ul className="space-y-2 border-t border-zinc-200/80 px-4 py-3">
              {findings.map((finding) => (
                <FindingRow key={finding.id} finding={finding} dictionary={dictionary} />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PreviewCard({ label, asset, alt, dictionary }: { label: string; asset: PreviewAsset; alt: string; dictionary: Dictionary["checker"] }) {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
      <div className="flex size-16 items-center justify-center rounded-md border border-dashed border-zinc-300 bg-zinc-50">
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element -- bounded server-generated data URL, not a third-party request
          <img src={asset.dataUrl} alt={alt} className="size-10 object-contain" />
        ) : (
          <span className="text-[10px] text-zinc-400">{dictionary.result.previews.noPreview}</span>
        )}
      </div>
      <span className="text-xs font-medium text-zinc-600">{label}</span>
    </div>
  );
}

const cardStagger = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.2, delay: i * 0.05 } }),
};

export function CheckerResult({ report, dictionary, onCheckAnother }: CheckerResultProps) {
  const { summary, findings, previews } = report;
  const byCategory = (category: FindingCategory) => findings.filter((f) => f.category === category);
  const summaryCounts = [
    { key: "pass" as const, value: summary.passCount },
    { key: "warning" as const, value: summary.warningCount },
    { key: "fail" as const, value: summary.failCount },
  ];

  return (
    <section aria-live="polite" className="space-y-6">
      <motion.div
        custom={0}
        initial="hidden"
        animate="visible"
        variants={cardStagger}
        className="motion-reduce:transition-none rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6"
      >
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className={`flex size-12 shrink-0 items-center justify-center rounded-full border text-xl font-bold ${emblemClasses(summary.status)}`}
          >
            {emblemGlyph(summary.status)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950 sm:text-2xl">{dictionary.result.summaryHeading[summary.status]}</h2>
            <p className="mt-1.5 break-words text-sm leading-6 text-zinc-600">{dictionary.result.summaryDescription[summary.status]}</p>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-zinc-200/80 pt-4">
          {summaryCounts.map((entry) => (
            <div key={entry.key} className={`border-l-2 pl-2.5 ${accentBorderClasses(entry.key)}`}>
              <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">{dictionary.result.severity[entry.key]}</dt>
              <dd className="text-lg font-semibold tabular-nums text-zinc-950">{entry.value}</dd>
            </div>
          ))}
        </dl>

        <button
          type="button"
          onClick={onCheckAnother}
          className="mt-5 rounded-md border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900"
        >
          {dictionary.result.checkAnother}
        </button>
      </motion.div>

      <motion.div custom={1} initial="hidden" animate="visible" variants={cardStagger} className="motion-reduce:transition-none space-y-3">
        {CATEGORIES.map((category) => (
          <CategorySection key={category} category={category} findings={byCategory(category)} dictionary={dictionary} />
        ))}
      </motion.div>

      <motion.div custom={2} initial="hidden" animate="visible" variants={cardStagger} className="motion-reduce:transition-none">
        <h3 className="text-sm font-semibold text-zinc-900">{dictionary.result.previews.heading}</h3>
        <p className="mt-1 text-xs text-zinc-500">{dictionary.result.previews.disclaimer}</p>
        <div className="mt-3 grid grid-cols-2 divide-x divide-y divide-zinc-200/80 overflow-hidden rounded-lg border border-zinc-200/80 bg-white/60 sm:grid-cols-4 sm:divide-y-0">
          <PreviewCard label={dictionary.result.previews.browser} asset={previews.browser} alt={dictionary.result.previews.browser} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.search} asset={previews.search} alt={dictionary.result.previews.search} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.ios} asset={previews.ios} alt={dictionary.result.previews.ios} dictionary={dictionary} />
          <PreviewCard label={dictionary.result.previews.android} asset={previews.android} alt={dictionary.result.previews.android} dictionary={dictionary} />
        </div>
      </motion.div>
    </section>
  );
}
