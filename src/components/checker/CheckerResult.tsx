"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ScoreCard } from "@/components/checker/ScoreCard";
import { fillTemplate, findingMessage, formatPoints } from "@/components/checker/report-text";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";
import type { CheckReport, FaviconCategory, Finding, PreviewAsset, ScoreReport } from "@/lib/checker/report";

type CheckerResultProps = {
  report: CheckReport;
  locale: Locale;
  dictionary: Dictionary["checker"];
  onCheckAnother: () => void;
};

const FAVICON_GROUPS: FaviconCategory[] = ["classic", "search", "apple", "manifest"];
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

function severityCounts(findings: Finding[]): { severity: Finding["severity"]; count: number }[] {
  return SEVERITY_ORDER.map((severity) => ({ severity, count: findings.filter((f) => f.severity === severity).length })).filter(
    (entry) => entry.count > 0,
  );
}

function FindingRow({ finding, dictionary }: { finding: Finding; dictionary: Dictionary["checker"] }) {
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
        {findingMessage(finding, dictionary)}
        {finding.evidence && <span className="ml-1 break-all font-mono text-xs opacity-80">({finding.evidence})</span>}
      </span>
    </li>
  );
}

function PointsMeter({ earned, max }: { earned: number; max: number }) {
  return (
    <span aria-hidden="true" className="block h-1 w-full overflow-hidden rounded-full bg-zinc-200">
      <span className="block h-full rounded-full bg-zinc-800" style={{ width: `${(earned / max) * 100}%` }} />
    </span>
  );
}

function FindingList({ findings, dictionary }: { findings: Finding[]; dictionary: Dictionary["checker"] }) {
  return (
    <ul className="space-y-2">
      {findings.map((finding) => (
        <FindingRow key={finding.id} finding={finding} dictionary={dictionary} />
      ))}
    </ul>
  );
}

function SeverityBadges({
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

function ReportSection({
  section,
  findings,
  locale,
  dictionary,
  children,
}: {
  section: ScoreReport["sections"][number];
  findings: Finding[];
  locale: Locale;
  dictionary: Dictionary["checker"];
  children: React.ReactNode;
}) {
  const { id, earned, max } = section;
  const hasIssue = findings.some((f) => f.severity === "warning" || f.severity === "fail");
  const [open, setOpen] = useState(hasIssue || earned === null);
  const panelId = `checker-section-${id}`;
  const points = earned === null ? null : { earned: formatPoints(earned, locale), max: formatPoints(max, locale) };

  return (
    <section className="overflow-hidden rounded-lg border border-zinc-200/80 bg-white/60">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className="flex w-full flex-col gap-2 px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-900"
        >
          <span className="flex w-full flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="text-sm font-semibold text-zinc-900">{dictionary.result.sections[id]}</span>
            <span className="flex items-center gap-3">
              <SeverityBadges counts={severityCounts(findings)} dictionary={dictionary} />
              {points ? (
                <span className="text-sm font-semibold whitespace-nowrap tabular-nums text-zinc-950">
                  <span aria-hidden="true">
                    {points.earned} <span className="font-normal text-zinc-500">/ {points.max}</span>
                  </span>
                  <span className="sr-only">{fillTemplate(dictionary.result.sectionPoints, points)}</span>
                </span>
              ) : (
                <span className="text-xs font-medium text-zinc-600">{dictionary.result.notScored}</span>
              )}
              <span className="sr-only">{open ? dictionary.result.showLess : dictionary.result.showDetails}</span>
              <motion.span
                aria-hidden="true"
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ duration: 0.15 }}
                className="inline-block text-xs text-zinc-500 motion-reduce:transform-none"
              >
                ▾
              </motion.span>
            </span>
          </span>
          {earned !== null && <PointsMeter earned={earned} max={max} />}
        </button>
      </h3>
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
            <div className="border-t border-zinc-200/80 px-4 py-3">{children}</div>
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

function FaviconDetails({
  findings,
  previews,
  locale,
  dictionary,
}: {
  findings: Finding[];
  previews: CheckReport["previews"];
  locale: Locale;
  dictionary: Dictionary["checker"];
}) {
  const copy = dictionary.result.previews;
  return (
    <div className="space-y-5">
      {FAVICON_GROUPS.map((group) => {
        const groupFindings = findings.filter((f) => f.category === group);
        if (groupFindings.length === 0) return null;
        return (
          <div key={group}>
            <h4 className="mb-2 text-xs font-semibold text-zinc-700">{dictionary.result.faviconGroups[group]}</h4>
            <FindingList findings={groupFindings} dictionary={dictionary} />
          </div>
        );
      })}
      <div>
        <h4 className="text-xs font-semibold text-zinc-700">{copy.heading}</h4>
        <p className="mt-1 text-xs text-zinc-500">{copy.disclaimer}</p>
        <div className="mt-3 grid grid-cols-2 divide-x divide-y divide-zinc-200/80 overflow-hidden rounded-lg border border-zinc-200/80 bg-white/60 sm:grid-cols-4 sm:divide-y-0">
          {(["browser", "search", "ios", "android"] as const).map((surface) => (
            <PreviewCard key={surface} label={copy[surface]} asset={previews[surface]} alt={copy[surface]} dictionary={dictionary} />
          ))}
        </div>
      </div>
      <Link
        href={generatorPath(locale)}
        className="inline-block rounded-md border border-zinc-300 px-3 py-2 text-xs font-semibold text-zinc-700 outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900"
      >
        {dictionary.result.generatorLink}
      </Link>
    </div>
  );
}

const cardStagger = {
  hidden: { opacity: 0, y: 6 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.2, delay: i * 0.05 } }),
};

function isFaviconFinding(finding: Finding): boolean {
  return (FAVICON_GROUPS as string[]).includes(finding.category);
}

export function CheckerResult({ report, locale, dictionary, onCheckAnother }: CheckerResultProps) {
  return (
    <section aria-live="polite" className="space-y-6">
      <motion.div custom={0} initial="hidden" animate="visible" variants={cardStagger} className="motion-reduce:transition-none">
        <ScoreCard report={report} locale={locale} dictionary={dictionary} onCheckAnother={onCheckAnother} />
      </motion.div>

      <motion.div custom={1} initial="hidden" animate="visible" variants={cardStagger} className="motion-reduce:transition-none space-y-3">
        {report.score.sections.map((section) => {
          const findings = report.findings.filter((f) => (section.id === "favicon" ? isFaviconFinding(f) : f.category === section.id));
          return (
            <ReportSection key={section.id} section={section} findings={findings} locale={locale} dictionary={dictionary}>
              {section.id === "favicon" ? (
                <FaviconDetails findings={findings} previews={report.previews} locale={locale} dictionary={dictionary} />
              ) : (
                <FindingList findings={findings} dictionary={dictionary} />
              )}
            </ReportSection>
          );
        })}
      </motion.div>
    </section>
  );
}
