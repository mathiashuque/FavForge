export type IconSettings = {
  scale: number;
  padding: number;
  background: string;
  transparent: boolean;
};

/** An optional per-role icon either inherits the regular icon's source and settings, or supplies its own. */
export type VariantSelection = { mode: "inherit" } | { mode: "dedicated"; settings: IconSettings };

export type AppleIconConfig = {
  icon: VariantSelection;
  /** Empty string means unset; iOS falls back to the page title. */
  appName: string;
};

export type ManifestIconConfig = {
  icon: VariantSelection;
  name: string;
  /** Empty string means unset; the generated manifest falls back to `name`. */
  shortName: string;
  backgroundColor: string;
  themeColor: string;
};

export type OutputSettings = {
  /** Root-relative URL prefix where the generated `public/` assets will be hosted, e.g. "/" or "/my-favicon/". */
  basePath: string;
  /** Optional cache-busting string appended to manifest icon URLs as `?v=<version>`. Empty string means unset. */
  version: string;
  /** When true, generated raster images omit the embedded FavForge creator metadata. */
  skipMetadataInjection: boolean;
};

export type FaviconGenerationSettings = {
  regular: IconSettings;
  dark: VariantSelection;
  apple: AppleIconConfig;
  manifest: ManifestIconConfig;
  output: OutputSettings;
};

export type FaviconRole = "dark" | "apple" | "manifest";

export type ExportProfileId = "static" | "nextjs" | "react" | "rails" | "node" | "aspnet";

/** One generated output file, addressable by its package-relative path plus a short-lived signed GET URL. */
export type GeneratedAssetRef = { path: string; url: string };

/**
 * The typed JSON contract returned by `POST /api/v1/generate` on success, and stored (verbatim,
 * minus re-validation) as the browser-local result record. `expiresAt` is server-authoritative;
 * every URL below stops resolving at or before that timestamp regardless of best-effort cleanup timing.
 */
export type StoredGenerationResult = {
  assets: GeneratedAssetRef[];
  zipUrl: string;
  expiresAt: number;
  hasRegularSvg: boolean;
  hasDark: boolean;
  output: OutputSettings;
};
