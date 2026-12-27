import type { Finding } from "@/lib/checker/report";
import type { Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export function fillTemplate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return Object.entries(params).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, () => String(value)), template);
}

export function findingMessage(finding: Finding, dictionary: Dictionary["checker"]): string {
  return fillTemplate(dictionary.result.findings[finding.messageKey] ?? finding.messageKey, finding.params);
}

/** Rounds down, so a section with open problems never reads as full. */
export function formatPoints(value: number, locale: Locale): string {
  const roundedDown = Math.floor(value * 10 + 1e-6) / 10;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(roundedDown);
}

const SEVERITY_ORDER: Finding["severity"][] = ["fail", "warning", "pass", "info"];

/** Text equivalent of an area's pixels, worst first. */
export function severitySummary(findings: Finding[], dictionary: Dictionary["checker"]): string {
  return SEVERITY_ORDER.map((severity) => ({ severity, count: findings.filter((finding) => finding.severity === severity).length }))
    .filter(({ count }) => count > 0)
    .map(({ severity, count }) => `${count} ${dictionary.result.severity[severity]}`)
    .join(", ");
}
