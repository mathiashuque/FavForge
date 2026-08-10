"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, MotionConfig } from "motion/react";
import { PreviewGrid } from "@/components/previews/PreviewGrid";
import { ImageDropzone } from "@/components/upload/ImageDropzone";
import { isAcceptedImage } from "@/lib/image/file-validation";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type SelectedImage = { file: File; url: string };

const defaultSettings: IconSettings = {
  scale: 100,
  padding: 10,
  background: "#ffffff",
  transparent: false,
};

type RangeControlProps = {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function RangeControl({ id, label, value, min, max, onChange }: RangeControlProps) {
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <label htmlFor={id} className="text-sm font-medium text-zinc-800">{label}</label>
        <output htmlFor={id} className="min-w-12 rounded-md bg-zinc-100 px-2 py-1 text-center font-mono text-xs text-zinc-700">{value}%</output>
      </div>
      <input id={id} type="range" min={min} max={max} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-2 w-full cursor-pointer accent-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-4" />
      <div className="mt-2 flex justify-between font-mono text-[10px] text-zinc-400" aria-hidden="true"><span>{min}%</span><span>{max}%</span></div>
    </div>
  );
}

type EditorShellProps = { dictionary: Dictionary };

export function EditorShell({ dictionary }: EditorShellProps) {
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [settings, setSettings] = useState<IconSettings>(defaultSettings);
  const [replaceError, setReplaceError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (selectedImage) URL.revokeObjectURL(selectedImage.url);
    };
  }, [selectedImage]);

  function handleFileSelect(file: File) {
    setReplaceError(null);
    setSelectedImage({ file, url: URL.createObjectURL(file) });
  }

  function updateSetting<Key extends keyof IconSettings>(key: Key, value: IconSettings[Key]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  if (!selectedImage) {
    return (
      <MotionConfig reducedMotion="user">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          <ImageDropzone onFileSelect={handleFileSelect} dictionary={dictionary.upload} />
        </motion.div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }} aria-label={dictionary.editor.sectionLabel} className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100/70 shadow-[0_18px_60px_rgba(24,24,27,0.06)]">
      <div className="grid lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)]">
        <div className="border-b border-zinc-200 bg-white p-5 sm:p-7 lg:border-r lg:border-b-0">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700">{dictionary.editor.controls}</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">{dictionary.editor.sourceArtwork}</h2>
            </div>
            <button type="button" onClick={() => setSelectedImage(null)} className="rounded-md px-2 py-1.5 text-xs font-medium text-zinc-500 outline-none transition-colors hover:bg-zinc-100 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-zinc-900" aria-label={dictionary.editor.removeFile.replace("{filename}", selectedImage.file.name)}>{dictionary.editor.remove}</button>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
              <Image src={selectedImage.url} alt={dictionary.editor.selectedLogo} fill unoptimized sizes="56px" className="object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-medium text-zinc-800" title={selectedImage.file.name}>{selectedImage.file.name}</p>
              <p className="mt-1 text-xs text-zinc-500">{Math.max(1, Math.round(selectedImage.file.size / 1024))} KB</p>
            </div>
            <label className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              {dictionary.editor.replace}
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file && isAcceptedImage(file)) handleFileSelect(file);
                else if (file) setReplaceError(dictionary.upload.invalidType);
                event.target.value = "";
              }} />
            </label>
          </div>
          {replaceError && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{replaceError}</p>}

          <div className="mt-8 space-y-7">
            <RangeControl id="scale-range" label={dictionary.editor.scale} value={settings.scale} min={50} max={150} onChange={(value) => updateSetting("scale", value)} />
            <RangeControl id="padding-range" label={dictionary.editor.padding} value={settings.padding} min={0} max={30} onChange={(value) => updateSetting("padding", value)} />

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-zinc-800">{dictionary.editor.background}</legend>
              <div className="flex items-center gap-3">
                <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2" style={{ backgroundColor: settings.background }}>
                  <span className="sr-only">{dictionary.editor.backgroundColor}</span>
                  <input type="color" value={settings.background} disabled={settings.transparent} onChange={(event) => updateSetting("background", event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
                </label>
                <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">{settings.background}</code>
              </div>
              <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={settings.transparent} onChange={(event) => updateSetting("transparent", event.target.checked)} className="size-4 rounded border-zinc-300 accent-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900" />
                {dictionary.editor.transparent}
              </label>
            </fieldset>
          </div>

          <div className="mt-9 border-t border-zinc-200 pt-6">
            <button type="button" disabled={!selectedImage} onClick={() => console.log({ file: selectedImage.file, settings })} className="w-full rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-300">{dictionary.editor.generate}</button>
            <p className="mt-3 text-center text-xs text-zinc-500">{dictionary.editor.exportNote}</p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="mb-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">{dictionary.editor.liveOutput}</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">{dictionary.editor.previews}</h2>
          </div>
          <PreviewGrid imageUrl={selectedImage.url} settings={settings} dictionary={dictionary.previews} />
        </div>
      </div>
    </motion.section>
    </MotionConfig>
  );
}
