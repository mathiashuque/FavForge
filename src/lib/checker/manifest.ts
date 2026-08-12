import { MAX_MANIFEST_BYTES } from "./limits";

export type ManifestIcon = {
  src: string;
  sizes?: string;
  type?: string;
  purpose?: string;
};

export type ParsedManifest = {
  name?: string;
  shortName?: string;
  backgroundColor?: string;
  themeColor?: string;
  icons: ManifestIcon[];
};

export type ManifestParseResult = { ok: true; manifest: ParsedManifest } | { ok: false; reason: "too-large" | "invalid-json" | "invalid-shape" };

function safeShortString(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > maxLength) return undefined;
  return trimmed;
}

/** Bounded, defensive parsing of a web app manifest. Never returns raw/unbounded remote text. */
export function parseManifest(body: Buffer): ManifestParseResult {
  if (body.length > MAX_MANIFEST_BYTES) return { ok: false, reason: "too-large" };

  let json: unknown;
  try {
    json = JSON.parse(body.toString("utf8"));
  } catch {
    return { ok: false, reason: "invalid-json" };
  }

  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    return { ok: false, reason: "invalid-shape" };
  }

  const record = json as Record<string, unknown>;
  const icons: ManifestIcon[] = [];
  if (Array.isArray(record.icons)) {
    for (const entry of record.icons.slice(0, 30)) {
      if (typeof entry !== "object" || entry === null) continue;
      const icon = entry as Record<string, unknown>;
      const src = safeShortString(icon.src, 2000);
      if (!src) continue;
      icons.push({
        src,
        sizes: safeShortString(icon.sizes, 50),
        type: safeShortString(icon.type, 100),
        purpose: safeShortString(icon.purpose, 50),
      });
    }
  }

  return {
    ok: true,
    manifest: {
      name: safeShortString(record.name, 200),
      shortName: safeShortString(record.short_name, 100),
      backgroundColor: safeShortString(record.background_color, 30),
      themeColor: safeShortString(record.theme_color, 30),
      icons,
    },
  };
}

/** Parses a manifest icon's `sizes` attribute (e.g. "192x192") into numeric dimensions. */
export function parseSizes(sizes: string | undefined): { width: number; height: number } | null {
  if (!sizes) return null;
  for (const token of sizes.trim().split(/\s+/)) {
    const match = /^(\d{1,5})x(\d{1,5})$/i.exec(token);
    if (match) return { width: Number(match[1]), height: Number(match[2]) };
  }
  return null;
}

export function hasSizeToken(sizes: string | undefined, size: number): boolean {
  if (!sizes) return false;
  return sizes.trim().split(/\s+/).some((token) => token.toLowerCase() === `${size}x${size}`);
}
