import { resolveAssetUrl } from "./html";
import { GOOD_TEXT_WORDS, MIN_TEXT_WORDS } from "./limits";
import type { PageFacts } from "./page-facts";
import type { Finding, SectionId } from "./report";
import { hasNoindex } from "./robots";

export type SeoEvidence = {
  finalUrl: URL;
  facts: PageFacts;
  robotsTag: string | null;
  robots: "allowed" | "blocked" | "unverified";
  sitemap: "found" | "missing" | "broken" | "unverified";
  ogImage: "ok" | "missing" | "broken" | "unverified";
};

const SEO_FINDING_IDS = [
  "noindex-ok", "noindex-present",
  "robots-ok", "robots-blocked", "robots-unverified",
  "canonical-ok", "canonical-missing", "canonical-elsewhere", "canonical-invalid",
  "sitemap-ok", "sitemap-missing", "sitemap-broken", "sitemap-unverified",
  "title-ok", "title-missing", "title-short", "title-long",
  "description-ok", "description-missing", "description-short", "description-long",
  "h1-ok", "h1-missing", "h1-multiple",
  "heading-order-ok", "heading-order-skipped",
  "text-ok", "text-thin", "text-very-thin",
  "alt-ok", "alt-missing",
  "links-ok", "links-missing",
  "client-rendered", "page-truncated",
  "og-text-ok", "og-text-partial", "og-text-missing",
  "og-image-ok", "og-image-missing", "og-image-broken", "og-image-unverified",
  "twitter-card-ok", "twitter-card-missing",
  "https-ok", "https-missing",
  "viewport-ok", "viewport-missing", "viewport-not-responsive",
  "lang-ok", "lang-missing",
  "structured-data-ok", "structured-data-missing", "structured-data-invalid",
] as const;

type SeoFindingId = (typeof SEO_FINDING_IDS)[number];

function toMessageKey(id: string): string {
  return id.replace(/-(\w)/g, (_match, letter: string) => letter.toUpperCase());
}

export const SEO_MESSAGE_KEYS = SEO_FINDING_IDS.map(toMessageKey);

const EARNED_SHARE = { pass: 1, warning: 0.5, fail: 0 } as const;

const RULE_POINTS = {
  noindex: 1.5, robots: 0.5, canonical: 0.5, sitemap: 0.5,
  title: 1, description: 1,
  h1: 0.5, headingOrder: 0.25, text: 0.5, alt: 0.5, links: 0.25,
  ogText: 0.4, ogImage: 0.4, twitterCard: 0.2,
  https: 0.3, viewport: 0.3, lang: 0.2, structuredData: 0.2,
} as const;

type Outcome = {
  id: SeoFindingId;
  severity: Finding["severity"];
  params?: Finding["params"];
  evidence?: string;
};

function rule(category: Exclude<SectionId, "favicon">, max: number, outcome: Outcome): Finding {
  const finding: Finding = { ...outcome, category, messageKey: toMessageKey(outcome.id) };
  return outcome.severity === "info" ? finding : { ...finding, points: { earned: max * EARNED_SHARE[outcome.severity], max } };
}

function withoutFragment(url: URL): string {
  const copy = new URL(url);
  copy.hash = "";
  return copy.toString();
}

function checkCanonical({ facts, finalUrl }: SeoEvidence): Outcome {
  if (facts.canonicals.length === 0) return { id: "canonical-missing", severity: "warning" };
  const targets = new Set<string>();
  for (const href of facts.canonicals) {
    const url = href ? resolveAssetUrl(href, facts.baseUrl) : null;
    if (!url) return { id: "canonical-invalid", severity: "fail" };
    targets.add(withoutFragment(url));
  }
  if (targets.size > 1) return { id: "canonical-invalid", severity: "fail" };
  const [target] = targets;
  if (target === withoutFragment(finalUrl)) return { id: "canonical-ok", severity: "pass" };
  return { id: "canonical-elsewhere", severity: "warning", evidence: target.slice(0, 300) };
}

function checkLength(name: "title" | "description", value: string | null, min: number, max: number): Outcome {
  if (!value) return { id: `${name}-missing`, severity: "fail" };
  const length = [...value].length;
  if (length < min) return { id: `${name}-short`, severity: "warning", params: { length } };
  if (length > max) return { id: `${name}-long`, severity: "warning", params: { length } };
  return { id: `${name}-ok`, severity: "pass", params: { length } };
}

function evaluateIndexing(evidence: SeoEvidence): Finding[] {
  const { facts, robotsTag, robots, sitemap } = evidence;
  const noindex = [...facts.robotsMeta, robotsTag ?? ""].some(hasNoindex);
  const robotsOutcomes: Record<SeoEvidence["robots"], Outcome> = {
    allowed: { id: "robots-ok", severity: "pass" },
    blocked: { id: "robots-blocked", severity: "fail" },
    unverified: { id: "robots-unverified", severity: "info" },
  };
  const sitemapOutcomes: Record<SeoEvidence["sitemap"], Outcome> = {
    found: { id: "sitemap-ok", severity: "pass" },
    missing: { id: "sitemap-missing", severity: "warning" },
    broken: { id: "sitemap-broken", severity: "fail" },
    unverified: { id: "sitemap-unverified", severity: "info" },
  };
  return [
    rule("indexing", RULE_POINTS.noindex, noindex ? { id: "noindex-present", severity: "fail" } : { id: "noindex-ok", severity: "pass" }),
    rule("indexing", RULE_POINTS.robots, robotsOutcomes[robots]),
    rule("indexing", RULE_POINTS.canonical, checkCanonical(evidence)),
    rule("indexing", RULE_POINTS.sitemap, sitemapOutcomes[sitemap]),
  ];
}

