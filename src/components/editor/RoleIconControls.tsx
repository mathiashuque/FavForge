"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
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

/** A restrained, opacity-only entrance for validation and status text — no positional motion to gate behind reduced-motion. */
export function InlineAlert({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <motion.p id={id} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className={`font-medium text-red-700 ${className ?? ""}`}>
      {children}
    </motion.p>
  );
}

type RangeControlProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

/** Compact, fixed-width control: the track stays short and precise on medium/large screens instead of spanning a wide card. */
export function RangeControl({ id, label, value, min, max, disabled, onChange }: RangeControlProps) {
  return (
    <div className="w-full sm:w-44">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-zinc-800">{label}</label>
        <output htmlFor={id} className="min-w-11 rounded-md bg-zinc-100 px-2 py-0.5 text-center font-mono text-xs tabular-nums text-zinc-700">{value}%</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} className="h-1.5 w-full cursor-pointer accent-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4" />
      <div className="mt-1.5 flex justify-between font-mono text-[10px] text-zinc-400" aria-hidden="true"><span>{min}%</span><span>{max}%</span></div>
    </div>
  );
}

/** Pairs the scale and padding controls into one compact, responsive cluster shared by every icon role. */
export function ScalePaddingControls({
  scaleId,
  paddingId,
  scaleLabel,
  paddingLabel,
  scale,
  padding,
  onScaleChange,
  onPaddingChange,
}: {
  scaleId: string;
  paddingId: string;
  scaleLabel: string;
  paddingLabel: string;
  scale: number;
  padding: number;
  onScaleChange: (value: number) => void;
  onPaddingChange: (value: number) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:flex sm:flex-wrap sm:gap-10">
      <RangeControl id={scaleId} label={scaleLabel} value={scale} min={50} max={150} onChange={onScaleChange} />
      <RangeControl id={paddingId} label={paddingLabel} value={padding} min={0} max={30} onChange={onPaddingChange} />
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
      <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{copy.heading}</h3>
      <p className="mt-1 text-xs leading-5 text-zinc-500">{copy.description}</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {isDedicated ? (
          <>
            <span className="truncate rounded-lg bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-700" title={role.file.name}>{role.file.name}</span>
            <label className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              {copy.chooseFile}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => { handleFileInput(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
            <button type="button" onClick={onRevert} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-zinc-600 outline-none transition-colors hover:bg-zinc-100 hover:text-zinc-950 focus-visible:ring-2 focus-visible:ring-zinc-900">
              {copy.revert}
            </button>
          </>
        ) : (
          <>
            <span className="rounded-lg bg-zinc-100 px-2.5 py-1.5 text-xs font-medium text-zinc-600">{copy.inherit}</span>
            <label className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              {copy.useDifferent}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => { handleFileInput(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
          </>
        )}
      </div>
      {fileError && <InlineAlert className="mt-2 text-xs">{fileError}</InlineAlert>}

      <AnimatePresence initial={false}>
        {isDedicated && settings && (
          <motion.div key="dedicated-settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-5 space-y-6 rounded-xl border border-zinc-100 bg-zinc-50/70 p-4 sm:p-5">
            <ScalePaddingControls
              scaleId={`${idPrefix}-scale`}
              paddingId={`${idPrefix}-padding`}
              scaleLabel={copy.scale}
              paddingLabel={copy.padding}
              scale={settings.scale}
              padding={settings.padding}
              onScaleChange={(value) => onSettingsChange({ scale: value })}
              onPaddingChange={(value) => onSettingsChange({ padding: value })}
            />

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
          </motion.div>
        )}
      </AnimatePresence>

      {note && <p className="mt-4 text-xs leading-5 text-zinc-500">{note}</p>}
      {extraFields}
    </fieldset>
  );
}
