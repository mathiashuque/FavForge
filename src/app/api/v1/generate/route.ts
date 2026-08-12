import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/response";
import { MAX_MULTIPART_REQUEST_BYTES, MAX_TOTAL_UPLOAD_BYTES, MAX_UPLOAD_BYTES, MAX_ZIP_BYTES } from "@/lib/image/limits";
import { parseFaviconRequestSettings } from "@/lib/image/settings";
import { inspectSourceImage, type SourceFormat } from "@/lib/image/inspect";
import { generateUniversalPackage } from "@/lib/export-profiles/static-web";
import type { RoleSource } from "@/lib/export-profiles/types";
import { buildZip } from "@/lib/archive/zip";
import { cleanupExpiredResults, storeGeneratedResult, StorageConfigError, StorageUploadError } from "@/lib/storage/results-storage";
import type { VariantSelection } from "@/types/favicon";
import { emitMetric } from "@/lib/observability/metrics";

export const runtime = "nodejs";

const IMAGE_FIELD_NAMES = ["image", "darkImage", "appleImage", "manifestImage"] as const;
const OPPORTUNISTIC_CLEANUP_MAX_OBJECTS = 25;

function getSingleField(formData: FormData, name: string): FormDataEntryValue {
  const values = formData.getAll(name);
  if (values.length === 0) {
    throw new ApiError(400, "MISSING_FIELD", `The "${name}" field is required.`);
  }
  if (values.length > 1) {
    throw new ApiError(400, "DUPLICATE_FIELD", `The "${name}" field must be provided exactly once.`);
  }
  return values[0];
}

function getOptionalSingleField(formData: FormData, name: string): FormDataEntryValue | undefined {
  const values = formData.getAll(name);
  if (values.length === 0) return undefined;
  if (values.length > 1) {
    throw new ApiError(400, "DUPLICATE_FIELD", `The "${name}" field must be provided at most once.`);
  }
  return values[0];
}

type InspectedSource = { sourceBuffer: Buffer; sourceFormat: SourceFormat; svgDensity?: number };

async function inspectRoleFile(file: FormDataEntryValue, fieldName: string): Promise<InspectedSource> {
  if (!(file instanceof File)) {
    throw new ApiError(400, "INVALID_FIELD_KIND", `The "${fieldName}" field must be an uploaded file.`);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new ApiError(413, "FILE_TOO_LARGE", `The "${fieldName}" file exceeds the 4 MB limit.`);
  }
  const sourceBuffer = Buffer.from(await file.arrayBuffer());
  const inspected = await inspectSourceImage(sourceBuffer, file.type);
  return { sourceBuffer, sourceFormat: inspected.format, svgDensity: inspected.svgDensity };
}

/** Resolves an icon source that always renders something: inherits the regular source/settings, or requires its own file. */
async function resolveInheritingSource(
  formData: FormData,
  fieldName: string,
  selection: VariantSelection,
  regular: RoleSource,
): Promise<RoleSource> {
  const file = getOptionalSingleField(formData, fieldName);
  if (selection.mode === "inherit") {
    if (file !== undefined) {
      throw new ApiError(400, "INVALID_SETTINGS", `The "${fieldName}" field must be omitted when inheriting the regular icon.`);
    }
    return { sourceBuffer: regular.sourceBuffer, sourceFormat: regular.sourceFormat, svgDensity: regular.svgDensity, settings: regular.settings };
  }
  if (file === undefined) {
    throw new ApiError(400, "MISSING_FIELD", `The "${fieldName}" field is required for a dedicated icon.`);
  }
  const inspected = await inspectRoleFile(file, fieldName);
  return { ...inspected, settings: selection.settings };
}

