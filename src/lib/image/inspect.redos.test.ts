import { describe, expect, it } from "vitest";
import { detectSignatureFormat, inspectSourceImage, isSafeSvgSource } from "./inspect";
import { inspectRemoteImage } from "@/lib/checker/image";
import { parseHtml } from "@/lib/checker/parse-html";

/** Hostile input that backtracks badly must finish fast: these patterns run on unauthenticated uploads and remote pages. */
const BUDGET_MS = 500;

async function elapsed(run: () => unknown): Promise<number> {
  const start = performance.now();
  await run();
  return performance.now() - start;
}

const manyComments = Buffer.from("<!---->".repeat(30));

describe("hostile SVG and HTML stay fast", () => {
  it("sniffs an upload of repeated comments", async () => {
    expect(await elapsed(() => detectSignatureFormat(manyComments))).toBeLessThan(BUDGET_MS);
  }, 60_000);

  it("sniffs a remote icon of repeated comments", async () => {
    expect(await elapsed(() => inspectRemoteImage(manyComments))).toBeLessThan(BUDGET_MS);
  }, 60_000);

  it("scans url( followed by a long run of spaces", async () => {
    expect(await elapsed(() => isSafeSvgSource(`url(${" ".repeat(100_000)}x`))).toBeLessThan(BUDGET_MS);
  }, 60_000);

  it("looks for the root tag among unclosed <svg starts", async () => {
    const hostile = Buffer.from("<svg ".repeat(40_000));
    expect(await elapsed(() => inspectSourceImage(hostile, "image/svg+xml").catch(() => null))).toBeLessThan(BUDGET_MS);
  }, 60_000);

  it("strips the doctype from a page of unclosed doctype starts", async () => {
    const hostile = Buffer.from("<!doctype ".repeat(20_000));
    expect(await elapsed(() => parseHtml(hostile))).toBeLessThan(BUDGET_MS);
  }, 60_000);

  it("still recognises an SVG that opens with comments, and still rejects remote url()", () => {
    expect(detectSignatureFormat(Buffer.from('<?xml version="1.0"?>\n<!-- a -->\n<!-- b - c -->\n<svg viewBox="0 0 1 1"/>'))).toBe("svg");
    expect(isSafeSvgSource("fill: url( ' https://evil.example/x')")).toBe(false);
    expect(isSafeSvgSource("fill: url(#gradient)")).toBe(true);
  });
});
