import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getMetadataBase, getSiteUrl, resetSiteUrlWarningForTests } from "./site-url";

const ORIGINAL_ENV = { ...process.env };

beforeEach(() => {
  resetSiteUrlWarningForTests();
});

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  vi.restoreAllMocks();
});

describe("getSiteUrl", () => {
  it("returns undefined when SITE_URL is unset", () => {
    delete process.env.SITE_URL;
    expect(getSiteUrl()).toBeUndefined();
  });

  it("normalizes a trailing slash off a valid https origin", () => {
    process.env.SITE_URL = "https://favforge.example.com/";
    expect(getSiteUrl()).toBe("https://favforge.example.com");
  });

  it("accepts an origin without a trailing slash unchanged", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    expect(getSiteUrl()).toBe("https://favforge.example.com");
  });

  it("rejects http:// (non-https)", () => {
    process.env.SITE_URL = "http://favforge.example.com";
    expect(getSiteUrl()).toBeUndefined();
  });

  it("rejects a value with a path beyond the origin", () => {
    process.env.SITE_URL = "https://favforge.example.com/generator";
    expect(getSiteUrl()).toBeUndefined();
  });

  it("rejects a value with credentials, query, or hash", () => {
    process.env.SITE_URL = "https://user:pass@favforge.example.com";
    expect(getSiteUrl()).toBeUndefined();
  });

  it("rejects malformed input", () => {
    process.env.SITE_URL = "not-a-url";
    expect(getSiteUrl()).toBeUndefined();
  });

  it("rejects whitespace-only input", () => {
    process.env.SITE_URL = "   ";
    expect(getSiteUrl()).toBeUndefined();
  });

  it("logs an explicit error exactly once when unset on a production Vercel deployment", () => {
    delete process.env.SITE_URL;
    process.env.VERCEL_ENV = "production";
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    getSiteUrl();
    getSiteUrl();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]?.[0]).toContain("SITE_URL");
  });

  it("does not log when unset outside of a production Vercel deployment", () => {
    delete process.env.SITE_URL;
    delete process.env.VERCEL_ENV;
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    getSiteUrl();

    expect(spy).not.toHaveBeenCalled();
  });

  it("does not log when a valid SITE_URL is configured in production", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    process.env.VERCEL_ENV = "production";
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    getSiteUrl();

    expect(spy).not.toHaveBeenCalled();
  });
});

describe("getMetadataBase", () => {
  it("returns undefined when SITE_URL is unset", () => {
    delete process.env.SITE_URL;
    expect(getMetadataBase()).toBeUndefined();
  });

  it("returns a URL instance for a valid SITE_URL", () => {
    process.env.SITE_URL = "https://favforge.example.com";
    const base = getMetadataBase();
    expect(base).toBeInstanceOf(URL);
    expect(base?.origin).toBe("https://favforge.example.com");
  });
});
