import { put, del, list, issueSignedToken, presignUrl } from "@vercel/blob";

/**
 * Thin, server-only wrapper around the `@vercel/blob` SDK calls this feature needs. Kept as a
 * separate module (rather than calling the SDK inline from `results-storage.ts`) so tests can
 * mock this exact boundary instead of faking a disk fallback or hitting a live Blob store.
 */

export class BlobConfigError extends Error {}

function requireToken(): string {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) throw new BlobConfigError("BLOB_READ_WRITE_TOKEN is not configured.");
  return token;
}

export async function putPrivateObject(pathname: string, data: Buffer, contentType: string): Promise<void> {
  const token = requireToken();
  await put(pathname, data, { access: "private", contentType, addRandomSuffix: false, token });
}

/** Issues a GET-only signed URL scoped to the exact pathname, expiring at `expiresAt` (ms since epoch). */
export async function signGetUrl(pathname: string, expiresAt: number): Promise<string> {
  const token = requireToken();
  const signedToken = await issueSignedToken({
    token,
    pathname,
    operations: ["get"],
    validUntil: expiresAt,
  });
  const { presignedUrl } = await presignUrl(signedToken, {
    operation: "get",
    pathname,
    access: "private",
    validUntil: expiresAt,
  });
  return presignedUrl;
}

export async function deleteObjects(pathnames: string[]): Promise<void> {
  if (pathnames.length === 0) return;
  const token = requireToken();
  await del(pathnames, { token });
}

export type ListedObject = { pathname: string; uploadedAt: Date };

export async function listObjects(prefix: string, cursor: string | undefined, limit: number): Promise<{ objects: ListedObject[]; nextCursor: string | undefined }> {
  const token = requireToken();
  const page = await list({ prefix, cursor, limit, token });
  return {
    objects: page.blobs.map((blob) => ({ pathname: blob.pathname, uploadedAt: blob.uploadedAt })),
    nextCursor: page.hasMore ? page.cursor : undefined,
  };
}
