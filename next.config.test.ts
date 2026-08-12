import { describe, expect, it } from "vitest";
import nextConfig, { SECURITY_HEADERS } from "./next.config";

describe("security headers", () => {
  it("applies the hardened baseline to every route", async () => {
    const headers = await nextConfig.headers?.();
    expect(headers).toEqual([{ source: "/:path*", headers: [...SECURITY_HEADERS] }]);
    expect(Object.fromEntries(SECURITY_HEADERS.map(({ key, value }) => [key, value]))).toMatchObject({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    });
    expect(SECURITY_HEADERS.find(({ key }) => key === "Content-Security-Policy")?.value).toContain("img-src 'self' blob: data:");
    expect(SECURITY_HEADERS.find(({ key }) => key === "Content-Security-Policy")?.value).toContain("connect-src 'self' https://*.blob.vercel-storage.com");
  });
});
