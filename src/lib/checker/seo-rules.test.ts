import { describe, expect, it } from "vitest";
import type { PageFacts } from "./page-facts";
import { evaluateSeoFindings, type SeoEvidence } from "./seo-rules";
import { goodEvidence, goodFacts } from "./seo-fixtures";

const withFacts = (facts: Partial<PageFacts>): SeoEvidence => ({ ...goodEvidence, facts: { ...goodFacts, ...facts } });
const find = (evidence: SeoEvidence, prefix: string) => evaluateSeoFindings(evidence).find((f) => f.id.startsWith(prefix));

describe("evaluateSeoFindings", () => {
  it("passes every rule, worth nine points, on a good page", () => {
    const findings = evaluateSeoFindings(goodEvidence);
    expect(findings.every((f) => f.severity === "pass")).toBe(true);
    expect(findings.reduce((sum, f) => sum + (f.points?.max ?? 0), 0)).toBeCloseTo(9);
    expect(findings.every((f) => f.points?.earned === f.points?.max)).toBe(true);
  });

  it.each<[string, SeoEvidence, string, string, number | undefined]>([
    ["meta noindex", withFacts({ robotsMeta: ["index", "noindex"] }), "noindex-present", "fail", 0],
    ["header noindex", { ...goodEvidence, robotsTag: "noindex" }, "noindex-present", "fail", 0],
    ["header for another bot", { ...goodEvidence, robotsTag: "otherbot: noindex" }, "noindex-ok", "pass", 1.5],
    ["robots blocked", { ...goodEvidence, robots: "blocked" }, "robots-blocked", "fail", 0],
    ["robots unverified", { ...goodEvidence, robots: "unverified" }, "robots-unverified", "info", undefined],
    ["no canonical", withFacts({ canonicals: [] }), "canonical-missing", "warning", 0.25],
    ["canonical elsewhere", withFacts({ canonicals: ["https://example.com/other"] }), "canonical-elsewhere", "warning", 0.25],
    ["canonical with another query", withFacts({ canonicals: ["/page?a=1"] }), "canonical-elsewhere", "warning", 0.25],
    ["relative canonical with fragment", withFacts({ canonicals: ["/page#top"] }), "canonical-ok", "pass", 0.5],
    ["empty canonical", withFacts({ canonicals: [""] }), "canonical-invalid", "fail", 0],
    ["unparsable canonical", withFacts({ canonicals: ["https://[bad"] }), "canonical-invalid", "fail", 0],
    ["conflicting canonicals", withFacts({ canonicals: ["/page", "/other"] }), "canonical-invalid", "fail", 0],
    ["equivalent canonicals", withFacts({ canonicals: ["/page", "https://example.com/page"] }), "canonical-ok", "pass", 0.5],
    ["no sitemap", { ...goodEvidence, sitemap: "missing" }, "sitemap-missing", "warning", 0.25],
    ["broken sitemap", { ...goodEvidence, sitemap: "broken" }, "sitemap-broken", "fail", 0],
    ["sitemap unverified", { ...goodEvidence, sitemap: "unverified" }, "sitemap-unverified", "info", undefined],
    ["no title", withFacts({ title: null }), "title-missing", "fail", 0],
    ["title of 14", withFacts({ title: "a".repeat(14) }), "title-short", "warning", 0.5],
    ["title of 15", withFacts({ title: "a".repeat(15) }), "title-ok", "pass", 1],
    ["title of 60", withFacts({ title: "a".repeat(60) }), "title-ok", "pass", 1],
    ["title of 61", withFacts({ title: "a".repeat(61) }), "title-long", "warning", 0.5],
    ["title of 60 emoji", withFacts({ title: "🦊".repeat(60) }), "title-ok", "pass", 1],
    ["no description", withFacts({ description: null }), "description-missing", "fail", 0],
    ["description of 49", withFacts({ description: "a".repeat(49) }), "description-short", "warning", 0.5],
    ["description of 50", withFacts({ description: "a".repeat(50) }), "description-ok", "pass", 1],
    ["description of 160", withFacts({ description: "a".repeat(160) }), "description-ok", "pass", 1],
    ["description of 161", withFacts({ description: "a".repeat(161) }), "description-long", "warning", 0.5],
    ["no H1", withFacts({ headingLevels: [2] }), "h1-missing", "fail", 0],
    ["two H1s", withFacts({ headingLevels: [1, 1] }), "h1-multiple", "warning", 0.25],
    ["skipped heading", withFacts({ headingLevels: [1, 3] }), "heading-order-skipped", "warning", 0.125],
    ["heading going back up", withFacts({ headingLevels: [1, 2, 3, 2] }), "heading-order-ok", "pass", 0.25],
    ["49 words", withFacts({ wordCount: 49 }), "text-very-thin", "fail", 0],
    ["50 words", withFacts({ wordCount: 50 }), "text-thin", "warning", 0.25],
    ["199 words", withFacts({ wordCount: 199 }), "text-thin", "warning", 0.25],
    ["200 words", withFacts({ wordCount: 200 }), "text-ok", "pass", 0.5],
    ["alt missing on half", withFacts({ images: { total: 4, missingAlt: 2 } }), "alt-missing", "warning", 0.25],
    ["alt missing on most", withFacts({ images: { total: 4, missingAlt: 3 } }), "alt-missing", "fail", 0],
    ["no internal links", withFacts({ internalLinks: 0 }), "links-missing", "warning", 0.125],
    ["partial Open Graph", withFacts({ og: { ...goodFacts.og, description: null } }), "og-text-partial", "warning", 0.2],
    ["no Open Graph", withFacts({ og: { title: null, description: null, image: null } }), "og-text-missing", "fail", 0],
    ["no og:image", { ...goodEvidence, ogImage: "missing" }, "og-image-missing", "fail", 0],
    ["broken og:image", { ...goodEvidence, ogImage: "broken" }, "og-image-broken", "fail", 0],
    ["og:image unverified", { ...goodEvidence, ogImage: "unverified" }, "og-image-unverified", "info", undefined],
    ["no twitter card", withFacts({ twitterCard: null }), "twitter-card-missing", "warning", 0.1],
    ["plain HTTP", { ...goodEvidence, finalUrl: new URL("http://example.com/page") }, "https-missing", "fail", 0],
    ["no viewport", withFacts({ viewport: null }), "viewport-missing", "fail", 0],
    ["fixed viewport", withFacts({ viewport: "width=1024" }), "viewport-not-responsive", "warning", 0.15],
    ["spaced viewport", withFacts({ viewport: "initial-scale=1, width = device-width" }), "viewport-ok", "pass", 0.3],
    ["no lang", withFacts({ lang: null }), "lang-missing", "warning", 0.1],
    ["no structured data", withFacts({ structuredData: { jsonLdTotal: 0, jsonLdValid: 0, microdata: false } }), "structured-data-missing", "warning", 0.1],
    ["invalid JSON-LD", withFacts({ structuredData: { jsonLdTotal: 1, jsonLdValid: 0, microdata: false } }), "structured-data-invalid", "fail", 0],
    ["microdata", withFacts({ structuredData: { jsonLdTotal: 0, jsonLdValid: 0, microdata: true } }), "structured-data-ok", "pass", 0.2],
  ])("%s", (_name, evidence, id, severity, earned) => {
    const finding = find(evidence, id);
    expect(finding).toMatchObject({ id, severity });
    if (earned === undefined) expect(finding?.points).toBeUndefined();
    else expect(finding?.points?.earned).toBeCloseTo(earned);
  });

  it("leaves out rules that do not apply", () => {
    const evidence = withFacts({ images: { total: 0, missingAlt: 0 }, headingLevels: [] });
    expect(find(evidence, "alt-")).toBeUndefined();
    expect(find(evidence, "heading-order-")).toBeUndefined();
  });

  it("does not judge content that needs JavaScript", () => {
    const content = evaluateSeoFindings(withFacts({ looksClientRendered: true, wordCount: 0, headingLevels: [] })).filter((f) => f.category === "content");
    expect(content.map((f) => [f.id, f.severity])).toEqual([["client-rendered", "info"]]);
  });

  it("says when only part of the page was analyzed", () => {
    expect(find(withFacts({ truncated: true }), "page-truncated")).toMatchObject({ severity: "info" });
  });
});
