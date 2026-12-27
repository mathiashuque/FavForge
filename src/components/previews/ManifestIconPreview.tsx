"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ColorField, TextField } from "@/components/editor/fields";
import { InlineHelp } from "@/components/editor/InlineHelp";
import { MAX_NAME_LENGTH, MAX_SHORT_NAME_LENGTH, RoleIconFieldset, type RoleControlProps } from "@/components/editor/RoleIconControls";
import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { PreviewSection } from "@/components/previews/PreviewSection";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type IconShape = "rounded" | "circle" | "square";

export type ManifestIconPreviewProps = {
  imageUrl: string;
  settings: IconSettings;
  name: string;
  shortName: string;
  backgroundColor: string;
  themeColor: string;
  copy: Dictionary["editor"]["manifest"];
  controls: RoleControlProps;
  onNameChange: (value: string) => void;
  onShortNameChange: (value: string) => void;
  onBackgroundColorChange: (value: string) => void;
  onThemeColorChange: (value: string) => void;
  nameInvalid: boolean;
  shortNameTooLong: boolean;
};

const shapes: IconShape[] = ["rounded", "circle", "square"];
const shapeClasses: Record<IconShape, string> = { rounded: "rounded-[22%]", circle: "rounded-[50%]", square: "rounded-[0%]" };

/** Maskable icons render with an opaque, safe-area background regardless of the transparent setting. */
const opaqueSettings = (settings: IconSettings): IconSettings => ({ ...settings, transparent: false });

export function ManifestIconPreview({
  imageUrl,
  settings,
  name,
  shortName,
  backgroundColor,
  themeColor,
  dictionary,
  copy,
  controls,
  onNameChange,
  onShortNameChange,
  onBackgroundColorChange,
  onThemeColorChange,
  nameInvalid,
  shortNameTooLong,
}: ManifestIconPreviewProps & { dictionary: Dictionary["previews"] }) {
  const [shape, setShape] = useState<IconShape>("rounded");

  return (
    <PreviewSection
      titleId="android-preview-title"
      title={dictionary.android.heading}
      aside={
        <div className="flex rounded-md bg-sunken p-0.5" role="group" aria-label={dictionary.shapeLabel}>
          {shapes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={shape === option}
              onClick={() => setShape(option)}
              className={`relative cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${shape === option ? "text-ink" : "text-muted hover:text-ink"}`}
            >
              {shape === option && <motion.span layoutId="icon-shape" transition={{ duration: 0.2 }} className="absolute inset-0 rounded-md bg-surface ring-1 ring-edge" />}
              <span className="relative">{dictionary[option]}</span>
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-lg bg-sunken p-5">
          <PreviewArtwork imageUrl={imageUrl} settings={settings} alt={dictionary.android.artworkAlt} className={`size-20 shrink-0 transition-[border-radius] duration-300 ${shapeClasses[shape]}`} />
          <div className="min-w-0">
            <p className="text-sm font-medium break-words text-ink">{name || dictionary.siteTitle}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{dictionary.maskDescription}</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-lg bg-sunken p-5">
          <span className="relative block size-20 shrink-0 overflow-hidden rounded-full outline-2 outline-offset-2 outline-edge outline-dashed">
            <PreviewArtwork imageUrl={imageUrl} settings={opaqueSettings(settings)} alt={dictionary.android.artworkAlt} className="size-full" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">{dictionary.android.maskableLabel}</p>
            <p className="mt-1 text-xs leading-5 text-muted">{dictionary.android.safeArea}</p>
          </div>
        </div>
      </div>

      <RoleIconFieldset
        {...controls}
        idPrefix="manifest"
        copy={copy}
        transparentLabel={copy.transparent}
        note={copy.maskableNote}
        extraFields={
          <div className="mt-5 space-y-5">
            <TextField
              id="manifest-name"
              label={copy.name}
              value={name}
              invalid={nameInvalid}
              invalidMessage={copy.nameInvalid}
              maxLength={MAX_NAME_LENGTH + 20}
              onChange={onNameChange}
            />
            <TextField
              id="manifest-short-name"
              label={copy.shortName}
              value={shortName}
              help={copy.shortNameHelp}
              invalid={shortNameTooLong}
              invalidMessage={copy.shortNameInvalid}
              maxLength={MAX_SHORT_NAME_LENGTH + 20}
              onChange={onShortNameChange}
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="mb-2 flex items-center gap-1.5">
                  <label htmlFor="manifest-background-color" className="text-sm font-medium text-ink">{copy.manifestBackgroundColor}</label>
                  <InlineHelp id="manifest-background-color-help" label={copy.backgroundColorHelpLabel}>{copy.backgroundColorHelpText}</InlineHelp>
                </span>
                <ColorField id="manifest-background-color" label={copy.manifestBackgroundColor} value={backgroundColor} onChange={onBackgroundColorChange} />
              </div>
              <div>
                <span className="mb-2 flex items-center gap-1.5">
                  <label htmlFor="manifest-theme-color" className="text-sm font-medium text-ink">{copy.themeColor}</label>
                  <InlineHelp id="manifest-theme-color-help" label={copy.themeColorHelpLabel}>{copy.themeColorHelpText}</InlineHelp>
                </span>
                <ColorField id="manifest-theme-color" label={copy.themeColor} value={themeColor} onChange={onThemeColorChange} />
              </div>
            </div>
          </div>
        }
      />
    </PreviewSection>
  );
}
