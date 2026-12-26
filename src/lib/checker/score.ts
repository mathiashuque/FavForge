import type { FaviconCategory, Finding, FindingCategory, ScoreReport, SectionId } from "./report";

const SECTION_WEIGHTS: [SectionId, number][] = [
  ["indexing", 3], ["metadata", 2], ["content", 2], ["social", 1], ["technical", 1], ["favicon", 1],
];
const FAVICON_POINTS: Record<FaviconCategory, number> = { search: 0.5, classic: 0.2, apple: 0.15, manifest: 0.15 };
const BLOCKING_IDS = new Set(["noindex-present", "robots-blocked"]);
const BLOCKED_SCORE_CAP = 3;
const MIN_SCORE = 1;
const MAX_TOP_FIXES = 3;

function isFaviconCategory(category: FindingCategory): category is FaviconCategory {
  return category in FAVICON_POINTS;
}

function sectionOf(category: FindingCategory): SectionId {
  return isFaviconCategory(category) ? "favicon" : category;
}

/** Splits each favicon category's points equally over its findings, ignoring informational ones. */
export function withFaviconPoints(findings: Finding[]): Finding[] {
  return findings.map((finding) => {
    const { category, severity } = finding;
    if (severity === "info" || !isFaviconCategory(category)) return finding;
    const scored = findings.filter((other) => other.category === category && other.severity !== "info").length;
    const max = FAVICON_POINTS[category] / scored;
    const warningShare = category === "search" ? 0 : 0.5;
    const share = severity === "pass" ? 1 : severity === "warning" ? warningShare : 0;
    return { ...finding, points: { earned: max * share, max } };
  });
}

function lostPoints({ points }: Finding): number {
  return points ? points.max - points.earned : 0;
}

function bandFor(value: number): ScoreReport["band"] {
  if (value >= 7) return "good";
  return value >= 4 ? "fair" : "poor";
}

/** Turns scored findings into a 1-10 rating. Sections with nothing to score leave the total. */
export function scoreFindings(findings: Finding[]): ScoreReport {
  const sections = SECTION_WEIGHTS.map(([id, max]) => {
    const points = findings.flatMap((f) => (sectionOf(f.category) === id && f.points ? [f.points] : []));
    const available = points.reduce((sum, p) => sum + p.max, 0);
    const earned = available > 0 ? (max * points.reduce((sum, p) => sum + p.earned, 0)) / available : null;
    return { id, earned, max };
  });
  const scored = sections.flatMap(({ earned, max }) => (earned === null ? [] : [{ earned, max }]));
  const weight = scored.reduce((sum, s) => sum + s.max, 0);
  const total = weight > 0 ? (10 * scored.reduce((sum, s) => sum + s.earned, 0)) / weight : 0;

  const blocked = findings.some((f) => BLOCKING_IDS.has(f.id));
  const lostAny = findings.some((f) => lostPoints(f) > 0);
  // A perfect 10 is reserved for pages with nothing left to fix.
  const rounded = Math.min(Math.round(total * 10) / 10, lostAny ? 9.9 : 10);
  const value = Math.max(MIN_SCORE, blocked ? Math.min(rounded, BLOCKED_SCORE_CAP) : rounded);

  const topFixes = findings
    .filter((f) => lostPoints(f) > 0)
    .sort((a, b) => Number(BLOCKING_IDS.has(b.id)) - Number(BLOCKING_IDS.has(a.id)) || lostPoints(b) - lostPoints(a))
    .slice(0, MAX_TOP_FIXES)
    .map((f) => f.id);

  return {
    value,
    band: bandFor(value),
    blocked,
    contentNotScored: sections.some((s) => s.id === "content" && s.earned === null),
    sections,
    topFixes,
  };
}