function evaluateContent(facts: PageFacts): Finding[] {
  if (facts.looksClientRendered) return [rule("content", 0, { id: "client-rendered", severity: "info" })];
  const { headingLevels, wordCount, images, internalLinks } = facts;
  const findings: Finding[] = [];

  const h1Count = headingLevels.filter((level) => level === 1).length;
  findings.push(rule("content", RULE_POINTS.h1,
    h1Count === 0 ? { id: "h1-missing", severity: "fail" }
      : h1Count > 1 ? { id: "h1-multiple", severity: "warning", params: { count: h1Count } }
        : { id: "h1-ok", severity: "pass" }));

  if (headingLevels.length > 0) {
    const skips = headingLevels.some((level, index) => index > 0 && level > headingLevels[index - 1] + 1);
    findings.push(rule("content", RULE_POINTS.headingOrder,
      skips ? { id: "heading-order-skipped", severity: "warning" } : { id: "heading-order-ok", severity: "pass" }));
  }

  const params = { count: wordCount };
  findings.push(rule("content", RULE_POINTS.text,
    wordCount < MIN_TEXT_WORDS ? { id: "text-very-thin", severity: "fail", params }
      : wordCount < GOOD_TEXT_WORDS ? { id: "text-thin", severity: "warning", params }
        : { id: "text-ok", severity: "pass", params }));

  if (images.total > 0) {
    findings.push(rule("content", RULE_POINTS.alt,
      images.missingAlt === 0
        ? { id: "alt-ok", severity: "pass" }
        : {
            id: "alt-missing",
            severity: images.missingAlt / images.total > 0.5 ? "fail" : "warning",
            params: { count: images.missingAlt, total: images.total },
          }));
  }

  findings.push(rule("content", RULE_POINTS.links,
    internalLinks === 0 ? { id: "links-missing", severity: "warning" } : { id: "links-ok", severity: "pass", params: { count: internalLinks } }));
  if (facts.truncated) findings.push(rule("content", 0, { id: "page-truncated", severity: "info" }));
  return findings;
}

function evaluateSocial({ facts, ogImage }: SeoEvidence): Finding[] {
  const ogTextCount = [facts.og.title, facts.og.description].filter(Boolean).length;
  const imageOutcomes: Record<SeoEvidence["ogImage"], Outcome> = {
    ok: { id: "og-image-ok", severity: "pass" },
    missing: { id: "og-image-missing", severity: "fail" },
    broken: { id: "og-image-broken", severity: "fail" },
    unverified: { id: "og-image-unverified", severity: "info" },
  };
  return [
    rule("social", RULE_POINTS.ogText,
      ogTextCount === 2 ? { id: "og-text-ok", severity: "pass" }
        : ogTextCount === 1 ? { id: "og-text-partial", severity: "warning" }
          : { id: "og-text-missing", severity: "fail" }),
    rule("social", RULE_POINTS.ogImage, imageOutcomes[ogImage]),
    rule("social", RULE_POINTS.twitterCard,
      facts.twitterCard ? { id: "twitter-card-ok", severity: "pass" } : { id: "twitter-card-missing", severity: "warning" }),
  ];
}

function evaluateTechnical({ facts, finalUrl }: SeoEvidence): Finding[] {
  const { jsonLdTotal, jsonLdValid, microdata } = facts.structuredData;
  return [
    rule("technical", RULE_POINTS.https,
      finalUrl.protocol === "https:" ? { id: "https-ok", severity: "pass" } : { id: "https-missing", severity: "fail" }),
    rule("technical", RULE_POINTS.viewport,
      !facts.viewport ? { id: "viewport-missing", severity: "fail" }
        : /(^|[,;\s])width\s*=\s*device-width/i.test(facts.viewport) ? { id: "viewport-ok", severity: "pass" }
          : { id: "viewport-not-responsive", severity: "warning" }),
    rule("technical", RULE_POINTS.lang, facts.lang ? { id: "lang-ok", severity: "pass" } : { id: "lang-missing", severity: "warning" }),
    rule("technical", RULE_POINTS.structuredData,
      jsonLdValid > 0 || microdata ? { id: "structured-data-ok", severity: "pass" }
        : jsonLdTotal > 0 ? { id: "structured-data-invalid", severity: "fail" }
          : { id: "structured-data-missing", severity: "warning" }),
  ];
}

/** Evaluates every non-favicon SEO rule from gathered evidence. Pure — no I/O. */
export function evaluateSeoFindings(evidence: SeoEvidence): Finding[] {
  const { facts } = evidence;
  return [
    ...evaluateIndexing(evidence),
    rule("metadata", RULE_POINTS.title, checkLength("title", facts.title, 15, 60)),
    rule("metadata", RULE_POINTS.description, checkLength("description", facts.description, 50, 160)),
    ...evaluateContent(facts),
    ...evaluateSocial(evidence),
    ...evaluateTechnical(evidence),
  ];
}
