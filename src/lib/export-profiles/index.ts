import type { ExportProfileId } from "@/types/favicon";
import { generateNextjsProfile, type GeneratedFile, type NextjsGenerationInput } from "./nextjs";
import { generateStaticWebProfile } from "./static-web";
import { getExportProfile } from "./profiles";
export { getExportProfile, isExportProfileId } from "./profiles";

export type ProfileGenerationInput = NextjsGenerationInput;

export async function generateExportProfile(id: ExportProfileId, input: ProfileGenerationInput): Promise<GeneratedFile[]> {
  if (id === "nextjs") return generateNextjsProfile(input);
  return generateStaticWebProfile(getExportProfile(id), input);
}
