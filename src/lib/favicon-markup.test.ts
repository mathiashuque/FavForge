import { describe, expect, it } from "vitest";
import { buildFaviconMarkup } from "./favicon-markup";

describe("buildFaviconMarkup", () => {
  it("builds root-path markup without optional assets", () => {
    const markup = buildFaviconMarkup({ basePath: "/", version: "", skipMetadataInjection: false }, false, false);
    expect(markup).toContain('href="/favicon.ico"');
    expect(markup).not.toContain("favicon.svg");
    expect(markup).not.toContain("favicon-dark");
  });

  it("honors non-root paths, versions, SVG, and dark assets", () => {
    const markup = buildFaviconMarkup({ basePath: "/brand", version: "v2", skipMetadataInjection: false }, true, true);
    expect(markup).toContain('href="/brand/favicon.svg?v=v2"');
    expect(markup).toContain('href="/brand/favicon-dark.png?v=v2"');
    expect(markup).toContain('href="/brand/site.webmanifest?v=v2"');
  });
});
