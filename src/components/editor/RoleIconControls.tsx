"use client";

import { useState, type ReactNode } from "react";
import { validateImageFile } from "@/lib/image/file-validation";
import type { IconSettings } from "@/types/favicon";

/** An optional per-role icon: inherits the regular icon's source and settings, or supplies its own file/settings. */
export type RoleState = { mode: "inherit" } | { mode: "dedicated"; file: File; url: string; settings: IconSettings };

export const MAX_NAME_LENGTH = 60;
export const MAX_SHORT_NAME_LENGTH = 30;

export type RoleHandlers = {
  onSelectDedicated: (file: File) => void;
  onRevert: () => void;
  onSettingsChange: (update: Partial<IconSettings>) => void;
};

type RangeControlProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function RangeControl({ id, label, value, min, max, disabled, onChange }: RangeControlProps) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-zinc-800">{label}</label>
        <output htmlFor={id} className="min-w-12 rounded-md bg-zinc-100 px-2 py-1 text-center font-mono text-xs text-zinc-700">{value}%</output>
      </div>
      <input id={id} type="range" min={min} max={max} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} className="h-2 w-full cursor-pointer accent-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4" />
      <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-400" aria-hidden="true"><span>{min}%</span><span>{max}%</span></div>
    </div>
  );
}

export type RoleIconCopy = {
  heading: string;
  description: string;
  inherit: string;
  useDifferent: string;
  chooseFile: string;
  revert: string;
  scale: string;
  padding: string;
  background: string;
  backgroundColor: string;
};

type RoleIconFieldsetProps = {
  idPrefix: string;
  copy: RoleIconCopy;
  transparentLabel?: string;
  note?: string;
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
  onSelectDedicated: (file: File) => void;
  onRevert: () => void;
  onSettingsChange: (update: Partial<IconSettings>) => void;
  extraFields?: ReactNode;
};

export function RoleIconFieldset({
  idPrefix,
  copy,
  transparentLabel,
  note,
  role,
  disabled,
  invalidTypeMessage,
  tooLargeMessage,
  onSelectDedicated,
  onRevert,
  onSettingsChange,
  extraFields,
}: RoleIconFieldsetProps) {
  const [fileError, setFileError] = useState<string | null>(null);

  function handleFileInput(file: File | undefined) {
    if (!file) return;
    const result = validateImageFile(file);
    if (result.status === "unsupported-type") {
      setFileError(invalidTypeMessage);
      return;
    }
    if (result.status === "too-large") {
      setFileError(tooLargeMessage);
      return;
    }
    setFileError(null);
    onSelectDedicated(file);
  }

  const isDedicated = role.mode === "dedicated";
  const settings = isDedicated ? role.settings : undefined;

  return (
    <fieldset disabled={disabled} className="border-t border-zinc-200 pt-6 disabled:opacity-60">
      <legend className="sr-only">{copy.heading}</legend>
      <h3 className="text-sm font-semibold text-zinc-950">{copy.heading}</h3>
      <p className="mt-1 text-xs leading-5 text-zinc-500">{copy.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isDedicated ? (
          <>
            <span className="truncate rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-700" title={role.file.name}>{role.file.name}</span>
            <label className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              {copy.chooseFile}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => { handleFileInput(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
            <button type="button" onClick={onRevert} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-zinc-600 outline-none transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-zinc-900">
              {copy.revert}
            </button>
          </>
        ) : (
          <>
            <span className="rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-600">{copy.inherit}</span>
            <label className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              {copy.useDifferent}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => { handleFileInput(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
          </>
        )}
      </div>
      {fileError && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{fileError}</p>}

      {isDedicated && settings && (
        <div className="mt-6 space-y-6">
          <RangeControl id={`${idPrefix}-scale`} label={copy.scale} value={settings.scale} min={50} max={150} onChange={(value) => onSettingsChange({ scale: value })} />
          <RangeControl id={`${idPrefix}-padding`} label={copy.padding} value={settings.padding} min={0} max={30} onChange={(value) => onSettingsChange({ padding: value })} />

          <fieldset>
            <legend className="mb-3 text-sm font-medium text-zinc-800">{copy.background}</legend>
            <div className="flex items-center gap-3">
              <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2" style={{ backgroundColor: settings.background }}>
                <span className="sr-only">{`${copy.heading} — ${copy.backgroundColor}`}</span>
                <input type="color" value={settings.background} disabled={transparentLabel ? settings.transparent : false} onChange={(event) => onSettingsChange({ background: event.target.value })} className="absolute -inset-2 size-14 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
              </label>
              <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">{settings.background}</code>
            </div>
            {transparentLabel && (
              <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={settings.transparent} onChange={(event) => onSettingsChange({ transparent: event.target.checked })} className="size-4 rounded border-zinc-300 accent-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900" />
                {transparentLabel}
              </label>
            )}
          </fieldset>
        </div>
      )}

      {note && <p className="mt-4 text-xs leading-5 text-zinc-500">{note}</p>}
      {extraFields}
    </fieldset>
  );
}
