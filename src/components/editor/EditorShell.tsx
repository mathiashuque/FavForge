"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { PreviewGrid } from "@/components/previews/PreviewGrid";
import { ImageDropzone } from "@/components/upload/ImageDropzone";
import { Reveal } from "@/components/motion/Reveal";
import { InlineAlert, ScalePaddingControls, type RoleState } from "@/components/editor/RoleIconControls";
import { exceedsTotalUploadBudget, validateImageFile } from "@/lib/image/file-validation";
import {
  appNameSchema,
  basePathSchema,
  faviconRequestSettingsSchema,
  manifestNameSchema,
  manifestShortNameSchema,
  versionSchema,
} from "@/lib/image/settings";
import { generateFavicons, type GenerateResult } from "@/lib/api/generate-client";
import { saveResult } from "@/lib/results/store";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";
import { readyPath } from "@/lib/i18n/routes";
import type { FaviconGenerationSettings, IconSettings } from "@/types/favicon";

type SelectedImage = { file: File; url: string };

type GenerationState =
  | { status: "idle" }
  | { status: "pending" }
  | { status: "error"; message: string };

function describeGenerationError(result: Exclude<GenerateResult, { status: "success" } | { status: "aborted" }>, dictionary: Dictionary["generation"]) {
  if (result.status === "api-error") {
    if (result.code in dictionary.errors) {
      return dictionary.errors[result.code as keyof typeof dictionary.errors];
    }
    return dictionary.errors.genericApi;
  }
  if (result.status === "network-error") return dictionary.errors.network;
  return dictionary.errors.invalidResponse;
}

const defaultSettings: IconSettings = {
  scale: 100,
  padding: 10,
  background: "#ffffff",
  transparent: false,
};

type EditorShellProps = { locale: Locale; dictionary: Dictionary };

