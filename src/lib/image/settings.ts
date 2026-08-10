import { z } from "zod";
import type { IconSettings } from "@/types/favicon";

const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

export const iconSettingsSchema = z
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
