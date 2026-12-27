"use client";

import type { CSSProperties, ReactNode } from "react";
import { motion } from "motion/react";

/** A restrained, opacity-only entrance for validation and status text — no positional motion to gate behind reduced-motion. */
export function InlineAlert({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <motion.p id={id} role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className={`font-medium text-bad ${className ?? ""}`}>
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
  onChange: (value: number) => void;
};

/** Compact, fixed-width control: the track stays short and precise on medium/large screens instead of spanning a wide card. */
function RangeControl({ id, label, value, min, max, onChange }: RangeControlProps) {
  const fill = { "--fill": `${((value - min) / (max - min)) * 100}%` } as CSSProperties;
  return (
    <div className="w-full sm:w-44">
      <div className="mb-1 flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
        <output htmlFor={id} className="text-sm tabular-nums text-muted">{value}%</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={1} value={value} onChange={(event) => onChange(Number(event.target.value))} className="range w-full" style={fill} />
    </div>
  );
}

type ScalePaddingControlsProps = {
  scaleId: string;
  paddingId: string;
  scaleLabel: string;
  paddingLabel: string;
  scale: number;
  padding: number;
  onScaleChange: (value: number) => void;
  onPaddingChange: (value: number) => void;
};

/** Pairs the scale and padding controls into one compact, responsive cluster shared by every icon role. */
export function ScalePaddingControls({ scaleId, paddingId, scaleLabel, paddingLabel, scale, padding, onScaleChange, onPaddingChange }: ScalePaddingControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-5 sm:flex sm:flex-wrap sm:gap-8">
      <RangeControl id={scaleId} label={scaleLabel} value={scale} min={50} max={150} onChange={onScaleChange} />
      <RangeControl id={paddingId} label={paddingLabel} value={padding} min={0} max={30} onChange={onPaddingChange} />
    </div>
  );
}

/** Color swatch that opens the native picker, next to its hex value. */
export function ColorField({ id, label, value, disabled, onChange }: { id?: string; label: string; value: string; disabled?: boolean; onChange: (value: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <label
        className={`focus-ring-within relative size-9 shrink-0 overflow-hidden rounded-md border border-edge transition-opacity ${disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}
        style={{ backgroundColor: value }}
      >
        <span className="sr-only">{label}</span>
        <input id={id} type="color" value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
      </label>
      <code className="font-mono text-xs text-muted">{value}</code>
    </div>
  );
}

export function CheckboxField({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-ink">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="size-4 cursor-pointer accent-ember" />
      {label}
    </label>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  help?: string;
  invalid: boolean;
  invalidMessage: string;
  maxLength?: number;
  onChange: (value: string) => void;
};

export function TextField({ id, label, value, help, invalid, invalidMessage, maxLength, onChange }: TextFieldProps) {
  const describedBy = [help && `${id}-help`, invalid && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-ink">{label}</label>
      <input
        id={id}
        type="text"
        value={value}
        maxLength={maxLength}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1.5 w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink transition-colors ${invalid ? "border-bad" : "border-edge hover:border-ink"}`}
      />
      {help && <p id={`${id}-help`} className="mt-1.5 text-xs leading-5 text-muted">{help}</p>}
      {invalid && <InlineAlert id={`${id}-error`} className="mt-1.5 text-xs">{invalidMessage}</InlineAlert>}
    </div>
  );
}
