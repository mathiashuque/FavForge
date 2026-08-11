import type { IconSettings, OutputSettings } from "@/types/favicon";
import type { SourceFormat } from "@/lib/image/inspect";
import { renderRasterTarget, type BackgroundMode } from "@/lib/image/transform";
import { buildIco } from "@/lib/archive/ico";

export type GeneratedFile = { path: string; data: Buffer };

export type RoleSource = { sourceBuffer: Buffer; sourceFormat: SourceFormat; svgDensity?: number; settings: IconSettings };

export type NextjsGenerationInput = {
  regular: RoleSource;
  /** Present only when a dedicated dark source/settings was selected; absent means "no separate dark asset". */
  dark?: RoleSource;
  apple: RoleSource & { appName: string };
  manifest: {
    icon: RoleSource;
    name: string;
    shortName: string;
    backgroundColor: string;
    themeColor: string;
  };
  output: OutputSettings;
};

type ImageTarget = { path: string; size: number; background: BackgroundMode };

const APP_ICON: ImageTarget = { path: "app/icon.png", size: 512, background: "respect" };
const APP_ICON_SVG_PATH = "app/icon.svg";
const DARK_ICON: ImageTarget = { path: "app/icons/icon-dark.png", size: 512, background: "respect" };
const DARK_ICON_SVG_PATH = "app/icons/icon-dark.svg";
const APPLE_ICON: ImageTarget = { path: "app/apple-icon.png", size: 180, background: "forceOpaque" };
const PUBLIC_192: ImageTarget = { path: "public/icons/icon-192.png", size: 192, background: "respect" };
const PUBLIC_512: ImageTarget = { path: "public/icons/icon-512.png", size: 512, background: "respect" };
const MASKABLE_512: ImageTarget = { path: "public/icons/icon-maskable-512.png", size: 512, background: "forceOpaque" };

const FAVICON_ICO_SIZES = [16, 32, 48] as const;

function render(role: RoleSource, size: number, background: BackgroundMode, embedMetadata: boolean) {
  return renderRasterTarget(role.sourceBuffer, role.sourceFormat, size, role.settings, background, role.svgDensity, embedMetadata);
}

/** Joins a possibly-unslashed base path with a relative asset path, collapsing to exactly one separating slash. */
function joinBasePath(basePath: string, relativePath: string): string {
  const prefix = basePath.endsWith("/") ? basePath : `${basePath}/`;
  return `${prefix}${relativePath}`;
}

function iconUrl(output: OutputSettings, relativePath: string): string {
  const path = joinBasePath(output.basePath, relativePath);
  return output.version.length > 0 ? `${path}?v=${output.version}` : path;
}

export async function generateNextjsProfile(input: NextjsGenerationInput): Promise<GeneratedFile[]> {
  const { regular, dark, apple, manifest, output } = input;
  const embedMetadata = !output.skipMetadataInjection;

  // Sequential rendering keeps peak memory and CPU work bounded per request.
  const icoFrames = [];
  for (const size of FAVICON_ICO_SIZES) {
    icoFrames.push({ size, png: await render(regular, size, "respect", embedMetadata) });
  }
  const favicon = buildIco(icoFrames);

  const files: GeneratedFile[] = [{ path: "app/favicon.ico", data: favicon }];

  files.push({ path: APP_ICON.path, data: await render(regular, APP_ICON.size, APP_ICON.background, embedMetadata) });
  if (regular.sourceFormat === "svg") {
    files.push({ path: APP_ICON_SVG_PATH, data: regular.sourceBuffer });
  }

  if (dark) {
    files.push({ path: DARK_ICON.path, data: await render(dark, DARK_ICON.size, DARK_ICON.background, embedMetadata) });
    if (dark.sourceFormat === "svg") {
      files.push({ path: DARK_ICON_SVG_PATH, data: dark.sourceBuffer });
    }
  }

  files.push({ path: APPLE_ICON.path, data: await render(apple, APPLE_ICON.size, APPLE_ICON.background, embedMetadata) });

  files.push({ path: PUBLIC_192.path, data: await render(manifest.icon, PUBLIC_192.size, PUBLIC_192.background, embedMetadata) });
  files.push({ path: PUBLIC_512.path, data: await render(manifest.icon, PUBLIC_512.size, PUBLIC_512.background, embedMetadata) });
  files.push({ path: MASKABLE_512.path, data: await render(manifest.icon, MASKABLE_512.size, MASKABLE_512.background, embedMetadata) });

  files.push({ path: "public/manifest.webmanifest", data: Buffer.from(buildManifest(manifest, output), "utf8") });
  files.push({
    path: "README.md",
    data: Buffer.from(
      buildReadme({ hasRegularSvg: regular.sourceFormat === "svg", hasDark: Boolean(dark), hasDarkSvg: dark?.sourceFormat === "svg", appName: apple.appName, output }),
      "utf8",
    ),
  });

  return files;
}

