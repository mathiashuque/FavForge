import { afterEach, describe, expect, it, vi } from "vitest";
import type { GeneratedFile } from "@/lib/export-profiles/nextjs";
import type { OutputSettings } from "@/types/favicon";

const putPrivateObject = vi.fn();
const signGetUrl = vi.fn();
const deleteObjects = vi.fn();
const listObjects = vi.fn();

vi.mock("@/lib/storage/blob-adapter", () => ({
  BlobConfigError: class BlobConfigError extends Error {},
  putPrivateObject: (...args: unknown[]) => putPrivateObject(...args),
  signGetUrl: (...args: unknown[]) => signGetUrl(...args),
  deleteObjects: (...args: unknown[]) => deleteObjects(...args),
  listObjects: (...args: unknown[]) => listObjects(...args),
}));

const { storeGeneratedResult, cleanupExpiredResults, StorageUploadError } = await import("./results-storage");
const { BlobConfigError } = await import("@/lib/storage/blob-adapter");

const output: OutputSettings = { basePath: "/", version: "", skipMetadataInjection: false };
const files: GeneratedFile[] = [
  { path: "favicon.ico", data: Buffer.from("ico") },
  { path: "web-app-manifest/icon-192.png", data: Buffer.from("png") },
  { path: "site.webmanifest", data: Buffer.from("{}") },
];

afterEach(() => {
  vi.clearAllMocks();
});

describe("storeGeneratedResult", () => {
  it("uploads each generated file plus the ZIP with correct content types and returns signed URLs and a shared expiry", async () => {
    putPrivateObject.mockResolvedValue(undefined);
    signGetUrl.mockImplementation((pathname: string) => Promise.resolve(`https://blob.example.com/${pathname}`));

    const before = Date.now();
    const result = await storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: true, output });
    const after = Date.now();

    expect(putPrivateObject).toHaveBeenCalledTimes(files.length + 1);
    const contentTypes = putPrivateObject.mock.calls.map((call) => call[2]);
    expect(contentTypes).toContain("image/x-icon");
    expect(contentTypes).toContain("image/png");
    expect(contentTypes).toContain("application/manifest+json");
    expect(contentTypes).toContain("application/zip");

    expect(result.assets).toHaveLength(files.length);
    for (const asset of result.assets) expect(asset.url.startsWith("https://")).toBe(true);
    expect(result.zipUrl).toContain("favforge-favicon-package.zip");
    expect(result.expiresAt).toBeGreaterThanOrEqual(before + 60 * 60 * 1000);
    expect(result.expiresAt).toBeLessThanOrEqual(after + 60 * 60 * 1000);
    expect(result.hasDark).toBe(true);
    expect(result.output).toEqual(output);
  });

  it("uploads every asset under one unguessable job prefix, distinct per call", async () => {
    putPrivateObject.mockResolvedValue(undefined);
    signGetUrl.mockResolvedValue("https://blob.example.com/x");

    await storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output });
    const firstPathnames = putPrivateObject.mock.calls.map((call) => call[0] as string);
    putPrivateObject.mockClear();

    await storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output });
    const secondPathnames = putPrivateObject.mock.calls.map((call) => call[0] as string);

    const firstPrefix = firstPathnames[0].split("/").slice(0, 2).join("/");
    const secondPrefix = secondPathnames[0].split("/").slice(0, 2).join("/");
    expect(firstPrefix).not.toBe(secondPrefix);
    for (const pathname of [...firstPathnames, ...secondPathnames]) expect(pathname.startsWith("results/")).toBe(true);
  });

  it("rolls back already-uploaded objects when a later upload fails, and surfaces a safe error", async () => {
    putPrivateObject.mockResolvedValueOnce(undefined).mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("network blip"));
    signGetUrl.mockResolvedValue("https://blob.example.com/x");
    deleteObjects.mockResolvedValue(undefined);

    await expect(storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output })).rejects.toBeInstanceOf(
      StorageUploadError,
    );

    expect(deleteObjects).toHaveBeenCalledTimes(1);
    const rolledBack = deleteObjects.mock.calls[0][0] as string[];
    expect(rolledBack).toHaveLength(2);
  });

  it("rolls back and does not throw further when the rollback deletion itself fails", async () => {
    putPrivateObject.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error("upload failed"));
    signGetUrl.mockResolvedValue("https://blob.example.com/x");
    deleteObjects.mockRejectedValue(new Error("delete also failed"));

    await expect(storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output })).rejects.toBeInstanceOf(
      StorageUploadError,
    );
  });

  it("surfaces a config error distinctly when storage credentials are absent", async () => {
    putPrivateObject.mockRejectedValueOnce(new BlobConfigError("no token"));

    const { StorageConfigError } = await import("./results-storage");
    await expect(storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output })).rejects.toBeInstanceOf(
      StorageConfigError,
    );
  });

  it("never leaks a signed URL or credential-shaped value into a thrown error's message", async () => {
    putPrivateObject.mockRejectedValueOnce(new Error("token=SECRET123 https://blob.example.com/signed?x=SECRET123"));

    try {
      await storeGeneratedResult(files, Buffer.from("zip"), { hasRegularSvg: false, hasDark: false, output });
      expect.unreachable();
    } catch (error) {
      expect((error as Error).message).not.toContain("SECRET123");
      expect((error as Error).message).not.toContain("https://");
    }
  });
});

