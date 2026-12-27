"use client";

import { useEffect } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { areaOf } from "@/components/checker/areas";
import { fillTemplate, findingMessage, formatPoints } from "@/components/checker/report-text";
import type { CheckReport, ScoreReport, SectionId } from "@/lib/checker/report";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type ScoreCardProps = {
  report: CheckReport;
  locale: Locale;
  dictionary: Dictionary["checker"];
  onSelectArea: (area: SectionId) => void;
};

const BAND_CLASSES: Record<ScoreReport["band"], { text: string; fill: string }> = {
  good: { text: "text-good", fill: "bg-good" },
  fair: { text: "text-warn", fill: "bg-warn" },
  poor: { text: "text-bad", fill: "bg-bad" },
};

const COUNT_SECONDS = 0.9;
const CELLS = 10;

/** Counts up to the score. Decorative: assistive tech reads the final value from the heading instead. */
function CountUp({ value, locale }: { value: number; locale: Locale }) {
  const shouldReduceMotion = useReducedMotion();
  const count = useMotionValue(shouldReduceMotion ? value : 0);
  const text = useTransform(count, (current) => formatPoints(Math.round(current * 10) / 10, locale));

  useEffect(() => {
    if (shouldReduceMotion) {
      count.set(value);
      return;
    }
    const controls = animate(count, value, { duration: COUNT_SECONDS, ease: "easeOut" });
    return () => controls.stop();
  }, [count, value, shouldReduceMotion]);

  return <motion.span>{text}</motion.span>;
}

/** One cell per point; the last one fills partially, so 7.4 reads as 7 cells and a bit. */
function PixelMeter({ value, fillClass }: { value: number; fillClass: string }) {
  return (
    <div aria-hidden="true" className="grid grid-cols-10 gap-1">
      {Array.from({ length: CELLS }, (_, index) => (
        <span key={index} className="block h-6 overflow-hidden bg-sunken sm:h-8">
          <motion.span
            className={`block h-full origin-left ${fillClass}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: Math.min(1, Math.max(0, value - index)) }}
            transition={{ duration: COUNT_SECONDS / CELLS, delay: (index * COUNT_SECONDS) / CELLS, ease: "linear" }}
          />
        </span>
      ))}
    </div>
  );
}

/** The checked site as a browser tab, with the favicon the check found. */
function SiteTab({ report }: { report: CheckReport }) {
  const icon = report.previews.browser;
  return (
    <div className="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-2 border-b border-line">
      <div className="-mb-px flex max-w-full min-w-0 items-center gap-2 rounded-t-lg border border-b-2 border-line border-b-ember bg-surface px-3.5 py-2.5 sm:max-w-sm">
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element -- bounded server-generated data URL, not a third-party request
          <img src={icon.dataUrl} alt="" className="size-5 shrink-0 rounded-[3px] bg-white object-contain p-0.5" />
        ) : (
          <span aria-hidden="true" className="size-4 shrink-0 rounded-[3px] border border-dashed border-edge" />
        )}
        <span className="truncate text-sm font-medium text-ink">{report.title ?? new URL(report.finalUrl).hostname}</span>
      </div>
      <p className="min-w-0 py-2.5 font-mono text-xs break-all text-muted">{report.finalUrl}</p>
    </div>
  );
}

export function ScoreCard({ report, locale, dictionary, onSelectArea }: ScoreCardProps) {
  const { result } = dictionary;
  const { score, findings } = report;
  const value = formatPoints(score.value, locale);
  const band = BAND_CLASSES[score.band];
  const fixes = score.topFixes.flatMap((id) => findings.find((finding) => finding.id === id) ?? []);
  const notices = [score.blocked && result.blockedNotice, score.contentNotScored && result.contentNotScoredNotice].filter(
    (notice) => typeof notice === "string",
  );

  return (
    <div>
      <SiteTab report={report} />
      <div className={`mt-8 grid gap-10 ${fixes.length > 0 ? "lg:grid-cols-2 lg:gap-16" : ""}`}>
        <div className="max-w-xl">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h2 className="text-7xl font-semibold tracking-[-0.04em] text-ink tabular-nums sm:text-8xl">
              <span aria-hidden="true">
                <CountUp value={score.value} locale={locale} />
                <span className="ml-2 text-2xl font-normal tracking-normal text-muted">/ 10</span>
              </span>
              <span className="sr-only">{fillTemplate(result.outOfTen, { score: value })}</span>
            </h2>
            <span className={`text-2xl font-semibold ${band.text}`}>{result.band[score.band]}</span>
          </div>
          <div className="mt-5">
            <PixelMeter value={score.value} fillClass={band.fill} />
          </div>
          <p className="mt-5 leading-7 text-ink">{result.bandDescription[score.band]}</p>
          {notices.map((notice) => (
            <p key={notice} className="mt-4 rounded-md bg-warn-soft px-4 py-3 text-sm leading-6 text-warn">
              {notice}
            </p>
          ))}
        </div>

        {fixes.length > 0 && (
          <div>
            <h3 id="checker-fix-first" className="font-display text-2xl font-semibold text-ink">{result.fixFirst}</h3>
            <ol aria-labelledby="checker-fix-first" className="mt-4 border-t border-line">
              {fixes.map((finding) => {
                const area = areaOf(finding.category);
                return (
                  <li key={finding.id} className="border-b border-line">
                    <a
                      href={`#checker-area-${area}`}
                      onClick={(event) => {
                        event.preventDefault();
                        onSelectArea(area);
                      }}
                      className="group flex gap-4 py-4 leading-7 text-ink"
                    >
                      <span aria-hidden="true" className="mt-2 size-3 shrink-0 bg-ember transition-transform group-hover:scale-125" />
                      <span className="min-w-0 break-words decoration-ember decoration-2 underline-offset-4 group-hover:underline">{findingMessage(finding, dictionary)}</span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