function buildManifest(manifest: NextjsGenerationInput["manifest"], output: OutputSettings): string {
  const shortName = manifest.shortName.length > 0 ? manifest.shortName : manifest.name;
  const document = {
    name: manifest.name,
    short_name: shortName,
    start_url: "/",
    display: "standalone",
    background_color: manifest.backgroundColor,
    theme_color: manifest.themeColor,
    icons: [
      { src: iconUrl(output, "icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: iconUrl(output, "icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      { src: iconUrl(output, "icons/icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  return `${JSON.stringify(document, null, 2)}\n`;
}

type ReadmeContext = { hasRegularSvg: boolean; hasDark: boolean; hasDarkSvg: boolean; appName: string; output: OutputSettings };

function buildReadme({ hasRegularSvg, hasDark, hasDarkSvg, appName, output }: ReadmeContext): string {
  const codeFence = "```";
  const lines = [
    "# FavForge Next.js favicon package",
    "",
    "This package was generated by FavForge for a Next.js App Router project.",
    "",
    "## File placement",
    "",
    `- \`app/favicon.ico\`, \`app/icon.png\`${hasRegularSvg ? ", `app/icon.svg`" : ""}, \`app/apple-icon.png\` — copy into your project's \`app/\` directory. Next.js serves these automatically without extra configuration.`,
  ];

  if (hasDark) {
    lines.push(`- \`app/icons/icon-dark.png\`${hasDarkSvg ? " and `app/icons/icon-dark.svg`" : ""} — copy into your project's \`app/icons/\` directory. This asset is **not** picked up automatically; see "Wire up the dark icon" below.`);
  }

  lines.push(
    "- `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png` — copy into your project's `public/icons/` directory.",
    "- `public/manifest.webmanifest` — copy into your project's `public/` directory.",
    "",
    "## Link the manifest",
    "",
    "Add the manifest to your root `app/layout.tsx` metadata:",
    "",
    `${codeFence}ts`,
    "export const metadata = {",
    '  manifest: "/manifest.webmanifest",',
    "};",
    codeFence,
    "",
  );

  if (hasDark) {
    lines.push(
      "## Wire up the dark icon",
      "",
      "Next.js's file-convention icon discovery does not conditionally serve a second file by `prefers-color-scheme`. Declare both icons explicitly in `app/layout.tsx` so the browser picks the matching one:",
      "",
      `${codeFence}ts`,
      "export const metadata = {",
      "  icons: {",
      "    icon: [",
      '      { url: "/icon.png", media: "(prefers-color-scheme: light)" },',
      '      { url: "/icons/icon-dark.png", media: "(prefers-color-scheme: dark)" },',
      "    ],",
      "  },",
      "};",
      codeFence,
      "",
    );
  }

  lines.push(
    "## Before you ship",
    "",
    "Double-check the `name` and `short_name` values in `public/manifest.webmanifest` match your application's real name.",
    "",
  );

  if (appName.length > 0) {
    lines.push(`Your configured Apple Touch icon app name ("${appName}") is a labeling convention for iOS home-screen bookmarks; it is not embedded in the PNG itself, so set it in your page's title/metadata for iOS to use it. When left blank, iOS falls back to your page title.`, "");
  } else {
    lines.push("You did not set an Apple Touch icon app name, so iOS will use your page title on the home screen. Set one in the editor if you want a shorter label.", "");
  }

  lines.push(
    "## Background notes",
    "",
    "`app/apple-icon.png` and `public/icons/icon-maskable-512.png` always use their configured background color as an opaque fill, regardless of any transparent-background setting, because Apple touch icons and maskable icon safe areas are not reliably rendered with transparency across platforms.",
    "",
  );

  if (output.basePath !== "/" || output.version.length > 0) {
    lines.push(
      "## Favicon path and version",
      "",
      `The web manifest's icon URLs were generated with the favicon path \`${output.basePath}\`${output.version.length > 0 ? ` and version \`${output.version}\`` : ""}. Host \`public/icons/*\` at that path relative to your site's root, or regenerate the package if you change where these files are hosted.`,
      "",
    );
  }

  lines.push(
    output.skipMetadataInjection
      ? "Generated raster images do not include embedded FavForge metadata (metadata injection was skipped)."
      : "Generated raster images include a small embedded metadata tag noting they were created by FavForge, the same convention used by image editors like Photoshop and GIMP.",
    "",
  );

  return lines.join("\n");
}
