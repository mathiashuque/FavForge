import { afterEach, describe, expect, it, vi } from "vitest";
import { generateFavicons } from "./generate-client";
import type { FaviconGenerationSettings } from "@/types/favicon";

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

function jsonResponse(status: number, body: unknown, contentType = "application/json") {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": contentType } });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generateFavicons", () => {
  it("sends the exact multipart request without a manual content-type header", async () => {
    const files = makeImage();
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([1, 2, 3]), { status: 200, headers: { "content-type": "application/zip" } }));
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
    expect(body.get("profile")).toBe("nextjs");
  });

  it("includes dedicated role files only when provided", async () => {
    const darkImage = new File(["dark"], "dark.png", { type: "image/png" });
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([1]), { status: 200, headers: { "content-type": "application/zip" } }));
    vi.stubGlobal("fetch", fetchMock);

    await generateFavicons({ ...makeImage(), darkImage }, settings);

    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("darkImage")).toBe(darkImage);
  });

  it("forwards the abort signal", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([1]), { status: 200, headers: { "content-type": "application/zip" } }));
    vi.stubGlobal("fetch", fetchMock);

    await generateFavicons(makeImage(), settings, controller.signal);

    expect(fetchMock.mock.calls[0][1].signal).toBe(controller.signal);
  });

  it("resolves a non-empty ZIP response as success", async () => {
    const bytes = new Uint8Array([1, 2, 3, 4]);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(bytes, { status: 200, headers: { "content-type": "application/zip" } })));

    const result = await generateFavicons(makeImage(), settings);

    expect(result.status).toBe("success");
    if (result.status === "success") {
      expect(result.blob.size).toBe(4);
    }
  });

  it("treats a 200 response with the wrong content type as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Uint8Array([1, 2]), { status: 200, headers: { "content-type": "text/plain" } })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-success-response" });
  });

  it("treats a 200 response with an empty body as invalid", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(new Uint8Array([]), { status: 200, headers: { "content-type": "application/zip" } })));

    const result = await generateFavicons(makeImage(), settings);
    expect(result).toEqual({ status: "invalid-success-response" });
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
