export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/svg+xml"] as const;

export type AcceptedImageType = (typeof ACCEPTED_IMAGE_TYPES)[number];

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const MAX_SOURCE_DIMENSION = 8192;

export const MAX_DECODED_PIXELS = 40_000_000;

export const MAX_ZIP_BYTES = 4 * 1024 * 1024;