describe("cleanupExpiredResults", () => {
  it("deletes only objects whose encoded creation time is past the shared TTL", async () => {
    const now = Date.now();
    const oldJobId = `${Math.floor((now - 2 * 60 * 60 * 1000) / 1000)}-11111111-1111-1111-1111-111111111111`;
    const freshJobId = `${Math.floor(now / 1000)}-22222222-2222-2222-2222-222222222222`;
    listObjects.mockResolvedValueOnce({
      objects: [
        { pathname: `results/${oldJobId}/favicon.ico`, uploadedAt: new Date(now - 2 * 60 * 60 * 1000) },
        { pathname: `results/${freshJobId}/favicon.ico`, uploadedAt: new Date(now) },
      ],
      nextCursor: undefined,
    });
    deleteObjects.mockResolvedValue(undefined);

    const outcome = await cleanupExpiredResults({ now });

    expect(outcome.scanned).toBe(2);
    expect(outcome.deleted).toBe(1);
    expect(deleteObjects).toHaveBeenCalledWith([`results/${oldJobId}/favicon.ico`]);
  });

  it("paginates safely across multiple pages and bounds work per invocation", async () => {
    listObjects
      .mockResolvedValueOnce({ objects: [], nextCursor: "cursor-1" })
      .mockResolvedValueOnce({ objects: [], nextCursor: undefined });

    const outcome = await cleanupExpiredResults({ now: Date.now() });

    expect(listObjects).toHaveBeenCalledTimes(2);
    expect(outcome.hasMore).toBe(false);
  });

  it("treats a failed individual deletion as idempotent, not a fatal error", async () => {
    const now = Date.now();
    const oldJobId = `${Math.floor((now - 2 * 60 * 60 * 1000) / 1000)}-33333333-3333-3333-3333-333333333333`;
    listObjects.mockResolvedValueOnce({
      objects: [{ pathname: `results/${oldJobId}/favicon.ico`, uploadedAt: new Date(now - 2 * 60 * 60 * 1000) }],
      nextCursor: undefined,
    });
    deleteObjects.mockRejectedValue(new Error("already gone"));

    const outcome = await cleanupExpiredResults({ now });
    expect(outcome.scanned).toBe(1);
    expect(outcome.deleted).toBe(0);
  });

  it("stops scanning once the per-run object bound is reached and reports hasMore", async () => {
    const now = Date.now();
    listObjects.mockResolvedValueOnce({
      objects: [
        { pathname: "results/1-11111111-1111-1111-1111-111111111111/a", uploadedAt: new Date(now) },
        { pathname: "results/1-22222222-2222-2222-2222-222222222222/a", uploadedAt: new Date(now) },
      ],
      nextCursor: "more",
    });

    const outcome = await cleanupExpiredResults({ now, maxObjectsPerRun: 1 });
    expect(outcome.scanned).toBe(1);
    expect(outcome.hasMore).toBe(true);
  });
});
