export const API_ERROR_CODES = [
  "INVALID_CONTENT_TYPE",
  "MALFORMED_MULTIPART",
  "MISSING_FIELD",
  "DUPLICATE_FIELD",
  "INVALID_FIELD_KIND",
  "MALFORMED_SETTINGS_JSON",
  "INVALID_SETTINGS",
  "UNSUPPORTED_PROFILE",
  "FILE_TOO_LARGE",
  "UNSUPPORTED_IMAGE_TYPE",
  "UNPROCESSABLE_IMAGE",
  "OUTPUT_TOO_LARGE",
  "INTERNAL_ERROR",
] as const;

export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export type ApiErrorBody = {
  error: { code: ApiErrorCode; message: string; details: string[] };
};
