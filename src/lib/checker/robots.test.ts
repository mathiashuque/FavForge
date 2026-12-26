import { describe, expect, it } from "vitest";
import { hasNoindex, isAllowedForGooglebot, parseRobotsTxt } from "./robots";

const allowed = (txt: string, path: string) => isAllowedForGooglebot(parseRobotsTxt(Buffer.from(txt)), path);

describe("robots.txt rules", () => {
  it.each([
    ["blocks everything", "User-agent: *\nDisallow: /", "/a", false],
    ["treats an empty disallow as allowed", "User-agent: *\nDisallow:", "/a", true],
    ["prefers the Googlebot group", "User-agent: *\nDisallow: /\n\nUser-agent: Googlebot\nDisallow: /x", "/a", true],
    ["applies a shared group", "User-agent: a\nUser-agent: googlebot\nDisallow: /p", "/p/1", false],
    ["prefers the longest match", "User-agent: *\nDisallow: /p\nAllow: /p/ok", "/p/ok", true],
    ["prefers allow on a tie", "User-agent: *\nDisallow: /p\nAllow: /p", "/p", true],
    ["supports wildcards and end anchors", "User-agent: *\nDisallow: /*.pdf$", "/a.pdf", false],
    ["respects the end anchor", "User-agent: *\nDisallow: /*.pdf$", "/a.pdf?x=1", true],
    ["backtracks to a later anchored match", "User-agent: *\nDisallow: /*.pdf$", "/a.pdf.pdf", false],
    ["does not reuse characters for an anchored ending", "User-agent: *\nDisallow: /ab*b$", "/ab", true],
    ["matches an anchored pattern without wildcards", "User-agent: *\nDisallow: /a$", "/a", false],
    ["matches several wildcards in order", "User-agent: *\nDisallow: /*/x/*.php", "/a/x/b.php5", false],
    ["ignores comments and a BOM", "\uFEFFUser-agent: * # all\nDisallow: /p # private", "/p", false],
    ["ignores an HTML fallback page", "<!doctype html><html></html>", "/a", true],
  ])("%s", (_name, txt, path, expected) => {
    expect(allowed(txt, path)).toBe(expected);
  });

  it("matches hostile wildcard patterns quickly", () => {
    const started = Date.now();
    expect(allowed(`User-agent: *\nDisallow: /${"*a".repeat(900)}b$`, `/${"a".repeat(2_000)}`)).toBe(true);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("stays fast on a full-size file of near-matching rules", () => {
    const robots = parseRobotsTxt(Buffer.from(`User-agent: *\n${`Disallow: /*${"a".repeat(900)}b\n`.repeat(560)}`));
    const started = Date.now();
    expect(isAllowedForGooglebot(robots, `/${"a".repeat(2_000)}`)).toBe(true);
    expect(Date.now() - started).toBeLessThan(500);
  });

  it("ignores an overlong rule instead of widening it", () => {
    expect(allowed(`User-agent: *\nDisallow: /${"a".repeat(3_000)}`, `/${"a".repeat(2_500)}`)).toBe(true);
  });

  it("collects sitemap URLs from anywhere in the file", () => {
    expect(parseRobotsTxt(Buffer.from("Sitemap: https://example.com/a.xml\nUser-agent: *\nDisallow:\nsitemap: /b.xml")).sitemaps)
      .toEqual(["https://example.com/a.xml", "/b.xml"]);
  });
});

describe("hasNoindex", () => {
  it.each([
    ["noindex, nofollow", true],
    ["NONE", true],
    ["googlebot: noindex", true],
    ["otherbot: noindex, nofollow", false],
    ["otherbot: noindex, googlebot: noindex", true],
    ["max-snippet: 20, noindex", true],
    ["index, follow", false],
  ])("%s", (value, expected) => {
    expect(hasNoindex(value)).toBe(expected);
  });
});
