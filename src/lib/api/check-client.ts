import { API_ERROR_CODES, type ApiErrorBody, type ApiErrorCode } from "./contract";
import type { CheckReport } from "@/lib/checker/report";

export type CheckResult =
  | { status: "success"; report: CheckReport }
  | { status: "api-error"; code: ApiErrorCode; httpStatus: number }
  | { status: "invalid-error-response"; httpStatus: number }
  | { status: "invalid-success-response" }
  | { status: "network-error" }
  | { status: "aborted" };

function isKnownErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === "string" && (API_ERROR_CODES as readonly string[]).includes(value);
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  const { error } = value as { error: unknown };
  if (typeof error !== "object" || error === null) return false;
  const { code, message, details } = error as Record<string, unknown>;
  return isKnownErrorCode(code) && typeof message === "string" && Array.isArray(details) && details.every((item) => typeof item === "string");
}

function isFinding(value: unknown): boolean {
  if (typeof value !== "object" || value === null) return false;
  const f = value as Record<string, unknown>;
  const paramsValid = f.params === undefined || (
    typeof f.params === "object" && f.params !== null && !Array.isArray(f.params) &&
    Object.entries(f.params).length <= 10 &&
    Object.entries(f.params).every(([key, item]) => key.length <= 50 && (
      (typeof item === "string" && item.length <= 200) || (typeof item === "number" && Number.isFinite(item))
    ))
  );
  return (
    typeof f.id === "string" && f.id.length > 0 && f.id.length <= 100 &&
    ["classic", "search", "apple", "manifest"].includes(String(f.category)) &&
    ["pass", "warning", "fail", "info"].includes(String(f.severity)) &&
    typeof f.messageKey === "string" && f.messageKey.length > 0 && f.messageKey.length <= 100 &&
    (f.evidence === undefined || (typeof f.evidence === "string" && f.evidence.length <= 300)) &&
    paramsValid
  );
}

function isPreviewAsset(value: unknown): boolean {
  if (value === null) return true;
  if (typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  return typeof p.dataUrl === "string" && p.dataUrl.startsWith("data:image/png;base64,") && p.dataUrl.length <= 50_000;
}

function isCheckReport(value: unknown): value is CheckReport {
  if (typeof value !== "object" || value === null) return false;
  const r = value as Record<string, unknown>;
  if (r.version !== 1) return false;
  if (![r.requestedUrl, r.finalUrl, r.origin].every((value) => {
    if (typeof value !== "string" || value.length > 2048) return false;
    try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; }
  })) return false;
  if (r.title !== null && (typeof r.title !== "string" || r.title.length > 200)) return false;
  if (!Array.isArray(r.findings) || r.findings.length > 100 || !r.findings.every(isFinding)) return false;
  if (typeof r.summary !== "object" || r.summary === null) return false;
  const summary = r.summary as Record<string, unknown>;
  if (!["perfect", "needs-attention", "incomplete"].includes(String(summary.status))) return false;
  if (!["passCount", "warningCount", "failCount", "infoCount"].every((key) => Number.isInteger(summary[key]) && Number(summary[key]) >= 0)) return false;
  if (typeof r.previews !== "object" || r.previews === null) return false;
  const previews = r.previews as Record<string, unknown>;
  return ["browser", "search", "ios", "android"].every((key) => isPreviewAsset(previews[key]));
}

/** Sends the checker request and returns a typed result without touching the DOM or React state. */
export async function checkSite(url: string, signal?: AbortSignal): Promise<CheckResult> {
  let response: Response;
  try {
    response = await fetch("/api/v1/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return { status: "aborted" };
    return { status: "network-error" };
  }

  if (response.ok) {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return { status: "invalid-success-response" };
    }
    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return { status: "invalid-success-response" };
    }
    if (!isCheckReport(json)) return { status: "invalid-success-response" };
    return { status: "success", report: json };
  }

  let errorJson: unknown;
  try {
    errorJson = await response.json();
  } catch {
    return { status: "invalid-error-response", httpStatus: response.status };
  }
  if (!isApiErrorBody(errorJson)) {
    return { status: "invalid-error-response", httpStatus: response.status };
  }
  return { status: "api-error", code: errorJson.error.code, httpStatus: response.status };
}
