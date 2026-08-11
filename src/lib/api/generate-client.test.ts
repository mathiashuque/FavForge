import { afterEach, describe, expect, it, vi } from "vitest";
import { generateFavicons } from "./generate-client";
import type { FaviconGenerationSettings, StoredGenerationResult } from "@/types/favicon";

const settings: FaviconGenerationSettings = {
  regular: { scale: 100, padding: 10, background: "#ffffff", transparent: false },
  dark: { mode: "inherit" },
  apple: { icon: { mode: "inherit" }, appName: "" },
  manifest: { icon: { mode: "inherit" }, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" },
  output: { basePath: "/", version: "", skipMetadataInjection: false },
};

function makeImage() {
  return { image: new File(["source"], "logo.png", { type: "image/png" }) };
}

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

function validResult(overrides: Partial<StoredGenerationResult> = {}): StoredGenerationResult {
  return {
    assets: [{ path: "favicon.ico", url: "https://blob.example.com/results/abc/favicon.ico" }],
    zipUrl: "https://blob.example.com/results/abc/favforge-favicon-package.zip",
    expiresAt: Date.now() + 60 * 60 * 1000,
    hasRegularSvg: false,
    hasDark: false,
    output: { basePath: "/", version: "", skipMetadataInjection: false },
    ...overrides,
  };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generateFavicons", () => {
  it("sends the exact multipart request without a manual content-type header", async () => {
    const files = makeImage();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { result: validResult() }));
    vi.stubGlobal("fetch", fetchMock);

    await generateFavicons(files, settings);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/v1/generate");
    expect(init.method).toBe("POST");
    expect(init.headers).toBeUndefined();

    const body = init.body as FormData;
    expect(body.get("image")).toBe(files.image);
    expect(body.get("darkImage")).toBeNull();
    expect(body.get("appleImage")).toBeNull();
    expect(body.get("manifestImage")).toBeNull();
    expect(body.get("settings")).toBe(JSON.stringify(settings));
    expect(body.get("profile")).toBeNull();
  });

  it("includes dedicated role files only when provided", async () => {
    const darkImage = new File(["dark"], "dark.png", { type: "image/png" });
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { result: validResult() }));
    vi.stubGlobal("fetch", fetchMock);

    await generateFavicons({ ...makeImage(), darkImage }, settings);

    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("darkImage")).toBe(darkImage);
  });

  it("forwards the abort signal", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { result: validResult() }));
    vi.stubGlobal("fetch", fetchMock);

    await generateFavicons(makeImage(), settings, controller.signal);

    expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal);
  });

  it("resolves a well-formed JSON result as success", async () => {
    const result = validResult();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { result })));

    const outcome = await generateFavicons(makeImage(), settings);

    expect(outcome.status).toBe("success");
    if (outcome.status === "success") {
      expect(outcome.result).toEqual(result);
    }
  });

  it("treats a 200 response with a missing result field as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, {})));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-success-response" });
  });

  it("treats a 200 response with a non-JSON body as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not json", { status: 200, headers: { "content-type": "application/json" } })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-success-response" });
  });

  it("rejects a result whose asset URL is not HTTPS", async () => {
    const result = validResult({ assets: [{ path: "favicon.ico", url: "http://blob.example.com/favicon.ico" }] });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { result })));

    const outcome = await generateFavicons(makeImage(), settings);
    expect(outcome).toEqual({ status: "invalid-success-response" });
  });

  it("rejects a result with an empty assets list", async () => {
    const result = validResult({ assets: [] });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { result })));

    const outcome = await generateFavicons(makeImage(), settings);
    expect(outcome).toEqual({ status: "invalid-success-response" });
  });

  it("rejects a result whose expiresAt is already in the past", async () => {
    const result = validResult({ expiresAt: Date.now() - 1000 });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(200, { result })));

    const outcome = await generateFavicons(makeImage(), settings);
    expect(outcome).toEqual({ status: "invalid-success-response" });
  });

  it("parses a known, structurally valid API error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(jsonResponse(413, { error: { code: "FILE_TOO_LARGE", message: "too big", details: [] } })),
    );

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "api-error", code: "FILE_TOO_LARGE", httpStatus: 413 });
  });

  it("treats malformed JSON error bodies as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("not json", { status: 500 })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-error-response", httpStatus: 500 });
  });

  it("treats a structurally invalid error body as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(400, { message: "oops" })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-error-response", httpStatus: 400 });
  });

  it("rejects an error body whose code is not a known API error code", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(400, { error: { code: "MADE_UP_CODE", message: "x", details: [] } })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-error-response", httpStatus: 400 });
  });

  it("treats a network/fetch rejection as a network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "network-error" });
  });

  it("treats an AbortError as an aborted result, not a failure", async () => {
    const abortError = new DOMException("The operation was aborted.", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abortError));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "aborted" });
  });
});
