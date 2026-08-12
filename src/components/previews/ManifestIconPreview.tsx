"use client";

import { useState } from "react";
import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { InlineHelp } from "@/components/editor/InlineHelp";
import { InlineAlert, MAX_NAME_LENGTH, MAX_SHORT_NAME_LENGTH, RoleIconFieldset, type RoleHandlers, type RoleState } from "@/components/editor/RoleIconControls";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type IconShape = "rounded" | "circle" | "square";

type PreviewProps = {
  imageUrl: string;
  settings: IconSettings;
  name: string;
  shortName: string;
  backgroundColor: string;
  themeColor: string;
  dictionary: Dictionary["previews"];
  copy: Dictionary["editor"]["manifest"];
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
  onNameChange: (value: string) => void;
  onShortNameChange: (value: string) => void;
  onBackgroundColorChange: (value: string) => void;
  onThemeColorChange: (value: string) => void;
  nameInvalid: boolean;
  shortNameTooLong: boolean;
} & RoleHandlers;

const shapes: IconShape[] = ["rounded", "circle", "square"];
const shapeClasses: Record<IconShape, string> = { rounded: "rounded-[22%]", circle: "rounded-full", square: "rounded-none" };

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
  role,
  disabled,
  invalidTypeMessage,
  tooLargeMessage,
  onSelectDedicated,
  onRevert,
  onSettingsChange,
  onNameChange,
  onShortNameChange,
  onBackgroundColorChange,
  onThemeColorChange,
  nameInvalid,
  shortNameTooLong,
}: PreviewProps) {
  const [shape, setShape] = useState<IconShape>("rounded");

  return (
    <section aria-labelledby="android-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 id="android-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.android.heading}</h3>
        <div className="flex rounded-lg bg-zinc-100 p-1" role="group" aria-label={dictionary.shapeLabel}>
          {shapes.map((option) => (
            <button key={option} type="button" aria-pressed={shape === option} onClick={() => setShape(option)} className={`rounded-md px-2.5 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900 ${shape === option ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-500 hover:text-zinc-900"}`}>{dictionary[option]}</button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-5 rounded-xl bg-zinc-100 p-5">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} alt={dictionary.android.artworkAlt} className={`size-20 shrink-0 shadow-lg ${shapeClasses[shape]}`} />
        <div>
          <p className="text-sm font-semibold text-zinc-900">{name || dictionary.siteTitle}</p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">{dictionary.maskDescription}</p>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-zinc-100 p-5">
        <p className="mb-3 text-[10px] font-medium uppercase tracking-wide text-zinc-400">{dictionary.android.maskableLabel}</p>
        <div className="flex items-center gap-5">
          <span className="relative block size-20 shrink-0 overflow-hidden rounded-full shadow-lg ring-2 ring-dashed ring-zinc-300">
            <PreviewArtwork imageUrl={imageUrl} settings={opaqueSettings(settings)} alt={dictionary.android.artworkAlt} className="size-full" />
          </span>
          <p className="max-w-[12rem] text-xs leading-5 text-zinc-500">{dictionary.android.safeArea}</p>
        </div>
      </div>

      <RoleIconFieldset
        idPrefix="manifest"
        copy={copy}
        transparentLabel={copy.transparent}
        note={copy.maskableNote}
        role={role}
        disabled={disabled}
        invalidTypeMessage={invalidTypeMessage}
        tooLargeMessage={tooLargeMessage}
        onSelectDedicated={onSelectDedicated}
        onRevert={onRevert}
        onSettingsChange={onSettingsChange}
        extraFields={
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="manifest-name" className="text-sm font-medium text-zinc-800">{copy.name}</label>
              <input
                id="manifest-name"
                type="text"
                value={name}
                aria-invalid={nameInvalid}
                aria-describedby={nameInvalid ? "manifest-name-error" : undefined}
                disabled={disabled}
                onChange={(event) => onNameChange(event.target.value)}
                className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                maxLength={MAX_NAME_LENGTH + 20}
              />
              {nameInvalid && <InlineAlert id="manifest-name-error" className="mt-1.5 text-xs">{copy.nameInvalid}</InlineAlert>}
            </div>
            <div>
              <label htmlFor="manifest-short-name" className="text-sm font-medium text-zinc-800">{copy.shortName}</label>
              <input
                id="manifest-short-name"
                type="text"
                value={shortName}
                aria-invalid={shortNameTooLong}
                aria-describedby={shortNameTooLong ? "manifest-short-name-help manifest-short-name-error" : "manifest-short-name-help"}
                disabled={disabled}
                onChange={(event) => onShortNameChange(event.target.value)}
                className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
                maxLength={MAX_SHORT_NAME_LENGTH + 20}
              />
              <p id="manifest-short-name-help" className="mt-1.5 text-xs text-zinc-500">{copy.shortNameHelp}</p>
              {shortNameTooLong && <InlineAlert id="manifest-short-name-error" className="mt-1.5 text-xs">{copy.shortNameInvalid}</InlineAlert>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="flex items-center gap-1.5">
                  <label htmlFor="manifest-background-color" className="text-sm font-medium text-zinc-800">{copy.manifestBackgroundColor}</label>
                  <InlineHelp id="manifest-background-color-help" label={copy.backgroundColorHelpLabel}>{copy.backgroundColorHelpText}</InlineHelp>
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm" style={{ backgroundColor }}>
                    <span className="sr-only">{copy.manifestBackgroundColor}</span>
                    <input id="manifest-background-color" type="color" value={backgroundColor} disabled={disabled} onChange={(event) => onBackgroundColorChange(event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0" />
                  </label>
                  <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-2 text-xs text-zinc-700">{backgroundColor}</code>
                </div>
              </div>
              <div>
                <span className="flex items-center gap-1.5">
                  <label htmlFor="manifest-theme-color" className="text-sm font-medium text-zinc-800">{copy.themeColor}</label>
                  <InlineHelp id="manifest-theme-color-help" label={copy.themeColorHelpLabel}>{copy.themeColorHelpText}</InlineHelp>
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm" style={{ backgroundColor: themeColor }}>
                    <span className="sr-only">{copy.themeColor}</span>
                    <input id="manifest-theme-color" type="color" value={themeColor} disabled={disabled} onChange={(event) => onThemeColorChange(event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0" />
                  </label>
                  <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-2 text-xs text-zinc-700">{themeColor}</code>
                </div>
              </div>
            </div>
          </div>
        }
      />
    </section>
  );
}
