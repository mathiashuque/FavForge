import { NextResponse, type NextRequest } from "next/server";
import { ApiError, apiErrorResponse } from "@/lib/api/response";
import { cleanupExpiredResults } from "@/lib/storage/results-storage";
import { StorageConfigError } from "@/lib/storage/results-storage";

export const runtime = "nodejs";

/**
 * Authenticated, idempotent cleanup of expired generated-result objects in the private Blob
 * store. Scheduled by `vercel.json`. Signed GET URLs already stop working at their own
 * `expiresAt`; this route only reclaims storage — it is not what enforces expiry.
 */
export async function GET(request: NextRequest) {
  try {
    const authorization = request.headers.get("authorization") ?? "";
    const secret = process.env.CRON_SECRET;
    if (!secret || authorization !== `Bearer ${secret}`) {
      throw new ApiError(401, "UNAUTHORIZED", "Unauthorized.");
    }

    const { scanned, deleted, hasMore } = await cleanupExpiredResults();
    // Intentionally logs only counts — never pathnames, signed URLs, or object contents.
    console.log(`[cron/cleanup] scanned=${scanned} deleted=${deleted} hasMore=${hasMore}`);
    return NextResponse.json({ scanned, deleted, hasMore }, { status: 200 });
  } catch (error) {
    if (error instanceof ApiError) return apiErrorResponse(error);
    if (error instanceof StorageConfigError) {
      return apiErrorResponse(new ApiError(503, "STORAGE_UNAVAILABLE", "Favicon storage is not configured."));
    }
    return apiErrorResponse(new ApiError(500, "INTERNAL_ERROR", "Unexpected error during cleanup."));
  }
}
