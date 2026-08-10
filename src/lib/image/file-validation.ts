export const ACCEPTED_IMAGE_TYPES = ["image/png", "image/jpeg", "image/svg+xml"] as const;

export function isAcceptedImage(file: File): boolean {
  return ACCEPTED_IMAGE_TYPES.some((type) => type === file.type);
}
