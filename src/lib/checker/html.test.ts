import { describe, expect, it } from "vitest";
import { discoverFromHtml, resolveAssetUrl } from "./html";

describe("discoverFromHtml", () => {
  it("extracts icon, apple-touch-icon, and manifest links plus the title", () => {
    const html = `<!doctype html><html><head>
      <title>Example Site</title>
      <link rel="icon" href="/favicon.svg" type="image/svg+xml">
      <link rel="icon" href="/favicon-96.png" sizes="96x96">
      <link rel="shortcut icon" href="/favicon.ico">
      <link rel="apple-touch-icon" href="/apple-touch-icon.png">
      <link rel="manifest" href="/manifest.webmanifest">
      <link rel="stylesheet" href="/style.css">
    </head><body></body></html>`;

    const result = discoverFromHtml(Buffer.from(html));
    expect(result.title).toBe("Example Site");
    expect(result.links).toHaveLength(5);
    expect(result.baseHref).toBeNull();
    expect(result.links.some((l) => l.rel === "manifest" && l.href === "/manifest.webmanifest")).toBe(true);
    expect(result.links.some((l) => l.rel === "apple-touch-icon")).toBe(true);
    // Never picks up unrelated tags like stylesheets.
    expect(result.links.some((l) => l.href.endsWith(".css"))).toBe(false);
  });

  it("tokenizes rel values and captures the first base href", () => {
    const result = discoverFromHtml(Buffer.from('<base href="/assets/"><link rel="alternate ICON shortcut" href="favicon.ico">'));
    expect(result.baseHref).toBe("/assets/");
    expect(result.links).toEqual([{ rel: "icon", href: "favicon.ico", sizes: undefined, type: undefined }]);
  });

  it("does not throw on malformed HTML", () => {
    const result = discoverFromHtml(Buffer.from("<html><head><link rel=icon href=/a.ico"));
    expect(Array.isArray(result.links)).toBe(true);
  });

  it("returns no links or title for an empty document", () => {
    const result = discoverFromHtml(Buffer.from(""));
    expect(result.links).toEqual([]);
    expect(result.title).toBeNull();
    expect(result.baseHref).toBeNull();
  });
});

describe("resolveAssetUrl", () => {
  const documentUrl = new URL("https://example.com/some/page");

  it("resolves a relative href", () => {
    const resolved = resolveAssetUrl("/favicon.svg", documentUrl);
    expect(resolved?.toString()).toBe("https://example.com/favicon.svg");
  });

  it("rejects a non-http(s) href", () => {
    expect(resolveAssetUrl("javascript:alert(1)", documentUrl)).toBeNull();
    expect(resolveAssetUrl("data:image/png;base64,AAAA", documentUrl)).toBeNull();
  });
});
