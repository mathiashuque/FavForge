import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { ApiError, apiErrorResponse } from "@/lib/api/response";
import { MAX_UPLOAD_BYTES, MAX_ZIP_BYTES } from "@/lib/image/limits";
import { parseFaviconRequestSettings } from "@/lib/image/settings";
import { inspectSourceImage, type SourceFormat } from "@/lib/image/inspect";
import { generateNextjsProfile, type RoleSource } from "@/lib/export-profiles/nextjs";
import { buildZip } from "@/lib/archive/zip";
import type { VariantSelection } from "@/types/favicon";

export const runtime = "nodejs";

// Multipart framing overhead is bounded; up to four image fields may be present, so budget generously
// while still rejecting requests clearly over any plausible legitimate size early.
const EARLY_REJECT_BYTES = 4 * MAX_UPLOAD_BYTES + 2 * 1024 * 1024;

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
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
      throw new ApiError(400, "INVALID_CONTENT_TYPE", "Send a multipart/form-data request.");
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > EARLY_REJECT_BYTES) {
      throw new ApiError(413, "FILE_TOO_LARGE", "The uploaded files exceed the supported request size.");
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new ApiError(400, "MALFORMED_MULTIPART", "The multipart request body could not be parsed.");
    }

    const imageField = getSingleField(formData, "image");
    const settingsField = getSingleField(formData, "settings");
    const profileField = getSingleField(formData, "profile");

    if (typeof settingsField !== "string") {
      throw new ApiError(400, "INVALID_FIELD_KIND", 'The "settings" field must be a JSON string.');
    }
    if (typeof profileField !== "string") {
      throw new ApiError(400, "INVALID_FIELD_KIND", 'The "profile" field must be a string.');
    }
    if (profileField !== "nextjs") {
      throw new ApiError(400, "UNSUPPORTED_PROFILE", 'Only the "nextjs" profile is supported.');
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

    const files = await generateNextjsProfile({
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

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="favforge-nextjs.zip"',
      },
    });
  } catch (error) {
    if (error instanceof ApiError) return apiErrorResponse(error);
    return apiErrorResponse(new ApiError(500, "INTERNAL_ERROR", "Unexpected error while generating the favicon package."));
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
