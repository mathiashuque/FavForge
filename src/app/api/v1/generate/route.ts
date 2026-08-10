import { NextResponse, type NextRequest } from "next/server";
import { ApiError, apiErrorResponse } from "@/lib/api/response";
import { MAX_UPLOAD_BYTES, MAX_ZIP_BYTES } from "@/lib/image/limits";
import { iconSettingsSchema } from "@/lib/image/settings";
import { inspectSourceImage } from "@/lib/image/inspect";
import { generateNextjsProfile } from "@/lib/export-profiles/nextjs";
import { buildZip } from "@/lib/archive/zip";

export const runtime = "nodejs";

// Multipart framing overhead is bounded; this only rejects requests clearly over budget early.
const EARLY_REJECT_BYTES = MAX_UPLOAD_BYTES + 1024 * 1024;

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

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
      throw new ApiError(400, "INVALID_CONTENT_TYPE", "Send a multipart/form-data request.");
    }

    const declaredLength = Number(request.headers.get("content-length") ?? 0);
    if (declaredLength > EARLY_REJECT_BYTES) {
      throw new ApiError(413, "FILE_TOO_LARGE", "The uploaded file exceeds the 4 MB limit.");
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

    if (!(imageField instanceof File)) {
      throw new ApiError(400, "INVALID_FIELD_KIND", 'The "image" field must be an uploaded file.');
    }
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

    const settingsResult = iconSettingsSchema.safeParse(parsedSettingsJson);
    if (!settingsResult.success) {
      throw new ApiError(
        400,
        "INVALID_SETTINGS",
        "Icon settings failed validation.",
        settingsResult.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`),
      );
    }
    const settings = settingsResult.data;

    if (imageField.size > MAX_UPLOAD_BYTES) {
      throw new ApiError(413, "FILE_TOO_LARGE", "The uploaded file exceeds the 4 MB limit.");
    }

    const sourceBuffer = Buffer.from(await imageField.arrayBuffer());
    const inspected = await inspectSourceImage(sourceBuffer, imageField.type);

    const files = await generateNextjsProfile({
      sourceBuffer,
      sourceFormat: inspected.format,
      svgDensity: inspected.svgDensity,
      settings,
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
