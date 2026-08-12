import { z } from "zod";
import type { FaviconGenerationSettings, IconSettings, OutputSettings, VariantSelection } from "@/types/favicon";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
const CONTROL_CHARS = /[\x00-\x1f\x7f]/;

export const MAX_NAME_LENGTH = 60;
export const MAX_SHORT_NAME_LENGTH = 30;
export const MAX_BASE_PATH_LENGTH = 200;
export const MAX_VERSION_LENGTH = 40;
const SAFE_BASE_PATH = /^\/(?:[A-Za-z0-9._~-]+\/)*[A-Za-z0-9._~-]*\/?$/;

export const iconSettingsSchema: z.ZodType<IconSettings> = z
  .object({
    scale: z.number().int().min(50).max(150),
    padding: z.number().int().min(0).max(30),
    background: z.string().regex(HEX_COLOR, "background must be a six-digit #RRGGBB color"),
    transparent: z.boolean(),
  })
  .strict();

export function parseIconSettings(raw: unknown): IconSettings {
  return iconSettingsSchema.parse(raw);
}

/** A trimmed, control-character-free name. `required` rejects blank/whitespace-only; otherwise blank means "unset". */
function nameSchema(maxLength: number, required: boolean) {
  return z
    .string()
    .max(maxLength)
    .refine((value) => !CONTROL_CHARS.test(value), "must not contain control characters")
    .refine((value) => (required ? value.trim().length > 0 : value === "" || value.trim().length > 0), "must not be blank or whitespace-only")
    .transform((value) => value.trim());
}

export const appNameSchema = nameSchema(MAX_NAME_LENGTH, false);
export const manifestNameSchema = nameSchema(MAX_NAME_LENGTH, true);
export const manifestShortNameSchema = nameSchema(MAX_SHORT_NAME_LENGTH, false);

export const variantSelectionSchema: z.ZodType<VariantSelection> = z.discriminatedUnion("mode", [
  z.object({ mode: z.literal("inherit") }).strict(),
  z.object({ mode: z.literal("dedicated"), settings: iconSettingsSchema }).strict(),
]);

/** A root-relative URL prefix such as "/" or "/my-favicon/" — never an absolute URL, never whitespace. */
export const basePathSchema = z
  .string()
  .max(MAX_BASE_PATH_LENGTH)
  .refine((value) => !CONTROL_CHARS.test(value), "must not contain control characters")
  .refine((value) => !/\s/.test(value), "must not contain whitespace")
  .refine((value) => value.startsWith("/"), "must start with /")
  .refine((value) => SAFE_BASE_PATH.test(value), "must contain only safe URL path segments")
  .refine(
    (value) => !value.split("/").some((segment) => segment === "." || segment === ".."),
    "must not contain dot segments",
  )
  .transform((value) => (value === "/" || value.endsWith("/") ? value : `${value}/`));

/** An optional cache-busting token: empty (unset) or letters/digits/dot/dash/underscore, safe to append as a URL query value unescaped. */
export const versionSchema = z
  .string()
  .max(MAX_VERSION_LENGTH)
  .refine((value) => value === "" || /^[A-Za-z0-9._-]+$/.test(value), "must contain only letters, numbers, dots, dashes, and underscores");

export const outputSettingsSchema: z.ZodType<OutputSettings> = z
  .object({
    basePath: basePathSchema,
    version: versionSchema,
    skipMetadataInjection: z.boolean(),
  })
  .strict();

export const faviconRequestSettingsSchema: z.ZodType<FaviconGenerationSettings> = z
  .object({
    regular: iconSettingsSchema,
    dark: variantSelectionSchema,
    apple: z
      .object({
        icon: variantSelectionSchema,
        appName: appNameSchema,
      })
      .strict(),
    manifest: z
      .object({
        icon: variantSelectionSchema,
        name: manifestNameSchema,
        shortName: manifestShortNameSchema,
        backgroundColor: z.string().regex(HEX_COLOR, "backgroundColor must be a six-digit #RRGGBB color"),
        themeColor: z.string().regex(HEX_COLOR, "themeColor must be a six-digit #RRGGBB color"),
      })
      .strict(),
    output: outputSettingsSchema,
  })
  .strict();

export function parseFaviconRequestSettings(raw: unknown): FaviconGenerationSettings {
  return faviconRequestSettingsSchema.parse(raw);
}
