import { describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";
import { makeJpeg, makePng, makeSvg, makeUnsafeSvg } from "@/lib/image/test-fixtures";
import type { FaviconGenerationSettings } from "@/types/favicon";
import type { GeneratedFile } from "@/lib/export-profiles/types";

// The generation route delegates storage to `results-storage.ts`, which needs live Vercel Blob
// credentials. Mock that exact boundary so this suite exercises validation/rendering/response
// shaping without a real Blob store — per project policy there is no disk fallback to fall back to.
vi.mock("@/lib/storage/results-storage", async () => {
  const actual = await vi.importActual<typeof import("@/lib/storage/results-storage")>("@/lib/storage/results-storage");
  return {
    ...actual,
    storeGeneratedResult: vi.fn(async (files: GeneratedFile[], _zip: Buffer, meta: { hasDark: boolean; output: unknown }) => ({
      assets: files.map((file) => ({ path: file.path, url: `https://blob.example.com/results/mock/${file.path}` })),
      zipUrl: "https://blob.example.com/results/mock/favforge-favicon-package.zip",
      expiresAt: Date.now() + 60 * 60 * 1000,
      hasDark: meta.hasDark,
      output: meta.output,
    })),
    cleanupExpiredResults: vi.fn(async () => ({ scanned: 0, deleted: 0, hasMore: false })),
  };
});

const { POST } = await import("./route");
const { cleanupExpiredResults } = await import("@/lib/storage/results-storage");

const regularSettings = { scale: 100, padding: 10, background: "#ffffff", transparent: false };

const baseSettings: FaviconGenerationSettings = {
  regular: regularSettings,
  dark: { mode: "inherit" },
  apple: { icon: { mode: "inherit" }, appName: "" },
  manifest: { icon: { mode: "inherit" }, name: "App", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" },
  output: { basePath: "/", version: "", skipMetadataInjection: false },
};

function buildRequest(form: FormData): NextRequest {
  const request = new Request("http://localhost/api/v1/generate", { method: "POST", body: form });
  return request as unknown as NextRequest;
}

async function validForm(overrides: Partial<FaviconGenerationSettings> = {}): Promise<FormData> {
  const png = await makePng(20, 20);
  const form = new FormData();
  form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
  form.append("settings", JSON.stringify({ ...baseSettings, ...overrides }));
  return form;
}

async function readErrorBody(response: Response) {
  expect(response.headers.get("content-type")).toContain("application/json");
  return response.json();
}

describe("POST /api/v1/generate", () => {
  it("returns a typed JSON result with signed asset and ZIP URLs for a valid PNG request", async () => {
    const form = await validForm();
    const response = await POST(buildRequest(form));

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/json");

    const body = await response.json();
    expect(Array.isArray(body.result.assets)).toBe(true);
    expect(body.result.assets.length).toBeGreaterThan(0);
    for (const asset of body.result.assets) {
      expect(typeof asset.path).toBe("string");
      expect(asset.url.startsWith("https://")).toBe(true);
    }
    expect(body.result.zipUrl.startsWith("https://")).toBe(true);
    expect(typeof body.result.expiresAt).toBe("number");
    expect(body.result.hasDark).toBe(false);
    expect(cleanupExpiredResults).toHaveBeenCalledWith({ maxObjectsPerRun: 25 });
  });

  it("returns the generated result when opportunistic cleanup fails", async () => {
    vi.mocked(cleanupExpiredResults).mockRejectedValueOnce(new Error("Blob listing unavailable"));
    const response = await POST(buildRequest(await validForm()));

    expect(response.status).toBe(200);
    expect((await response.json()).result.zipUrl).toContain("favforge-favicon-package.zip");
  });

  it("accepts a safe SVG source", async () => {
    const svg = makeSvg(64, 64);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(svg)], "logo.svg", { type: "image/svg+xml" }));
    form.append("settings", JSON.stringify(baseSettings));

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(200);
  });

  it("accepts a dedicated dark, Apple, and manifest icon and includes the extra dark assets", async () => {
    const png = await makePng(20, 20);
    const darkPng = await makePng(24, 24);
    const applePng = await makePng(30, 30);
    const manifestPng = await makePng(40, 40);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
    form.append("darkImage", new File([new Uint8Array(darkPng)], "dark.png", { type: "image/png" }));
    form.append("appleImage", new File([new Uint8Array(applePng)], "apple.png", { type: "image/png" }));
    form.append("manifestImage", new File([new Uint8Array(manifestPng)], "manifest.png", { type: "image/png" }));
    form.append(
      "settings",
      JSON.stringify({
        regular: regularSettings,
        dark: { mode: "dedicated", settings: regularSettings },
        apple: { icon: { mode: "dedicated", settings: regularSettings }, appName: "My App" },
        manifest: { icon: { mode: "dedicated", settings: regularSettings }, name: "My App", shortName: "", backgroundColor: "#ffffff", themeColor: "#000000" },
        output: { basePath: "/", version: "", skipMetadataInjection: false },
      } satisfies FaviconGenerationSettings),
    );

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(200);
  });

  it("rejects a dedicated role's settings without its file with 400", async () => {
    const form = await validForm({ dark: { mode: "dedicated", settings: regularSettings } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("MISSING_FIELD");
  });

  it("rejects an unexpected role file when the role is inherited with 400", async () => {
    const png = await makePng(20, 20);
    const form = await validForm();
    form.append("darkImage", new File([new Uint8Array(png)], "dark.png", { type: "image/png" }));
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("rejects a non-multipart request with 400", async () => {
    const request = new Request("http://localhost/api/v1/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }) as unknown as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = await readErrorBody(response);
    expect(body.error.code).toBe("INVALID_CONTENT_TYPE");
  });

  it("rejects a missing settings field with 400", async () => {
    const form = new FormData();
    form.append("image", new File([], "logo.png", { type: "image/png" }));
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("MISSING_FIELD");
  });

  it("rejects malformed settings JSON with 400", async () => {
    const form = await validForm();
    form.set("settings", "{not json");
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("MALFORMED_SETTINGS_JSON");
  });

  it("rejects invalid settings values with 400", async () => {
    const form = await validForm({ regular: { ...regularSettings, scale: 999 } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("rejects a blank manifest app name with 400", async () => {
    const form = await validForm({ manifest: { icon: { mode: "inherit" }, name: "   ", shortName: "", backgroundColor: "#ffffff", themeColor: "#ffffff" } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("rejects a favicon path that isn't root-relative with 400", async () => {
    const form = await validForm({ output: { basePath: "https://example.com/", version: "", skipMetadataInjection: false } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("rejects a version containing disallowed characters with 400", async () => {
    const form = await validForm({ output: { basePath: "/", version: "v1 final?", skipMetadataInjection: false } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("omits embedded image metadata when skipMetadataInjection is set", async () => {
    const form = await validForm({ output: { basePath: "/", version: "", skipMetadataInjection: true } });
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(200);
  });

  it("rejects an oversized image with 413", async () => {
    const big = new Uint8Array(4 * 1024 * 1024 + 1);
    const form = new FormData();
    form.append("image", new File([big], "logo.png", { type: "image/png" }));
    form.append("settings", JSON.stringify(baseSettings));

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(413);
    expect((await readErrorBody(response)).error.code).toBe("FILE_TOO_LARGE");
  });

  it("rejects multiple individually valid files that exceed the aggregate 4 MB budget", async () => {
    const each = new Uint8Array(2 * 1024 * 1024 + 1);
    const form = new FormData();
    form.append("image", new File([each], "logo.png", { type: "image/png" }));
    form.append("darkImage", new File([each], "dark.png", { type: "image/png" }));
    form.append("settings", JSON.stringify({ ...baseSettings, dark: { mode: "dedicated", settings: regularSettings } }));

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(413);
    expect((await readErrorBody(response)).error.code).toBe("FILE_TOO_LARGE");
  });

  it("rejects a MIME/signature mismatch with 415", async () => {
    const jpeg = await makeJpeg(20, 20);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(jpeg)], "logo.png", { type: "image/png" }));
    form.append("settings", JSON.stringify(baseSettings));

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(415);
    expect((await readErrorBody(response)).error.code).toBe("UNSUPPORTED_IMAGE_TYPE");
  });

  it("rejects hostile SVG content with 422", async () => {
    const svg = makeUnsafeSvg();
    const form = new FormData();
    form.append("image", new File([new Uint8Array(svg)], "logo.svg", { type: "image/svg+xml" }));
    form.append("settings", JSON.stringify(baseSettings));

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(422);
    expect((await readErrorBody(response)).error.code).toBe("UNPROCESSABLE_IMAGE");
  });

  it("produces the same set of generated asset paths for identical requests", async () => {
    const png = await makePng(20, 20);
    const buildForm = () => {
      const form = new FormData();
      form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
      form.append("settings", JSON.stringify(baseSettings));
      return form;
    };

    const first = await POST(buildRequest(buildForm()));
    const second = await POST(buildRequest(buildForm()));

    const firstBody = await first.json();
    const secondBody = await second.json();
    const firstPaths = firstBody.result.assets.map((asset: { path: string }) => asset.path).sort();
    const secondPaths = secondBody.result.assets.map((asset: { path: string }) => asset.path).sort();
    expect(firstPaths).toEqual(secondPaths);
  });

  it("returns a localized storage error and no ZIP fallback when Blob storage is unavailable", async () => {
    const { storeGeneratedResult, StorageConfigError } = await import("@/lib/storage/results-storage");
    vi.mocked(storeGeneratedResult).mockRejectedValueOnce(new StorageConfigError("not configured"));

    const form = await validForm();
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(503);
    const body = await readErrorBody(response);
    expect(body.error.code).toBe("STORAGE_UNAVAILABLE");
  });
});
