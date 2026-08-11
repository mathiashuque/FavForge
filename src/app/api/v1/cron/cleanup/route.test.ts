import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { NextRequest } from "next/server";

const cleanupExpiredResults = vi.fn();

vi.mock("@/lib/storage/results-storage", async () => {
  const actual = await vi.importActual<typeof import("@/lib/storage/results-storage")>("@/lib/storage/results-storage");
  return { ...actual, cleanupExpiredResults: (...args: unknown[]) => cleanupExpiredResults(...args) };
});

const { GET } = await import("./route");

function buildRequest(headers: Record<string, string> = {}): NextRequest {
  return new Request("http://localhost/api/v1/cron/cleanup", { headers }) as unknown as NextRequest;
}

const ORIGINAL_SECRET = process.env.CRON_SECRET;

beforeEach(() => {
  process.env.CRON_SECRET = "test-secret";
  cleanupExpiredResults.mockReset();
});

afterEach(() => {
  process.env.CRON_SECRET = ORIGINAL_SECRET;
});

describe("GET /api/v1/cron/cleanup", () => {
  it("rejects a request with no Authorization header", async () => {
    const response = await GET(buildRequest());
    expect(response.status).toBe(401);
    expect(cleanupExpiredResults).not.toHaveBeenCalled();
  });

  it("rejects a request with the wrong bearer token", async () => {
    const response = await GET(buildRequest({ authorization: "Bearer wrong" }));
    expect(response.status).toBe(401);
    expect(cleanupExpiredResults).not.toHaveBeenCalled();
  });

  it("rejects every call when CRON_SECRET is not configured, even with a matching header", async () => {
    delete process.env.CRON_SECRET;
    const response = await GET(buildRequest({ authorization: "Bearer test-secret" }));
    expect(response.status).toBe(401);
  });

  it("runs cleanup and returns counts for a correctly authorized request", async () => {
    cleanupExpiredResults.mockResolvedValue({ scanned: 5, deleted: 2, hasMore: false });
    const response = await GET(buildRequest({ authorization: "Bearer test-secret" }));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ scanned: 5, deleted: 2, hasMore: false });
  });

  it("does not fail the request when cleanup finds nothing to delete (idempotent)", async () => {
    cleanupExpiredResults.mockResolvedValue({ scanned: 0, deleted: 0, hasMore: false });
    const response = await GET(buildRequest({ authorization: "Bearer test-secret" }));
    expect(response.status).toBe(200);
  });

  it("returns a safe error, without leaking internals, when storage is unavailable", async () => {
    const { StorageConfigError } = await import("@/lib/storage/results-storage");
    cleanupExpiredResults.mockRejectedValue(new StorageConfigError("no token"));
    const response = await GET(buildRequest({ authorization: "Bearer test-secret" }));
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.error.code).toBe("STORAGE_UNAVAILABLE");
  });
});
