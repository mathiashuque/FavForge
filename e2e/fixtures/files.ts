const SAFE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#f97316"/><circle cx="60" cy="60" r="30" fill="#111827"/></svg>`;

export function svgFile(name = "logo.svg") {
  return { name, mimeType: "image/svg+xml", buffer: Buffer.from(SAFE_SVG, "utf-8") };
}

export function unsupportedFile(name = "notes.txt") {
  return { name, mimeType: "text/plain", buffer: Buffer.from("not an image") };
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export function oversizedPngFile(name = "huge.png") {
  return { name, mimeType: "image/png", buffer: Buffer.alloc(MAX_UPLOAD_BYTES + 1, 0) };
}
