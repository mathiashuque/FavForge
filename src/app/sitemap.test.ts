import { afterEach, describe, expect, it } from "vitest";
import sitemap from "./sitemap";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe("sitemap", () => {
  it("returns no entries when SITE_URL is not configured", () => {
    delete process.env.SITE_URL;
    expect(sitemap()).toEqual([]);
  });

  it("returns exactly the six stable canonical English/Spanish landing, generator, and checker URLs", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    const urls = sitemap().map((entry) => entry.url);

    expect(urls).toEqual([
      "https://favforge.example.com/",
      "https://favforge.example.com/generator",
      "https://favforge.example.com/checker",
      "https://favforge.example.com/es",
      "https://favforge.example.com/es/generator",
      "https://favforge.example.com/es/checker",
    ]);
  });

  it("never includes ready-workspace, API, Blob, or legacy /en-prefixed URLs", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    const urls = sitemap().map((entry) => entry.url);

    for (const url of urls) {
      expect(url).not.toMatch(/\/your-favicon-is-ready|\/tu-favicon-esta-listo|\/api\/|\/en(\/|$)|result=|vercel-storage\.com/);
    }
  });

  it("does not fabricate a lastModified date", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    for (const entry of sitemap()) {
      expect(entry.lastModified).toBeUndefined();
    }
  });
});
