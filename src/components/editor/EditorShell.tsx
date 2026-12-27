"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { flushSync } from "react-dom";
import { motion } from "motion/react";
import { PreviewGrid } from "@/components/previews/PreviewGrid";
import { ImageDropzone } from "@/components/upload/ImageDropzone";
import { Reveal } from "@/components/motion/Reveal";
import { CheckboxField, ColorField, InlineAlert, ScalePaddingControls, TextField } from "@/components/editor/fields";
import type { RoleControlProps, RoleHandlers, RoleState } from "@/components/editor/RoleIconControls";
import { buttonClass } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/Disclosure";
import { PixelLoader } from "@/components/ui/PixelLoader";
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

/** Optional settings start collapsed; the open state lives here so Generate can reveal an invalid field. */
type SectionId = "output" | "dark" | "apple" | "manifest";

const allSectionsClosed: Record<SectionId, boolean> = { output: false, dark: false, apple: false, manifest: false };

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

  const [openSections, setOpenSections] = useState(allSectionsClosed);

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

  function setSectionOpen(section: SectionId, open: boolean) {
    setOpenSections((current) => ({ ...current, [section]: open }));
  }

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
    setOpenSections(allSectionsClosed);
  }

  function updateRegularSetting<Key extends keyof IconSettings>(key: Key, value: IconSettings[Key]) {
    invalidateGeneration();
    setRegularSettings((current) => ({ ...current, [key]: value }));
  }

  function makeRoleHandlers(setRole: (updater: (current: RoleState) => RoleState) => void): RoleHandlers {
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
      const invalidFields: Array<[string, SectionId, boolean]> = [
        ["apple-app-name", "apple", appNameInvalid],
        ["manifest-name", "manifest", manifestNameInvalid],
        ["manifest-short-name", "manifest", manifestShortNameInvalid],
        ["output-base-path", "output", basePathInvalid],
        ["output-version", "output", versionInvalid],
      ];
      const firstInvalid = invalidFields.find(([, , invalid]) => invalid);
      if (firstInvalid) {
        const [fieldId, section] = firstInvalid;
        // A collapsed section is inert, so it has to be open in the DOM before its field can take focus.
        flushSync(() => setSectionOpen(section, true));
        document.getElementById(fieldId)?.focus();
      }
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
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
        <ImageDropzone onFileSelect={handleFileSelect} dictionary={dictionary.upload} />
      </motion.div>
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

  function roleControls(section: SectionId, role: RoleState, handlers: RoleHandlers, hasError = false): RoleControlProps {
    return {
      ...handlers,
      role,
      disabled: isGenerating,
      invalidTypeMessage: dictionary.upload.invalidType,
      tooLargeMessage: dictionary.upload.tooLarge,
      open: openSections[section],
      onOpenChange: (open) => setSectionOpen(section, open),
      errorLabel: hasError ? dictionary.editor.needsAttention : undefined,
    };
  }

  return (
    <section aria-label={dictionary.editor.sectionLabel} className="grid gap-12 lg:grid-cols-[minmax(320px,440px)_1fr] lg:items-start lg:gap-14">
      <Reveal className="min-w-0 rounded-lg border border-line bg-surface lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
        <div className="p-5 sm:p-6">
          <h2 className="sr-only">{dictionary.editor.regular.sourceLabel}</h2>
          <div className="flex items-center gap-4">
            <motion.div
              key={selectedImage.url}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="relative size-14 shrink-0 overflow-hidden rounded-md border border-line bg-white"
            >
              <Image src={selectedImage.url} alt={dictionary.editor.selectedLogo} fill unoptimized sizes="56px" className="object-contain p-1" />
            </motion.div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-medium text-ink" title={selectedImage.file.name}>{selectedImage.file.name}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className={`focus-ring-within ${buttonClass("secondary", "sm")} ${isGenerating ? "pointer-events-none opacity-50" : ""}`}>
                  {dictionary.editor.replace}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml"
                    disabled={isGenerating}
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) {
                        const result = validateImageFile(file);
                        if (result.status === "accepted") handleFileSelect(file);
                        else if (result.status === "unsupported-type") setReplaceError(dictionary.upload.invalidType);
                        else setReplaceError(dictionary.upload.tooLarge);
                      }
                      event.target.value = "";
                    }}
                  />
                </label>
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleRemove}
                  aria-label={dictionary.editor.removeFile.replace("{filename}", selectedImage.file.name)}
                  className={buttonClass("quiet", "sm")}
                >
                  {dictionary.editor.remove}
                </button>
                <span className="ml-auto text-xs text-muted">{Math.max(1, Math.round(selectedImage.file.size / 1024))} KB</span>
              </div>
            </div>
          </div>
          {replaceError && <InlineAlert className="mt-2 text-xs">{replaceError}</InlineAlert>}

          <fieldset disabled={isGenerating} className="mt-7 min-w-0 space-y-6 disabled:opacity-60">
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
              <legend className="mb-2 text-sm font-medium text-ink">{dictionary.editor.regular.background}</legend>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <ColorField
                  label={`${dictionary.editor.regular.heading} — ${dictionary.editor.regular.backgroundColor}`}
                  value={regularSettings.background}
                  disabled={regularSettings.transparent}
                  onChange={(value) => updateRegularSetting("background", value)}
                />
                <CheckboxField label={dictionary.editor.regular.transparent} checked={regularSettings.transparent} onChange={(checked) => updateRegularSetting("transparent", checked)} />
              </div>
            </fieldset>
          </fieldset>

          <fieldset disabled={isGenerating} className="mt-7 min-w-0 border-t border-line pt-4 disabled:opacity-60">
            <legend className="sr-only">{dictionary.editor.output.heading}</legend>
            <Disclosure
              id="output-settings"
              label={dictionary.editor.output.heading}
              status={basePath}
              open={openSections.output}
              onOpenChange={(open) => setSectionOpen("output", open)}
              errorLabel={basePathInvalid || versionInvalid ? dictionary.editor.needsAttention : undefined}
            >
              <div className="space-y-5">
                <TextField
                  id="output-base-path"
                  label={dictionary.editor.output.basePath}
                  value={basePath}
                  help={dictionary.editor.output.basePathHelp}
                  invalid={basePathInvalid}
                  invalidMessage={dictionary.editor.output.basePathInvalid}
                  onChange={(value) => { invalidateGeneration(); setBasePath(value); }}
                />
                <TextField
                  id="output-version"
                  label={dictionary.editor.output.version}
                  value={version}
                  help={dictionary.editor.output.versionHelp}
                  invalid={versionInvalid}
                  invalidMessage={dictionary.editor.output.versionInvalid}
                  onChange={(value) => { invalidateGeneration(); setVersion(value); }}
                />
                <div>
                  <CheckboxField
                    label={dictionary.editor.output.skipMetadataInjection}
                    checked={skipMetadataInjection}
                    onChange={(checked) => { invalidateGeneration(); setSkipMetadataInjection(checked); }}
                  />
                  <p className="mt-1.5 text-xs leading-5 text-muted">{dictionary.editor.output.skipMetadataInjectionHelp}</p>
                </div>
              </div>
            </Disclosure>
          </fieldset>
        </div>

        <div className="rounded-b-lg border-t border-line bg-surface p-5 sm:px-6 lg:sticky lg:bottom-0">
          <button
            type="button"
            aria-disabled={isGenerating || appNameInvalid || manifestNameInvalid || manifestShortNameInvalid || basePathInvalid || versionInvalid}
            aria-busy={isGenerating}
            onClick={() => {
              if (!isGenerating) handleGenerate();
            }}
            className={`w-full ${buttonClass("primary", "lg")} ${isGenerating ? "cursor-wait opacity-80" : ""}`}
          >
            {isGenerating && <PixelLoader />}
            {isGenerating ? dictionary.editor.generating : dictionary.editor.generate}
          </button>
          <p aria-live="polite" className="sr-only">{isGenerating ? dictionary.generation.pendingAnnouncement : ""}</p>
          <p className="mt-3 text-xs leading-5 text-muted">{dictionary.editor.exportNote}</p>
          {generation.status === "error" && <InlineAlert className="mt-3 text-sm">{generation.message}</InlineAlert>}
        </div>
      </Reveal>

      <Reveal delay={0.08} className="min-w-0">
        <h2 className="sr-only">{dictionary.editor.previews}</h2>
        <PreviewGrid
          regular={regularVariant}
          dark={darkVariant}
          darkCopy={dictionary.editor.dark}
          darkControls={roleControls("dark", dark, darkHandlers)}
          apple={{
            ...appleVariant,
            appName,
            copy: dictionary.editor.apple,
            controls: roleControls("apple", appleIcon, appleHandlers, appNameInvalid),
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
            controls: roleControls("manifest", manifestIcon, manifestHandlers, manifestNameInvalid || manifestShortNameInvalid),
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
  );
}
