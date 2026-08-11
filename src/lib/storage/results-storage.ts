import { randomUUID } from "node:crypto";
import { RESULT_TTL_MS } from "@/lib/results/constants";
import { BlobConfigError, deleteObjects, listObjects, putPrivateObject, signGetUrl } from "@/lib/storage/blob-adapter";
import type { GeneratedFile } from "@/lib/export-profiles/nextjs";
import type { GeneratedAssetRef, OutputSettings, StoredGenerationResult } from "@/types/favicon";

/** Server-only module: uploads a rendered favicon package to private Blob storage and signs GET URLs for it. */

export class StorageConfigError extends Error {}
export class StorageUploadError extends Error {}

const RESULTS_PREFIX = "results";
export const ZIP_ASSET_NAME = "favforge-favicon-package.zip";

// `results/<createdAtSeconds>-<uuid>/...` — the numeric segment lets cleanup compute expiry
// without a database, while the UUID keeps the prefix unguessable. Never embed user-provided
// filenames, version strings, or image metadata here.
const JOB_PATHNAME_PATTERN = /^([0-9]+)-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function contentTypeFor(relativePath: string): string {
  if (relativePath.endsWith(".zip")) return "application/zip";
  if (relativePath.endsWith(".ico")) return "image/x-icon";
  if (relativePath.endsWith(".png")) return "image/png";
  if (relativePath.endsWith(".svg")) return "image/svg+xml";
  if (relativePath.endsWith(".webmanifest")) return "application/manifest+json";
  if (relativePath.endsWith(".md")) return "text/markdown; charset=utf-8";
  return "application/octet-stream";
}

function assertOwnedRelativePath(relativePath: string): void {
  if (relativePath.length === 0 || relativePath.startsWith("/") || relativePath.includes("..") || relativePath.includes("\\")) {
    throw new StorageUploadError("Refusing to store a generated file with an unexpected relative path.");
  }
}

export type ResultMeta = { hasRegularSvg: boolean; hasDark: boolean; output: OutputSettings };

/**
 * Uploads every generated file plus the pre-built ZIP under one unguessable job prefix, then
 * signs a one-hour GET-only URL for each object. Renders nothing itself — callers pass the
 * already-rendered `GeneratedFile[]` (reused for both the ZIP and the individual assets) and
 * the ZIP bytes built from that same list. Rolls back any objects already uploaded if a later
 * upload or signing step fails.
 */
export async function storeGeneratedResult(files: GeneratedFile[], zipBuffer: Buffer, meta: ResultMeta): Promise<StoredGenerationResult> {
  for (const file of files) assertOwnedRelativePath(file.path);

  const now = Date.now();
  const expiresAt = now + RESULT_TTL_MS;
  const jobId = `${Math.floor(now / 1000)}-${randomUUID()}`;
  const prefix = `${RESULTS_PREFIX}/${jobId}`;

  const uploadedPathnames: string[] = [];

  try {
    const assets: GeneratedAssetRef[] = [];
    for (const file of files) {
      const pathname = `${prefix}/${file.path}`;
      await putPrivateObject(pathname, file.data, contentTypeFor(pathname));
      uploadedPathnames.push(pathname);
      const url = await signGetUrl(pathname, expiresAt);
      assets.push({ path: file.path, url });
    }

    const zipPathname = `${prefix}/${ZIP_ASSET_NAME}`;
    await putPrivateObject(zipPathname, zipBuffer, contentTypeFor(zipPathname));
    uploadedPathnames.push(zipPathname);
    const zipUrl = await signGetUrl(zipPathname, expiresAt);

    return { assets, zipUrl, expiresAt, hasRegularSvg: meta.hasRegularSvg, hasDark: meta.hasDark, output: meta.output };
  } catch (error) {
    await bestEffortRollback(uploadedPathnames);
    if (error instanceof BlobConfigError) throw new StorageConfigError("Object storage is not configured.");
    throw new StorageUploadError("Failed to store the generated favicon package.");
  }
}

async function bestEffortRollback(pathnames: string[]): Promise<void> {
  if (pathnames.length === 0) return;
  try {
    await deleteObjects(pathnames);
  } catch {
    // Best effort: the object still expires via its signed-URL TTL, and cron cleanup will retry.
  }
}

export type CleanupResult = { scanned: number; deleted: number; hasMore: boolean };

/**
 * Deletes stored job objects whose encoded creation time is past the shared TTL. Paginates in
 * bounded pages so a single cron invocation cannot run unbounded; a later invocation continues
 * where a prior one left off. Deletion is idempotent — an already-deleted or malformed-looking
 * object is skipped, never treated as an error.
 */
export async function cleanupExpiredResults(options: { now?: number; maxObjectsPerRun?: number } = {}): Promise<CleanupResult> {
  const now = options.now ?? Date.now();
  const maxObjectsPerRun = options.maxObjectsPerRun ?? 1000;

  let cursor: string | undefined;
  let scanned = 0;
  let deleted = 0;
  let hasMore = false;

  do {
    const page = await listObjects(`${RESULTS_PREFIX}/`, cursor, 100);
    for (const object of page.objects) {
      if (scanned >= maxObjectsPerRun) {
        hasMore = true;
        return { scanned, deleted, hasMore };
      }
      scanned += 1;
      const expiresAt = jobExpiryFromPathname(object.pathname) ?? object.uploadedAt.getTime() + RESULT_TTL_MS;
      if (expiresAt <= now) {
        try {
          await deleteObjects([object.pathname]);
          deleted += 1;
        } catch {
          // Idempotent: a concurrent cleanup or a partially-deleted job is not an error.
        }
      }
    }
    cursor = page.nextCursor;
    hasMore = Boolean(cursor);
  } while (cursor);

  return { scanned, deleted, hasMore };
}

function jobExpiryFromPathname(pathname: string): number | null {
  const rest = pathname.startsWith(`${RESULTS_PREFIX}/`) ? pathname.slice(RESULTS_PREFIX.length + 1) : pathname;
  const jobSegment = rest.split("/")[0] ?? "";
  const match = JOB_PATHNAME_PATTERN.exec(jobSegment);
  if (!match) return null;
  const createdAtSeconds = Number(match[1]);
  if (!Number.isFinite(createdAtSeconds)) return null;
  return createdAtSeconds * 1000 + RESULT_TTL_MS;
}
