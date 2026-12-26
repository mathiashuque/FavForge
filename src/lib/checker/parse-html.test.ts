import { describe, expect, it } from "vitest";
import { discoverFromHtml } from "./html";
import { MAX_HTML_TAGS } from "./limits";
import { extractPageFacts } from "./page-facts";
import { parseHtml } from "./parse-html";

const url = new URL("https://example.com/");
const half = MAX_HTML_TAGS / 2;

describe("parseHtml", () => {
  it("parses an ordinary page completely", () => {
    const { root, truncated } = parseHtml(Buffer.from("<!DOCTYPE html><html><head><title>A</title></head></html>"));
    expect(truncated).toBe(false);
    expect(root.querySelector("title")?.text).toBe("A");
  });

  it("stops at the tag limit and says so", () => {
    const html = Buffer.from(`${"<p>a</p>".repeat(MAX_HTML_TAGS)}<h1>late</h1>`);
    expect(parseHtml(html).root.querySelector("h1")).toBeNull();
    expect(extractPageFacts(html, url).truncated).toBe(true);
  });

  it.each<[string, string]>([
    ["unclosed nesting", "<div>".repeat(200_000)],
    ["nesting followed by headings", "<div>".repeat(half) + "<h1>a</h1>".repeat(half)],
    ["nested headings and links", "<h1><a href=/x>".repeat(half)],
    ["nested titles inside svg", `<svg>${"<title>".repeat(MAX_HTML_TAGS)}`],
    ["a tag that never ends", `<a${" ".repeat(100_000)}`],
    ["unfinished attribute quotes", `<a ${'x="'.repeat(30_000)}`],
  ])("handles %s quickly", (_name, html) => {
    const body = Buffer.from(html);
    const started = Date.now();
    discoverFromHtml(body);
    extractPageFacts(body, url);
    expect(Date.now() - started).toBeLessThan(4_000);
  });
});
