import type { MouseEvent, ReactNode } from "react";
import { AREAS, areaFindings } from "@/components/checker/areas";
import { CheckPixel, type PixelState } from "@/components/checker/CheckPixel";
import { fillTemplate, formatPoints, severitySummary } from "@/components/checker/report-text";
import type { CheckReport, SectionId } from "@/lib/checker/report";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type CheckBoardProps = {
  pending: boolean;
  report: CheckReport | null;
  locale: Locale;
  dictionary: Dictionary["checker"];
  onSelectArea: (area: SectionId) => void;
};

const tileClass = "flex h-full flex-col bg-paper p-4 sm:p-6";

/** Later areas light up later, so the result reads as one sweep of about 1.2 seconds. */
const pixelDelay = (areaIndex: number, pixelIndex: number) => areaIndex * 0.12 + pixelIndex * 0.03;

function Pixels({ states, areaIndex }: { states: PixelState[]; areaIndex: number }) {
  return (
    <span aria-hidden="true" className="flex flex-wrap gap-1">
      {states.map((state, index) => (
        <CheckPixel key={index} state={state} delay={pixelDelay(areaIndex, index)} />
      ))}
    </span>
  );
}

function AreaTitle({ children }: { children: ReactNode }) {
  return <span className="mt-4 text-sm font-semibold text-ink sm:text-base">{children}</span>;
}

/** The six areas with one pixel per check: a legend before a check, a progress view during it, and the result after it. */
export function CheckBoard({ pending, report, locale, dictionary, onSelectArea }: CheckBoardProps) {
  const { heading, items } = dictionary.whatWeCheck;

  return (
    <section>
      <h2 id="check-board-heading" className="text-lg font-semibold text-ink">{heading}</h2>
      <ul aria-labelledby="check-board-heading" className="mt-4 grid grid-cols-2 gap-px border border-line bg-line lg:grid-cols-3">
        {AREAS.map((area, areaIndex) => {
          const { title, description } = items[areaIndex];

          if (!report) {
            return (
              <li key={area.id}>
                <div className={tileClass}>
                  <Pixels states={Array<PixelState>(area.checks).fill(pending ? "checking" : "unlit")} areaIndex={areaIndex} />
                  <AreaTitle>{title}</AreaTitle>
                  <span className="mt-1.5 text-xs leading-5 text-muted sm:text-sm sm:leading-6">{description}</span>
                </div>
              </li>
            );
          }

          const findings = areaFindings(report, area.id);
          const { earned, max } = report.score.sections[areaIndex];
          const points = { earned: formatPoints(earned ?? 0, locale), max: formatPoints(max, locale) };

          return (
            <li key={area.id}>
              <a
                href={`#checker-area-${area.id}`}
                onClick={(event: MouseEvent) => {
                  event.preventDefault();
                  onSelectArea(area.id);
                }}
                className={`group transition-colors hover:bg-surface focus-visible:relative ${tileClass}`}
              >
                <Pixels states={findings.map((finding) => finding.severity)} areaIndex={areaIndex} />
                <AreaTitle>
                  <span className="decoration-ember decoration-2 underline-offset-4 group-hover:underline">{title}</span>
                </AreaTitle>
                {earned === null ? (
                  <span className="mt-1 text-sm text-muted">{dictionary.result.notScored}</span>
                ) : (
                  <span className="mt-1 text-sm text-muted tabular-nums">
                    <span aria-hidden="true">
                      <span className="text-lg font-semibold text-ink">{points.earned}</span> / {points.max}
                    </span>
                    <span className="sr-only">{fillTemplate(dictionary.result.sectionPoints, points)}</span>
                  </span>
                )}
                <span className="sr-only">{severitySummary(findings, dictionary)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
