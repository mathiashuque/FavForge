import { fillTemplate, findingMessage, formatPoints } from "@/components/checker/report-text";
import type { CheckReport, ScoreReport } from "@/lib/checker/report";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type ScoreCardProps = {
  report: CheckReport;
  locale: Locale;
  dictionary: Dictionary["checker"];
  onCheckAnother: () => void;
};

const BAND_CLASSES: Record<ScoreReport["band"], string> = {
  good: "border-emerald-200 bg-emerald-50 text-emerald-700",
  fair: "border-amber-200 bg-amber-50 text-amber-700",
  poor: "border-red-200 bg-red-50 text-red-700",
};

export function ScoreCard({ report, locale, dictionary, onCheckAnother }: ScoreCardProps) {
  const { result } = dictionary;
  const { score, finalUrl, findings } = report;
  const value = formatPoints(score.value, locale);
  const fixes = score.topFixes.flatMap((id) => findings.find((finding) => finding.id === id) ?? []);
  const notices = [score.blocked && result.blockedNotice, score.contentNotScored && result.contentNotScoredNotice].filter(
    (notice) => typeof notice === "string",
  );

  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h2 className="text-5xl font-semibold tracking-[-0.04em] tabular-nums text-zinc-950">
          <span aria-hidden="true">
            {value}
            <span className="ml-1 text-xl font-normal tracking-normal text-zinc-500">/ 10</span>
          </span>
          <span className="sr-only">{fillTemplate(result.outOfTen, { score: value })}</span>
        </h2>
        <span className={`rounded-full border px-2.5 py-1 text-sm font-semibold ${BAND_CLASSES[score.band]}`}>{result.band[score.band]}</span>
      </div>
      <p className="mt-3 text-sm leading-6 text-zinc-600">{result.bandDescription[score.band]}</p>
      <p className="mt-1 font-mono text-xs break-all text-zinc-500">{finalUrl}</p>

      {notices.map((notice) => (
        <p key={notice} className="mt-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-800">
          {notice}
        </p>
      ))}

      {fixes.length > 0 && (
        <div className="mt-5 border-t border-zinc-200/80 pt-4">
          <h3 id="checker-fix-first" className="text-sm font-semibold text-zinc-950">{result.fixFirst}</h3>
          <ol aria-labelledby="checker-fix-first" className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-6 text-zinc-700 marker:text-zinc-400">
            {fixes.map((finding) => (
              <li key={finding.id} className="break-words">{findingMessage(finding, dictionary)}</li>
            ))}
          </ol>
        </div>
      )}

      <p className="mt-5 text-xs leading-5 text-zinc-500">{result.limitsNote}</p>
      <button
        type="button"
        onClick={onCheckAnother}
        className="mt-4 rounded-md border border-zinc-300 px-3 py-2 text-zinc-700 outline-none transition-colors hover:bg-zinc-100 focus-visible:ring-2 focus-visible:ring-zinc-900"
      >
        <span className="block text-xs font-semibold">{result.checkAnother}</span>
      </button>
    </div>
  );
}
