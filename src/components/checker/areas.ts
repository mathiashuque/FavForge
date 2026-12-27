import type { CheckReport, FaviconCategory, Finding, FindingCategory, SectionId } from "@/lib/checker/report";

export const FAVICON_GROUPS: FaviconCategory[] = ["classic", "search", "apple", "manifest"];

/**
 * The six scored areas, in report order; the "What we check" copy follows the same order.
 * `checks` is how many pixels an area shows before a check: what a site that passes everything produces.
 */
export const AREAS: { id: SectionId; checks: number }[] = [
  { id: "indexing", checks: 4 },
  { id: "metadata", checks: 2 },
  { id: "content", checks: 5 },
  { id: "social", checks: 3 },
  { id: "technical", checks: 4 },
  { id: "favicon", checks: 10 },
];

export function areaOf(category: FindingCategory): SectionId {
  switch (category) {
    case "classic":
    case "search":
    case "apple":
    case "manifest":
      return "favicon";
    default:
      return category;
  }
}

export function areaFindings(report: CheckReport, area: SectionId): Finding[] {
  return report.findings.filter((finding) => areaOf(finding.category) === area);
}

/** Areas that need work, or could not be scored, start with their details open. */
export function initiallyOpenAreas(report: CheckReport): SectionId[] {
  return report.score.sections
    .filter(({ id, earned }) => earned === null || areaFindings(report, id).some(({ severity }) => severity === "warning" || severity === "fail"))
    .map(({ id }) => id);
}
