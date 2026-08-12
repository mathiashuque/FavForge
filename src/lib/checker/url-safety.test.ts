import { describe, expect, it } from "vitest";
import { isDisallowedAddress, parseCheckerTargetUrl, resolveAndValidateRedirectTarget } from "./url-safety";

describe("parseCheckerTargetUrl", () => {
  it("accepts a plain https URL", () => {
    const result = parseCheckerTargetUrl("https://example.com/path");
    expect(result.ok).toBe(true);
  });

  it("accepts http", () => {
    const result = parseCheckerTargetUrl("http://example.com");
    expect(result.ok).toBe(true);
  });

  it("rejects blank input", () => {
    expect(parseCheckerTargetUrl("   ")).toEqual({ ok: false, reason: "invalid-url" });
  });

  it("rejects malformed URLs", () => {
    expect(parseCheckerTargetUrl("not a url")).toEqual({ ok: false, reason: "invalid-url" });
  });

  it("rejects non-http(s) schemes", () => {
    expect(parseCheckerTargetUrl("ftp://example.com")).toEqual({ ok: false, reason: "unsupported-scheme" });
    expect(parseCheckerTargetUrl("file:///etc/passwd")).toEqual({ ok: false, reason: "unsupported-scheme" });
    expect(parseCheckerTargetUrl("javascript:alert(1)")).toEqual({ ok: false, reason: "unsupported-scheme" });
  });

  it("rejects URLs with embedded credentials", () => {
    expect(parseCheckerTargetUrl("https://user:pass@example.com")).toEqual({ ok: false, reason: "has-credentials" });
  });

  it("rejects non-web ports", () => {
    expect(parseCheckerTargetUrl("https://example.com:8443")).toEqual({ ok: false, reason: "unsupported-port" });
    expect(parseCheckerTargetUrl("http://example.com:22")).toEqual({ ok: false, reason: "unsupported-port" });
  });

  it("strips fragments rather than rejecting them", () => {
    const result = parseCheckerTargetUrl("https://example.com/page#section");
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.url.hash).toBe("");
  });
});

describe("resolveAndValidateRedirectTarget", () => {
  const current = new URL("https://example.com/a/b");

  it("resolves a relative redirect", () => {
    const result = resolveAndValidateRedirectTarget("/c", current);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.url.toString()).toBe("https://example.com/c");
  });

  it("rejects a redirect to a disallowed scheme", () => {
    expect(resolveAndValidateRedirectTarget("file:///etc/passwd", current)).toEqual({ ok: false, reason: "unsupported-scheme" });
  });

  it("rejects a redirect carrying credentials", () => {
    expect(resolveAndValidateRedirectTarget("https://user:pass@evil.example", current)).toEqual({ ok: false, reason: "has-credentials" });
  });
});

describe("isDisallowedAddress — IPv4", () => {
  it.each(["127.0.0.1", "10.0.0.1", "172.16.0.5", "192.168.1.1", "169.254.1.1", "100.64.0.1", "0.0.0.0", "255.255.255.255", "224.0.0.1", "198.18.0.1", "192.0.2.1", "203.0.113.1"])(
    "rejects %s",
    (address) => {
      expect(isDisallowedAddress(address)).toBe(true);
    },
  );

  it.each(["8.8.8.8", "1.1.1.1", "93.184.216.34"])("allows %s", (address) => {
    expect(isDisallowedAddress(address)).toBe(false);
  });
});

describe("isDisallowedAddress — IPv6", () => {
  it.each(["::1", "::", "fc00::1", "fe80::1", "ff02::1", "::ffff:127.0.0.1", "::ffff:10.0.0.1", "2001:db8::1"])("rejects %s", (address) => {
    expect(isDisallowedAddress(address)).toBe(true);
  });

  it("allows a public IPv6 address", () => {
    expect(isDisallowedAddress("2606:4700:4700::1111")).toBe(false);
  });

  it("allows a public IPv4-mapped IPv6 address to fall through IPv4 classification", () => {
    expect(isDisallowedAddress("::ffff:8.8.8.8")).toBe(false);
  });
});

describe("isDisallowedAddress — non-IP", () => {
  it("treats an unparsable value as disallowed", () => {
    expect(isDisallowedAddress("not-an-ip")).toBe(true);
    expect(isDisallowedAddress("example.com")).toBe(true);
  });
});
