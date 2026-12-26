import { afterEach, describe, expect, it, vi } from "vitest";
import { checkSite } from "./check-client";

const validReport = {
  version: 2,
  requestedUrl: "https://example.com",
  finalUrl: "https://example.com/",
  origin: "https://example.com",
  title: "Example",
  score: {
    value: 7.4,
    band: "good",
    blocked: false,
    contentNotScored: true,
    sections: [
      { id: "indexing", earned: 3, max: 3 },
      { id: "metadata", earned: 1, max: 2 },
      { id: "content", earned: null, max: 2 },
      { id: "social", earned: 0.5, max: 1 },
      { id: "technical", earned: 0.8, max: 1 },
      { id: "favicon", earned: 0.7, max: 1 },
    ],
    topFixes: ["svg-ok"],
  },
  findings: [{ id: "svg-ok", category: "classic", severity: "pass", messageKey: "svgOk" }],
  summary: { passCount: 1, warningCount: 0, failCount: 0, infoCount: 0 },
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

  it.each([
    ["an old report version", { version: 1 }],
    ["a score above 10", { score: { ...validReport.score, value: 11 } }],
    ["an unknown band", { score: { ...validReport.score, band: "great" } }],
    ["an unknown section", { score: { ...validReport.score, sections: [{ id: "speed", earned: 1, max: 1 }, ...validReport.score.sections.slice(1)] } }],
    ["a missing section", { score: { ...validReport.score, sections: validReport.score.sections.slice(1) } }],
    ["a section above its maximum", { score: { ...validReport.score, sections: [{ id: "indexing", earned: 4, max: 3 }, ...validReport.score.sections.slice(1)] } }],
    ["a fix for an unknown finding", { score: { ...validReport.score, topFixes: ["nope"] } }],
    ["no score", { score: undefined }],
  ])("rejects %s", async (_name, change) => {
    mockFetch({ json: async () => ({ ...validReport, ...change }) });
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
