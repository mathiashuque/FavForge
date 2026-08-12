import { afterEach, describe, expect, it } from "vitest";
import robots from "./robots";

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe("robots", () => {
  it("allows the public site and disallows /api/", () => {
    delete process.env.SITE_URL;
    const result = robots();
    expect(result.rules).toEqual({ userAgent: "*", allow: "/", disallow: "/api/" });
  });

  it("omits the sitemap entry when SITE_URL is not configured", () => {
    delete process.env.SITE_URL;
    expect(robots().sitemap).toBeUndefined();
  });

  it("includes an absolute sitemap URL when SITE_URL is configured", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    expect(robots().sitemap).toBe("https://favforge.example.com/sitemap.xml");
  });

  it("omits the sitemap entry when SITE_URL is invalid", () => {
    process.env.SITE_URL = "not-a-url";
    expect(robots().sitemap).toBeUndefined();
  });
});
