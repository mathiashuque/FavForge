import { API_ERROR_CODES, type ApiErrorBody, type ApiErrorCode } from "./contract";
import type { FaviconGenerationSettings } from "@/types/favicon";

export type GenerateResult =
  | { status: "success"; blob: Blob }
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

/** Builds and sends the generation request; returns a typed result without touching the DOM or React state. */
export async function generateFavicons(files: GenerateFiles, settings: FaviconGenerationSettings, signal?: AbortSignal): Promise<GenerateResult> {
  const formData = new FormData();
  formData.append("image", files.image);
  if (files.darkImage) formData.append("darkImage", files.darkImage);
  if (files.appleImage) formData.append("appleImage", files.appleImage);
  if (files.manifestImage) formData.append("manifestImage", files.manifestImage);
  formData.append("settings", JSON.stringify(settings));
  formData.append("profile", "nextjs");

  let response: Response;
  try {
    response = await fetch("/api/v1/generate", { method: "POST", body: formData, signal });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return { status: "aborted" };
    return { status: "network-error" };
  }

  if (response.ok) {
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/zip")) {
      return { status: "invalid-success-response" };
    }
    const blob = await response.blob();
    if (blob.size === 0) return { status: "invalid-success-response" };
    return { status: "success", blob };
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