export function EditorShell({ locale, dictionary }: EditorShellProps) {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [regularSettings, setRegularSettings] = useState<IconSettings>(defaultSettings);
  const [replaceError, setReplaceError] = useState<string | null>(null);

  const [dark, setDark] = useState<RoleState>({ mode: "inherit" });
  const [appleIcon, setAppleIcon] = useState<RoleState>({ mode: "inherit" });
  const [appName, setAppName] = useState("");
  const [manifestIcon, setManifestIcon] = useState<RoleState>({ mode: "inherit" });
  const [manifestName, setManifestName] = useState("App");
  const [manifestShortName, setManifestShortName] = useState("");
  const [manifestBackgroundColor, setManifestBackgroundColor] = useState("#ffffff");
  const [manifestThemeColor, setManifestThemeColor] = useState("#ffffff");

  const [basePath, setBasePath] = useState("/");
  const [version, setVersion] = useState("");
  const [skipMetadataInjection, setSkipMetadataInjection] = useState(false);

  const [generation, setGeneration] = useState<GenerationState>({ status: "idle" });
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      if (selectedImage) URL.revokeObjectURL(selectedImage.url);
    };
  }, [selectedImage]);

  useEffect(() => {
    return () => {
      if (dark.mode === "dedicated") URL.revokeObjectURL(dark.url);
    };
  }, [dark]);

  useEffect(() => {
    return () => {
      if (appleIcon.mode === "dedicated") URL.revokeObjectURL(appleIcon.url);
    };
  }, [appleIcon]);

  useEffect(() => {
    return () => {
      if (manifestIcon.mode === "dedicated") URL.revokeObjectURL(manifestIcon.url);
    };
  }, [manifestIcon]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  function invalidateGeneration() {
    setGeneration({ status: "idle" });
  }

  function handleFileSelect(file: File) {
    setReplaceError(null);
    invalidateGeneration();
    setSelectedImage({ file, url: URL.createObjectURL(file) });
  }

  function handleRemove() {
    invalidateGeneration();
    setSelectedImage(null);
    setDark({ mode: "inherit" });
    setAppleIcon({ mode: "inherit" });
    setManifestIcon({ mode: "inherit" });
    setAppName("");
    setManifestName("App");
    setManifestShortName("");
  }

  function updateRegularSetting<Key extends keyof IconSettings>(key: Key, value: IconSettings[Key]) {
    invalidateGeneration();
    setRegularSettings((current) => ({ ...current, [key]: value }));
  }

  function makeRoleHandlers(setRole: (updater: (current: RoleState) => RoleState) => void) {
    return {
      onSelectDedicated: (file: File) => {
        invalidateGeneration();
        setRole(() => ({ mode: "dedicated", file, url: URL.createObjectURL(file), settings: regularSettings }));
      },
      onRevert: () => {
        invalidateGeneration();
        setRole(() => ({ mode: "inherit" }));
      },
      onSettingsChange: (update: Partial<IconSettings>) => {
        invalidateGeneration();
        setRole((current) => (current.mode === "dedicated" ? { ...current, settings: { ...current.settings, ...update } } : current));
      },
    };
  }

  const darkHandlers = makeRoleHandlers(setDark);
  const appleHandlers = makeRoleHandlers(setAppleIcon);
  const manifestHandlers = makeRoleHandlers(setManifestIcon);

  async function handleGenerate() {
    if (!selectedImage || generation.status === "pending") return;

    const settingsResult = faviconRequestSettingsSchema.safeParse({
      regular: regularSettings,
      dark: dark.mode === "dedicated" ? { mode: "dedicated", settings: dark.settings } : { mode: "inherit" },
      apple: {
        icon: appleIcon.mode === "dedicated" ? { mode: "dedicated", settings: appleIcon.settings } : { mode: "inherit" },
        appName,
      },
      manifest: {
        icon: manifestIcon.mode === "dedicated" ? { mode: "dedicated", settings: manifestIcon.settings } : { mode: "inherit" },
        name: manifestName,
        shortName: manifestShortName,
        backgroundColor: manifestBackgroundColor,
        themeColor: manifestThemeColor,
      },
      output: { basePath, version, skipMetadataInjection },
    });

    if (!settingsResult.success) {
      setGeneration({ status: "error", message: dictionary.generation.errors.INVALID_SETTINGS });
      const invalidFields: Array<[string, boolean]> = [
        ["apple-app-name", appNameInvalid],
        ["manifest-name", manifestNameInvalid],
        ["manifest-short-name", manifestShortNameInvalid],
        ["output-base-path", basePathInvalid],
        ["output-version", versionInvalid],
      ];
      const firstInvalidId = invalidFields.find(([, invalid]) => invalid)?.[0];
      if (firstInvalidId) document.getElementById(firstInvalidId)?.focus();
      return;
    }

    const sourceFiles = [
      selectedImage.file,
      ...(dark.mode === "dedicated" ? [dark.file] : []),
      ...(appleIcon.mode === "dedicated" ? [appleIcon.file] : []),
      ...(manifestIcon.mode === "dedicated" ? [manifestIcon.file] : []),
    ];
    if (exceedsTotalUploadBudget(sourceFiles)) {
      setGeneration({ status: "error", message: dictionary.generation.errors.FILE_TOO_LARGE });
      return;
    }

    setGeneration({ status: "pending" });

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const settings: FaviconGenerationSettings = settingsResult.data;

    const result = await generateFavicons(
      {
        image: selectedImage.file,
        darkImage: dark.mode === "dedicated" ? dark.file : undefined,
        appleImage: appleIcon.mode === "dedicated" ? appleIcon.file : undefined,
        manifestImage: manifestIcon.mode === "dedicated" ? manifestIcon.file : undefined,
      },
      settings,
      controller.signal,
    );

    if (abortControllerRef.current !== controller) return; // superseded or unmounted
    if (result.status === "aborted") return;

    if (result.status === "success") {
      try {
        const resultId = await saveResult(result.result);
        router.push(`${readyPath(locale)}?result=${encodeURIComponent(resultId)}`);
      } catch {
        setGeneration({ status: "error", message: dictionary.generation.errors.storage });
      }
      return;
    }

    setGeneration({ status: "error", message: describeGenerationError(result, dictionary.generation) });
  }

  const isGenerating = generation.status === "pending";

  if (!selectedImage) {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <ImageDropzone onFileSelect={handleFileSelect} dictionary={dictionary.upload} />
        </motion.div>
      </MotionConfig>
    );
  }

  const regularVariant = { imageUrl: selectedImage.url, settings: regularSettings };
  const darkVariant = dark.mode === "dedicated" ? { imageUrl: dark.url, settings: dark.settings } : regularVariant;
  const appleVariant = appleIcon.mode === "dedicated" ? { imageUrl: appleIcon.url, settings: appleIcon.settings } : regularVariant;
  const manifestVariant = manifestIcon.mode === "dedicated" ? { imageUrl: manifestIcon.url, settings: manifestIcon.settings } : regularVariant;

  const appNameInvalid = !appNameSchema.safeParse(appName).success;
  const manifestNameInvalid = !manifestNameSchema.safeParse(manifestName).success;
  const manifestShortNameInvalid = !manifestShortNameSchema.safeParse(manifestShortName).success;
  const basePathInvalid = !basePathSchema.safeParse(basePath).success;
  const versionInvalid = !versionSchema.safeParse(version).success;

  return (
    <MotionConfig reducedMotion="user">
    <section aria-label={dictionary.editor.sectionLabel} className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[minmax(320px,520px)_1fr] lg:items-start lg:gap-x-6">
      <div className="min-w-0 space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
      <Reveal className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
        <div className="mb-7 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700">{dictionary.editor.regular.controlsLabel}</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">{dictionary.editor.regular.sourceLabel}</h2>
          </div>
          <button type="button" disabled={isGenerating} onClick={handleRemove} className="rounded-lg px-2 py-1.5 text-xs font-medium text-zinc-500 outline-none transition-colors hover:bg-zinc-100 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-zinc-900 disabled:cursor-not-allowed disabled:opacity-50" aria-label={dictionary.editor.removeFile.replace("{filename}", selectedImage.file.name)}>{dictionary.editor.remove}</button>
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
            <Image src={selectedImage.url} alt={dictionary.editor.selectedLogo} fill unoptimized sizes="56px" className="object-contain p-1" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-xs font-medium text-zinc-800" title={selectedImage.file.name}>{selectedImage.file.name}</p>
            <p className="mt-1 text-xs text-zinc-500">{Math.max(1, Math.round(selectedImage.file.size / 1024))} KB</p>
          </div>
          <label className={`cursor-pointer rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900 ${isGenerating ? "pointer-events-none opacity-50" : ""}`}>
            {dictionary.editor.replace}
            <input type="file" accept="image/png,image/jpeg,image/svg+xml" disabled={isGenerating} className="sr-only" onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                const result = validateImageFile(file);
                if (result.status === "accepted") handleFileSelect(file);
                else if (result.status === "unsupported-type") setReplaceError(dictionary.upload.invalidType);
                else setReplaceError(dictionary.upload.tooLarge);
              }
              event.target.value = "";
            }} />
          </label>
        </div>
        {replaceError && <InlineAlert className="mt-2 text-xs">{replaceError}</InlineAlert>}
        <p className="mt-3 text-xs leading-5 text-zinc-500">{dictionary.editor.regular.description}</p>

        <fieldset disabled={isGenerating} className="mt-6 space-y-6 rounded-xl border border-zinc-100 bg-zinc-50/70 p-4 disabled:opacity-60 sm:p-5">
          <ScalePaddingControls
            scaleId="scale-range"
            paddingId="padding-range"
            scaleLabel={dictionary.editor.regular.scale}
            paddingLabel={dictionary.editor.regular.padding}
            scale={regularSettings.scale}
            padding={regularSettings.padding}
            onScaleChange={(value) => updateRegularSetting("scale", value)}
            onPaddingChange={(value) => updateRegularSetting("padding", value)}
          />

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-zinc-800">{dictionary.editor.regular.background}</legend>
            <div className="flex items-center gap-3">
              <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2" style={{ backgroundColor: regularSettings.background }}>
                <span className="sr-only">{`${dictionary.editor.regular.heading} — ${dictionary.editor.regular.backgroundColor}`}</span>
                <input type="color" value={regularSettings.background} disabled={regularSettings.transparent} onChange={(event) => updateRegularSetting("background", event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
              </label>
              <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">{regularSettings.background}</code>
            </div>
            <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input type="checkbox" checked={regularSettings.transparent} onChange={(event) => updateRegularSetting("transparent", event.target.checked)} className="size-4 rounded border-zinc-300 accent-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900" />
              {dictionary.editor.regular.transparent}
            </label>
          </fieldset>
        </fieldset>
      </Reveal>

      <Reveal delay={0.08} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
        <fieldset disabled={isGenerating} className="space-y-5 text-left disabled:opacity-60">
          <legend className="mb-1 text-sm font-semibold text-zinc-950">{dictionary.editor.output.heading}</legend>
          <div>
            <label htmlFor="output-base-path" className="text-sm font-medium text-zinc-800">{dictionary.editor.output.basePath}</label>
            <input
              id="output-base-path"
              type="text"
              value={basePath}
              aria-invalid={basePathInvalid}
              aria-describedby={basePathInvalid ? "output-base-path-help output-base-path-error" : "output-base-path-help"}
              onChange={(event) => { invalidateGeneration(); setBasePath(event.target.value); }}
              className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
            <p id="output-base-path-help" className="mt-1.5 text-xs text-zinc-500">{dictionary.editor.output.basePathHelp}</p>
            {basePathInvalid && <InlineAlert id="output-base-path-error" className="mt-1.5 text-xs">{dictionary.editor.output.basePathInvalid}</InlineAlert>}
          </div>

          <div>
            <label htmlFor="output-version" className="text-sm font-medium text-zinc-800">{dictionary.editor.output.version}</label>
            <input
              id="output-version"
              type="text"
              value={version}
              aria-invalid={versionInvalid}
              aria-describedby={versionInvalid ? "output-version-help output-version-error" : "output-version-help"}
              onChange={(event) => { invalidateGeneration(); setVersion(event.target.value); }}
              className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            />
            <p id="output-version-help" className="mt-1.5 text-xs text-zinc-500">{dictionary.editor.output.versionHelp}</p>
            {versionInvalid && <InlineAlert id="output-version-error" className="mt-1.5 text-xs">{dictionary.editor.output.versionInvalid}</InlineAlert>}
          </div>

          <div>
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-zinc-700">
              <input type="checkbox" checked={skipMetadataInjection} onChange={(event) => { invalidateGeneration(); setSkipMetadataInjection(event.target.checked); }} className="size-4 rounded border-zinc-300 accent-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900" />
              {dictionary.editor.output.skipMetadataInjection}
            </label>
            <p className="mt-1.5 text-xs leading-5 text-zinc-500">{dictionary.editor.output.skipMetadataInjectionHelp}</p>
          </div>
        </fieldset>

        <div className="mt-8 border-t border-zinc-200 pt-8 text-center">
          <button
            type="button"
            aria-disabled={isGenerating || appNameInvalid || manifestNameInvalid || manifestShortNameInvalid || basePathInvalid || versionInvalid}
            aria-busy={isGenerating}
            onClick={() => {
              if (!isGenerating) handleGenerate();
            }}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 ${isGenerating ? "cursor-not-allowed bg-zinc-700 hover:bg-zinc-700" : ""}`}
          >
            <AnimatePresence initial={false}>
              {isGenerating && (
                <motion.span key="spinner" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" aria-hidden="true" />
              )}
            </AnimatePresence>
            {isGenerating ? dictionary.editor.generating : dictionary.editor.generate}
          </button>
          <p aria-live="polite" className="sr-only">{isGenerating ? dictionary.generation.pendingAnnouncement : ""}</p>
          <p className="mt-3 text-xs text-zinc-500">{dictionary.editor.exportNote}</p>

          {generation.status === "error" && (
            <InlineAlert className="mt-3 text-sm">{generation.message}</InlineAlert>
          )}

        </div>
      </Reveal>
      </div>

      <Reveal delay={0.06} className="min-w-0">
        <div className="mb-5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">{dictionary.editor.liveOutput}</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">{dictionary.editor.previews}</h2>
        </div>
        <PreviewGrid
          regular={regularVariant}
          dark={darkVariant}
          darkControls={{
            copy: dictionary.editor.dark,
            role: dark,
            disabled: isGenerating,
            invalidTypeMessage: dictionary.upload.invalidType,
            tooLargeMessage: dictionary.upload.tooLarge,
            onSelectDedicated: darkHandlers.onSelectDedicated,
            onRevert: darkHandlers.onRevert,
            onSettingsChange: darkHandlers.onSettingsChange,
          }}
          apple={{
            ...appleVariant,
            appName,
            copy: dictionary.editor.apple,
            role: appleIcon,
            disabled: isGenerating,
            invalidTypeMessage: dictionary.upload.invalidType,
            tooLargeMessage: dictionary.upload.tooLarge,
            onSelectDedicated: appleHandlers.onSelectDedicated,
            onRevert: appleHandlers.onRevert,
            onSettingsChange: appleHandlers.onSettingsChange,
            onAppNameChange: (value) => { invalidateGeneration(); setAppName(value); },
            appNameTooLong: appNameInvalid,
          }}
          manifest={{
            ...manifestVariant,
            name: manifestName,
            shortName: manifestShortName,
            backgroundColor: manifestBackgroundColor,
            themeColor: manifestThemeColor,
            copy: dictionary.editor.manifest,
            role: manifestIcon,
            disabled: isGenerating,
            invalidTypeMessage: dictionary.upload.invalidType,
            tooLargeMessage: dictionary.upload.tooLarge,
            onSelectDedicated: manifestHandlers.onSelectDedicated,
            onRevert: manifestHandlers.onRevert,
            onSettingsChange: manifestHandlers.onSettingsChange,
            onNameChange: (value) => { invalidateGeneration(); setManifestName(value); },
            onShortNameChange: (value) => { invalidateGeneration(); setManifestShortName(value); },
            onBackgroundColorChange: (value) => { invalidateGeneration(); setManifestBackgroundColor(value); },
            onThemeColorChange: (value) => { invalidateGeneration(); setManifestThemeColor(value); },
            nameInvalid: manifestNameInvalid,
            shortNameTooLong: manifestShortNameInvalid,
          }}
          dictionary={dictionary.previews}
        />
      </Reveal>
    </section>
    </MotionConfig>
  );
}
