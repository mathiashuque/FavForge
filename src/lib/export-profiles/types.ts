import type { SourceFormat } from "@/lib/image/inspect";
import type { FaviconGenerationSettings, IconSettings } from "@/types/favicon";

export type GeneratedFile = { path: string; data: Buffer };

export type RoleSource = {
  sourceBuffer: Buffer;
  sourceFormat: SourceFormat;
  svgDensity?: number;
  settings: IconSettings;
};

export type UniversalGenerationInput = {
  regular: RoleSource;
  dark?: RoleSource;
  apple: RoleSource & { appName: string };
  manifest: {
    icon: RoleSource;
    name: string;
    shortName: string;
    backgroundColor: string;
    themeColor: string;
  };
  output: FaviconGenerationSettings["output"];
};
