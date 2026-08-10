import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "./limits";

export { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES };

export type ImageValidationResult =
  | { status: "accepted" }
  | { status: "unsupported-type" }
  | { status: "too-large" };

export function isAcceptedImage(file: File): boolean {
  return ACCEPTED_IMAGE_TYPES.some((type) => type === file.type);
}

export function validateImageFile(file: File): ImageValidationResult {
  if (!isAcceptedImage(file)) return { status: "unsupported-type" };
  if (file.size > MAX_UPLOAD_BYTES) return { status: "too-large" };
  return { status: "accepted" };
}
