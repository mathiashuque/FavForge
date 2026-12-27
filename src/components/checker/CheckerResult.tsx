"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { areaFindings, FAVICON_GROUPS } from "@/components/checker/areas";
import { buttonClass } from "@/components/ui/button";
import { fillTemplate, findingMessage, formatPoints } from "@/components/checker/report-text";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { generatorPath } from "@/lib/i18n/routes";
import type { CheckReport, Finding, PreviewAsset, ScoreReport, SectionId } from "@/lib/checker/report";

type CheckerResultProps = {
  report: CheckReport;
  locale: Locale;
  dictionary: Dictionary["checker"];
  openAreas: SectionId[];
  onAreaOpenChange: (area: SectionId, open: boolean) => void;
  onCheckAnother: () => void;
};

function severityGlyph(severity: Finding["severity"]): string {
  if (severity === "pass") return "✓";
  if (severity === "warning") return "!";
  if (severity === "fail") return "✕";
  return "i";
}

function severityClasses(severity: Finding["severity"]): string {
  if (severity === "pass") return "bg-good-soft text-good";
  if (severity === "warning") return "bg-warn-soft text-warn";
  if (severity === "fail") return "bg-bad-soft text-bad";
  return "bg-sunken text-muted";
}

function FindingRow({ finding, dictionary }: { finding: Finding; dictionary: Dictionary["checker"] }) {
  return (
    <li className="flex items-start gap-3 text-sm">
      <span
        aria-hidden="true"
        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[3px] text-[11px] font-bold ${severityClasses(finding.severity)}`}
      >
        {severityGlyph(finding.severity)}
      </span>
      <span className="sr-only">{dictionary.result.severity[finding.severity]}: </span>
      <span className="min-w-0 break-words leading-6 text-ink">
        {findingMessage(finding, dictionary)}
        {finding.evidence && <span className="ml-1 break-all font-mono text-xs text-muted">({finding.evidence})</span>}
      </span>
    </li>
  );
}

function FindingList({ findings, dictionary }: { findings: Finding[]; dictionary: Dictionary["checker"] }) {
  return (
    <ul className="space-y-2.5">
      {findings.map((finding) => (
        <FindingRow key={finding.id} finding={finding} dictionary={dictionary} />
      ))}
    </ul>
  );
}

function ReportSection({
  section,
  open,
  onOpenChange,
  locale,
  dictionary,
  children,
}: {
  section: ScoreReport["sections"][number];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  locale: Locale;
  dictionary: Dictionary["checker"];
  children: React.ReactNode;
}) {
  const { id, earned, max } = section;
  const panelId = `checker-section-${id}`;
  const points = earned === null ? null : { earned: formatPoints(earned, locale), max: formatPoints(max, locale) };

  return (
    <section id={`checker-area-${id}`} className="scroll-mt-24 border-t border-line last:border-b sm:scroll-mt-16">
      <h3>
        <button
          type="button"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-controls={open ? panelId : undefined}
          className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-x-3 gap-y-2 py-4 text-left"
        >
          <span className="font-semibold text-ink">{dictionary.result.sections[id]}</span>
          <span className="flex items-center gap-3">
            {points ? (
              <span className="text-sm font-semibold whitespace-nowrap tabular-nums text-ink">
                <span aria-hidden="true">
                  {points.earned} <span className="font-normal text-muted">/ {points.max}</span>
                </span>
                <span className="sr-only">{fillTemplate(dictionary.result.sectionPoints, points)}</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-muted">{dictionary.result.notScored}</span>
            )}
            <span className="sr-only">{open ? dictionary.result.showLess : dictionary.result.showDetails}</span>
            <motion.span
              aria-hidden="true"
              animate={{ rotate: open ? 180 : 0 }}
              transition={{ duration: 0.15 }}
              className="inline-block text-xs text-muted"
            >
              ▾
            </motion.span>
          </span>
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
            className="overflow-hidden"
          >
            <div className="pt-1 pb-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function PreviewCard({ label, asset, alt, dictionary }: { label: string; asset: PreviewAsset; alt: string; dictionary: Dictionary["checker"] }) {
  return (
    <div className="flex flex-col items-center gap-2 px-3 py-4 text-center">
      <div className={`flex size-16 items-center justify-center rounded-md border border-dashed border-edge ${asset ? "bg-white" : "bg-surface"}`}>
        {asset ? (
          // eslint-disable-next-line @next/next/no-img-element -- bounded server-generated data URL, not a third-party request
          <img src={asset.dataUrl} alt={alt} className="size-10 object-contain" />
        ) : (
          <span className="text-[10px] text-muted">{dictionary.result.previews.noPreview}</span>
        )}
      </div>
      <span className="text-xs font-medium text-muted">{label}</span>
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
    <div className="space-y-6">
      {FAVICON_GROUPS.map((group) => {
        const groupFindings = findings.filter((f) => f.category === group);
        if (groupFindings.length === 0) return null;
        return (
          <div key={group}>
            <h4 className="mb-2.5 text-sm font-semibold text-ink">{dictionary.result.faviconGroups[group]}</h4>
            <FindingList findings={groupFindings} dictionary={dictionary} />
          </div>
        );
      })}
      <div>
        <h4 className="text-sm font-semibold text-ink">{copy.heading}</h4>
        <p className="mt-1 text-xs text-muted">{copy.disclaimer}</p>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(["browser", "search", "ios", "android"] as const).map((surface) => (
            <PreviewCard key={surface} label={copy[surface]} asset={previews[surface]} alt={copy[surface]} dictionary={dictionary} />
          ))}
        </div>
      </div>
      <Link
        href={generatorPath(locale)}
        className={buttonClass("secondary", "sm")}
      >
        {dictionary.result.generatorLink}
      </Link>
    </div>
  );
}

/** Every finding, grouped by area. Open state is owned by the caller so the board and the fixes can open an area. */
export function CheckerResult({ report, locale, dictionary, openAreas, onAreaOpenChange, onCheckAnother }: CheckerResultProps) {
  return (
    <div>
      <div>
        {report.score.sections.map((section) => {
          const findings = areaFindings(report, section.id);
          return (
            <ReportSection
              key={section.id}
              section={section}
              open={openAreas.includes(section.id)}
              onOpenChange={(open) => onAreaOpenChange(section.id, open)}
              locale={locale}
              dictionary={dictionary}
            >
              {section.id === "favicon" ? (
                <FaviconDetails findings={findings} previews={report.previews} locale={locale} dictionary={dictionary} />
              ) : (
                <FindingList findings={findings} dictionary={dictionary} />
              )}
            </ReportSection>
          );
        })}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <p className="max-w-xl text-sm leading-6 text-muted">{dictionary.result.limitsNote}</p>
        <button type="button" onClick={onCheckAnother} className={buttonClass("secondary")}>
          {dictionary.result.checkAnother}
        </button>
      </div>
    </div>
  );
}
