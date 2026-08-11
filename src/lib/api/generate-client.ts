import { API_ERROR_CODES, type ApiErrorBody, type ApiErrorCode } from "./contract";
import type { FaviconGenerationSettings, StoredGenerationResult } from "@/types/favicon";

export type GenerateResult =
  | { status: "success"; result: StoredGenerationResult }
  | { status: "api-error"; code: ApiErrorCode; httpStatus: number }
  | { status: "invalid-error-response"; httpStatus: number }
  | { status: "invalid-success-response" }
  | { status: "network-error" }
  | { status: "aborted" };

export type GenerateFiles = {
  image: File;
  darkImage?: File;
  appleImage?: File;
  manifestImage?: File;
};

function isKnownErrorCode(value: unknown): value is ApiErrorCode {
  return typeof value === "string" && (API_ERROR_CODES as readonly string[]).includes(value);
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) return false;
  const { error } = value as { error: unknown };
  if (typeof error !== "object" || error === null) return false;
  const { code, message, details } = error as Record<string, unknown>;
  return (
    isKnownErrorCode(code) &&
    typeof message === "string" &&
    Array.isArray(details) &&
    details.every((item) => typeof item === "string")
  );
}

/** A signed asset URL must be an HTTPS URL; this is a shape check, not proof the URL still resolves. */
function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isGeneratedAssetRef(value: unknown): value is { path: string; url: string } {
  if (typeof value !== "object" || value === null) return false;
  const { path, url } = value as Record<string, unknown>;
  return typeof path === "string" && path.length > 0 && isHttpsUrl(url);
}

/** Defensively validates the generation route's JSON success contract before the browser trusts it. */
export function isStoredGenerationResult(value: unknown): value is StoredGenerationResult {
  if (typeof value !== "object" || value === null) return false;
  const { assets, zipUrl, expiresAt, hasRegularSvg, hasDark, output } = value as Record<string, unknown>;
  if (!Array.isArray(assets) || assets.length === 0 || !assets.every(isGeneratedAssetRef)) return false;
  if (!isHttpsUrl(zipUrl)) return false;
  if (typeof expiresAt !== "number" || !Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  if (typeof hasRegularSvg !== "boolean" || typeof hasDark !== "boolean") return false;
  if (typeof output !== "object" || output === null) return false;
  const { basePath, version, skipMetadataInjection } = output as Record<string, unknown>;
  if (typeof basePath !== "string" || typeof version !== "string" || typeof skipMetadataInjection !== "boolean") return false;
  return true;
}

/** Builds and sends the generation request; returns a typed result without touching the DOM or React state. */
export async function generateFavicons(files: GenerateFiles, settings: FaviconGenerationSettings, signal?: AbortSignal): Promise<GenerateResult> {
  const formData = new FormData();
  formData.append("image", files.image);
  if (files.darkImage) formData.append("darkImage", files.darkImage);
  if (files.appleImage) formData.append("appleImage", files.appleImage);
  if (files.manifestImage) formData.append("manifestImage", files.manifestImage);
  formData.append("settings", JSON.stringify(settings));

  let response: Response;
  try {
    response = await fetch("/api/v1/generate", { method: "POST", body: formData, signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return { status: "aborted" };
    return { status: "network-error" };
  }

  if (response.ok) {
    let json: unknown;
    try {
      json = await response.json();
    } catch {
      return { status: "invalid-success-response" };
    }
    if (typeof json !== "object" || json === null || !("result" in json)) return { status: "invalid-success-response" };
    const { result } = json as Record<string, unknown>;
    if (!isStoredGenerationResult(result)) return { status: "invalid-success-response" };
    return { status: "success", result };
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch {
    return { status: "invalid-error-response", httpStatus: response.status };
  }
  if (!isApiErrorBody(json)) {
    return { status: "invalid-error-response", httpStatus: response.status };
  }
  return { status: "api-error", code: json.error.code, httpStatus: response.status };
}
