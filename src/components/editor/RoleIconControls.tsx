"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckboxField, ColorField, InlineAlert, ScalePaddingControls } from "@/components/editor/fields";
import { buttonClass } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/Disclosure";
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

/** Everything a preview card needs to show and edit its own icon role. */
export type RoleControlProps = {
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Set when a field in this section is invalid. */
  errorLabel?: string;
} & RoleHandlers;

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

type RoleIconFieldsetProps = RoleControlProps & {
  idPrefix: string;
  copy: RoleIconCopy;
  transparentLabel?: string;
  note?: string;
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
  open,
  onOpenChange,
  errorLabel,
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
    <fieldset disabled={disabled} className="mt-6 min-w-0 border-t border-line pt-4 disabled:opacity-60">
      <legend className="sr-only">{copy.heading}</legend>
      <Disclosure
        id={`${idPrefix}-settings`}
        label={copy.heading}
        status={isDedicated ? role.file.name : copy.inherit}
        open={open}
        onOpenChange={onOpenChange}
        errorLabel={errorLabel}
      >
        <p className="text-sm leading-6 text-muted">{copy.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className={`focus-ring-within ${buttonClass("secondary", "sm")}`}>
            {isDedicated ? copy.chooseFile : copy.useDifferent}
            <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => { handleFileInput(event.target.files?.[0]); event.target.value = ""; }} />
          </label>
          {isDedicated && (
            <button type="button" onClick={onRevert} className={buttonClass("quiet", "sm")}>
              {copy.revert}
            </button>
          )}
        </div>
        {fileError && <InlineAlert className="mt-2 text-xs">{fileError}</InlineAlert>}

        <AnimatePresence initial={false}>
          {isDedicated && settings && (
            <motion.div key="dedicated-settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-6 space-y-6">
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
                <legend className="mb-2 text-sm font-medium text-ink">{copy.background}</legend>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <ColorField
                    label={`${copy.heading} — ${copy.backgroundColor}`}
                    value={settings.background}
                    disabled={transparentLabel ? settings.transparent : false}
                    onChange={(value) => onSettingsChange({ background: value })}
                  />
                  {transparentLabel && <CheckboxField label={transparentLabel} checked={settings.transparent} onChange={(checked) => onSettingsChange({ transparent: checked })} />}
                </div>
              </fieldset>
            </motion.div>
          )}
        </AnimatePresence>

        {note && <p className="mt-4 text-xs leading-5 text-muted">{note}</p>}
        {extraFields}
      </Disclosure>
    </fieldset>
  );
}
