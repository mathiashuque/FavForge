import { NextResponse, type NextRequest } from "next/server";
import { ApiError, apiErrorResponse } from "@/lib/api/response";
import { runSiteCheck } from "@/lib/checker/check";
import type { CheckReport } from "@/lib/checker/report";
import { emitMetric } from "@/lib/observability/metrics";

export const runtime = "nodejs";

// A JSON body describing only a target URL is tiny; reject anything implausibly large early.
const EARLY_REJECT_BYTES = 8 * 1024;

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      throw new ApiError(400, "INVALID_URL", "Send a JSON request body.");
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > EARLY_REJECT_BYTES) {
      throw new ApiError(413, "INVALID_URL", "The request body is too large.");
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw new ApiError(400, "INVALID_URL", "The request body must be valid JSON.");
    }

    if (typeof body !== "object" || body === null || !("url" in body) || typeof (body as { url: unknown }).url !== "string") {
      throw new ApiError(400, "INVALID_URL", 'The request body must include a "url" string field.');
    }

    const report: CheckReport = await runSiteCheck((body as { url: string }).url);
    emitMetric("checker.completed", {
      durationMs: Date.now() - startedAt,
      score: report.score.value,
      band: report.score.band,
      passCount: report.summary.passCount,
      warningCount: report.summary.warningCount,
      failCount: report.summary.failCount,
    });
    return NextResponse.json(report, { status: 200 });
  } catch (error) {
    if (error instanceof ApiError) {
      emitMetric("checker.failed", { durationMs: Date.now() - startedAt, code: error.code, httpStatus: error.status });
      return apiErrorResponse(error);
    }
    emitMetric("checker.failed", { durationMs: Date.now() - startedAt, code: "INTERNAL_ERROR", httpStatus: 500 });
    return apiErrorResponse(new ApiError(500, "INTERNAL_ERROR", "Unexpected error while checking the site."));
  }
}
