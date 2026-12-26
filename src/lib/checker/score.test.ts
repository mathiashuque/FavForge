import { describe, expect, it } from "vitest";
import type { Finding } from "./report";
import { scoreFindings, withFaviconPoints } from "./score";
import { goodEvidence, goodFacts } from "./seo-fixtures";
import { evaluateSeoFindings, type SeoEvidence } from "./seo-rules";

const favicon = (severity: Finding["severity"]): Finding[] =>
  (["classic", "search", "apple", "manifest"] as const).map((category) => ({ id: `${category}-x`, category, severity, messageKey: "x" }));
const score = (evidence: SeoEvidence, icons = favicon("pass")) => scoreFindings([...evaluateSeoFindings(evidence), ...withFaviconPoints(icons)]);
const earned = (report: ReturnType<typeof scoreFindings>, id: string) => report.sections.find((s) => s.id === id)?.earned;

describe("scoreFindings", () => {
  it("gives 10 to a page that passes everything", () => {
    const report = score(goodEvidence);
    expect(report).toMatchObject({ value: 10, band: "good", blocked: false, contentNotScored: false, topFixes: [] });
    expect(report.sections.map((s) => [s.id, s.max])).toEqual([
      ["indexing", 3], ["metadata", 2], ["content", 2], ["social", 1], ["technical", 1], ["favicon", 1],
    ]);
  });

  it("never goes below 1", () => {
    const allFail = [...evaluateSeoFindings(goodEvidence), ...withFaviconPoints(favicon("fail"))]
      .map((f): Finding => ({ ...f, severity: "fail", points: { earned: 0, max: f.points?.max ?? 0 } }));
    expect(scoreFindings(allFail)).toMatchObject({ value: 1, band: "poor" });
  });

  it.each<[string, SeoEvidence, string]>([
    ["noindex", { ...goodEvidence, robotsTag: "noindex" }, "noindex-present"],
    ["robots.txt", { ...goodEvidence, robots: "blocked" }, "robots-blocked"],
  ])("caps a page blocked by %s and lists that fix first", (_name, evidence, id) => {
    const report = score({ ...evidence, facts: { ...goodFacts, title: null, description: null } });
    expect(report).toMatchObject({ value: 3, band: "poor", blocked: true });
    expect(report.topFixes[0]).toBe(id);
    expect(report.topFixes).toHaveLength(3);
  });

  it("leaves content that needs JavaScript out of the total", () => {
    const report = score({ ...goodEvidence, facts: { ...goodFacts, looksClientRendered: true, wordCount: 0 } });
    expect(report).toMatchObject({ value: 10, contentNotScored: true });
    expect(earned(report, "content")).toBeNull();
  });

  it("does not take points for checks it could not verify", () => {
    expect(score({ ...goodEvidence, robots: "unverified", sitemap: "unverified", ogImage: "unverified" }).value).toBe(10);
  });

  it("orders fixes by points lost and uses band limits", () => {
    const report = score({ ...goodEvidence, facts: { ...goodFacts, lang: null, description: null, headingLevels: [2] } });
    expect(report.topFixes).toEqual(["description-missing", "h1-missing", "lang-missing"]);
    expect(report).toMatchObject({ value: 8.4, band: "good" });
  });

  it("keeps 10 for pages with nothing left to fix", () => {
    const icons = [...favicon("pass"), ...Array.from({ length: 5 }, (_, i): Finding => ({ id: `m${i}`, category: "manifest", severity: i ? "pass" : "warning", messageKey: "x" }))];
    expect(score(goodEvidence, icons)).toMatchObject({ value: 9.9, topFixes: ["m0"] });
  });

  it("scores a site without any favicon", () => {
    const icons = favicon("warning").concat({ id: "svg-not-declared", category: "classic", severity: "info", messageKey: "x" });
    expect(earned(score(goodEvidence, icons), "favicon")).toBeCloseTo(0.25);
  });

  it("splits a favicon category between its findings", () => {
    const icons = favicon("pass").concat({ id: "ico", category: "classic", severity: "fail", messageKey: "x" });
    expect(earned(score(goodEvidence, icons), "favicon")).toBeCloseTo(0.9);
  });
});
