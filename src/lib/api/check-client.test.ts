import { afterEach, describe, expect, it, vi } from "vitest";
import { checkSite } from "./check-client";

const validReport = {
  version: 1,
  requestedUrl: "https://example.com",
  finalUrl: "https://example.com/",
  origin: "https://example.com",
  title: "Example",
  findings: [{ id: "svg-ok", category: "classic", severity: "pass", messageKey: "svgOk" }],
  summary: { status: "perfect", passCount: 1, warningCount: 0, failCount: 0, infoCount: 0 },
  previews: { browser: null, search: null, ios: null, android: null },
};

function mockFetch(response: Partial<Response> & { json?: () => Promise<unknown> }) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: response.ok ?? true,
      status: response.status ?? 200,
      headers: response.headers ?? new Headers({ "content-type": "application/json" }),
      json: response.json ?? (async () => ({})),
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("checkSite", () => {
  it("returns success for a valid report", async () => {
    mockFetch({ json: async () => validReport });
    const result = await checkSite("https://example.com");
    expect(result.status).toBe("success");
  });

  it("rejects a malformed success body", async () => {
    mockFetch({ json: async () => ({ not: "a report" }) });
    const result = await checkSite("https://example.com");
    expect(result).toEqual({ status: "invalid-success-response" });
  });

  it("rejects unknown enums and third-party preview URLs", async () => {
    mockFetch({ json: async () => ({ ...validReport, findings: [{ ...validReport.findings[0], severity: "maybe" }] }) });
    expect(await checkSite("https://example.com")).toEqual({ status: "invalid-success-response" });

    mockFetch({ json: async () => ({ ...validReport, previews: { ...validReport.previews, browser: { url: "https://example.com/favicon.png", kind: "raster" } } }) });
    expect(await checkSite("https://example.com")).toEqual({ status: "invalid-success-response" });
  });

  it("rejects a success response with the wrong content-type", async () => {
    mockFetch({ headers: new Headers({ "content-type": "text/html" }), json: async () => validReport });
    const result = await checkSite("https://example.com");
    expect(result).toEqual({ status: "invalid-success-response" });
  });

  it("maps a known API error code", async () => {
    mockFetch({
      ok: false,
      status: 400,
      json: async () => ({ error: { code: "INVALID_URL", message: "bad", details: [] } }),
    });
    const result = await checkSite("not a url");
    expect(result).toEqual({ status: "api-error", code: "INVALID_URL", httpStatus: 400 });
  });

  it("treats an unrecognized error code as invalid-error-response", async () => {
    mockFetch({
      ok: false,
      status: 400,
      json: async () => ({ error: { code: "SOMETHING_NEW", message: "bad", details: [] } }),
    });
    const result = await checkSite("https://example.com");
    expect(result).toEqual({ status: "invalid-error-response", httpStatus: 400 });
  });

  it("returns network-error when fetch throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("boom")),
    );
    const result = await checkSite("https://example.com");
    expect(result).toEqual({ status: "network-error" });
  });
});