/** Resolves an icon source that may legitimately be absent (dark icon has no inherited counterpart to emit). */
async function resolveOptionalSource(formData: FormData, fieldName: string, selection: VariantSelection): Promise<RoleSource | undefined> {
  const file = getOptionalSingleField(formData, fieldName);
  if (selection.mode === "inherit") {
    if (file !== undefined) {
      throw new ApiError(400, "INVALID_SETTINGS", `The "${fieldName}" field must be omitted when inheriting the regular icon.`);
    }
    return undefined;
  }
  if (file === undefined) {
    throw new ApiError(400, "MISSING_FIELD", `The "${fieldName}" field is required for a dedicated icon.`);
  }
  const inspected = await inspectRoleFile(file, fieldName);
  return { ...inspected, settings: selection.settings };
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  let sourceCount = 0;
  let sourceBytes = 0;
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
      throw new ApiError(400, "INVALID_CONTENT_TYPE", "Send a multipart/form-data request.");
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_MULTIPART_REQUEST_BYTES) {
      throw new ApiError(413, "FILE_TOO_LARGE", "The uploaded files exceed the supported request size.");
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new ApiError(400, "MALFORMED_MULTIPART", "The multipart request body could not be parsed.");
    }

    const aggregateBytes = IMAGE_FIELD_NAMES.flatMap((name) => formData.getAll(name))
      .reduce((total, value) => total + (value instanceof File ? value.size : 0), 0);
    sourceBytes = aggregateBytes;
    sourceCount = IMAGE_FIELD_NAMES.flatMap((name) => formData.getAll(name)).filter((value) => value instanceof File).length;
    if (aggregateBytes > MAX_TOTAL_UPLOAD_BYTES) {
      throw new ApiError(413, "FILE_TOO_LARGE", "The uploaded files exceed the 4 MB total limit.");
    }

    const imageField = getSingleField(formData, "image");
    const settingsField = getSingleField(formData, "settings");

    if (typeof settingsField !== "string") {
      throw new ApiError(400, "INVALID_FIELD_KIND", 'The "settings" field must be a JSON string.');
    }

    let parsedSettingsJson: unknown;
    try {
      parsedSettingsJson = JSON.parse(settingsField);
    } catch {
      throw new ApiError(400, "MALFORMED_SETTINGS_JSON", 'The "settings" field must contain valid JSON.');
    }

    const settings = parseSettingsOrThrow(parsedSettingsJson);

    const regularInspected = await inspectRoleFile(imageField, "image");
    const regular: RoleSource = { ...regularInspected, settings: settings.regular };

    const dark = await resolveOptionalSource(formData, "darkImage", settings.dark);
    const apple = await resolveInheritingSource(formData, "appleImage", settings.apple.icon, regular);
    const manifestIcon = await resolveInheritingSource(formData, "manifestImage", settings.manifest.icon, regular);

    const files = await generateUniversalPackage({
      regular,
      dark,
      apple: { ...apple, appName: settings.apple.appName },
      manifest: {
        icon: manifestIcon,
        name: settings.manifest.name,
        shortName: settings.manifest.shortName,
        backgroundColor: settings.manifest.backgroundColor,
        themeColor: settings.manifest.themeColor,
      },
      output: settings.output,
    });

    const zipBuffer = buildZip(files);

    if (zipBuffer.length > MAX_ZIP_BYTES) {
      throw new ApiError(422, "OUTPUT_TOO_LARGE", "The generated package exceeds the maximum output size.");
    }

    let result;
    try {
      result = await storeGeneratedResult(files, zipBuffer, {
        hasDark: dark !== undefined,
        output: settings.output,
      });
    } catch (error) {
      if (error instanceof StorageConfigError) {
        throw new ApiError(503, "STORAGE_UNAVAILABLE", "Favicon storage is not configured. Try again later.");
      }
      if (error instanceof StorageUploadError) {
        throw new ApiError(502, "STORAGE_FAILED", "The generated package could not be stored. Try again.");
      }
      throw error;
    }

    emitMetric("generation.completed", {
      durationMs: Date.now() - startedAt,
      sourceCount,
      sourceBytes,
      outputFiles: files.length,
      zipBytes: zipBuffer.length,
      hasDark: dark !== undefined,
    });
    await cleanupExpiredResultsAfterGeneration();
    return NextResponse.json({ result }, { status: 200 });
  } catch (error) {
    if (error instanceof ApiError) {
      emitMetric("generation.failed", { durationMs: Date.now() - startedAt, sourceCount, sourceBytes, code: error.code, httpStatus: error.status });
      return apiErrorResponse(error);
    }
    emitMetric("generation.failed", { durationMs: Date.now() - startedAt, sourceCount, sourceBytes, code: "INTERNAL_ERROR", httpStatus: 500 });
    return apiErrorResponse(new ApiError(500, "INTERNAL_ERROR", "Unexpected error while generating the favicon package."));
  }
}

/**
 * Hobby deployments cannot schedule the former hourly cleanup cron. Keep reclamation bounded
 * and non-fatal on successful generations instead; signed GET URLs remain the access-expiry
 * boundary even when Blob cleanup is delayed or unavailable.
 */
async function cleanupExpiredResultsAfterGeneration(): Promise<void> {
  try {
    const outcome = await cleanupExpiredResults({ maxObjectsPerRun: OPPORTUNISTIC_CLEANUP_MAX_OBJECTS });
    emitMetric("generation.cleanup_completed", outcome);
  } catch {
    emitMetric("generation.cleanup_failed", { maxObjectsPerRun: OPPORTUNISTIC_CLEANUP_MAX_OBJECTS });
  }
}

function parseSettingsOrThrow(raw: unknown) {
  try {
    return parseFaviconRequestSettings(raw);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new ApiError(
        400,
        "INVALID_SETTINGS",
        "Icon settings failed validation.",
        error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      );
    }
    throw new ApiError(400, "INVALID_SETTINGS", "Icon settings failed validation.");
  }
}
