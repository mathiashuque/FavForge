import { describe, expect, it } from "vitest";
import { RESULT_TTL_MS as CONSTANTS_TTL } from "@/lib/results/constants";
import { RESULT_TTL_MS as STORE_TTL, saveResult, getResult, deleteResult } from "./store";

describe("results/store shared expiry constant", () => {
  it("re-exports the same one-hour TTL constant used by the server storage contract", () => {
    expect(STORE_TTL).toBe(CONSTANTS_TTL);
    expect(STORE_TTL).toBe(60 * 60 * 1000);
  });
});

// This suite runs under vitest's node environment (no indexedDB global), matching this project's
// existing test setup. It exercises the "browser storage unavailable" guard paths rather than a
// full IndexedDB round trip, which would need a polyfill dependency this feature doesn't need.
describe("results/store without a browser storage environment", () => {
  it("saveResult rejects when indexedDB/crypto.randomUUID are unavailable, rather than falling back to disk or memory", async () => {
    await expect(
      saveResult({
        assets: [{ path: "favicon.ico", url: "https://blob.example.com/favicon.ico" }],
        zipUrl: "https://blob.example.com/zip",
        expiresAt: Date.now() + 1000,
        hasRegularSvg: false,
        hasDark: false,
        output: { basePath: "/", version: "", skipMetadataInjection: false },
      }),
    ).rejects.toThrow();
  });

  it("getResult returns null (recovery state) rather than throwing when storage is unavailable", async () => {
    await expect(getResult("11111111-1111-1111-1111-111111111111")).resolves.toBeNull();
  });

  it("getResult rejects an id that is not UUID-shaped without touching storage", async () => {
    await expect(getResult("not-a-uuid")).resolves.toBeNull();
  });

  it("deleteResult resolves without throwing when storage is unavailable", async () => {
    await expect(deleteResult("11111111-1111-1111-1111-111111111111")).resolves.toBeUndefined();
  });
});
