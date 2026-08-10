"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { PreviewGrid } from "@/components/previews/PreviewGrid";
import { ImageDropzone } from "@/components/upload/ImageDropzone";
import { isAcceptedImage } from "@/lib/image/file-validation";
import type { IconSettings } from "@/types/favicon";

type SelectedImage = { file: File; url: string };

const defaultSettings: IconSettings = {
  scale: 100,
  padding: 10,
  background: "#ffffff",
  transparent: false,
};

type RangeControlProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function RangeControl({ label, value, min, max, onChange }: RangeControlProps) {
  const id = `${label.toLowerCase()}-range`;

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

export function EditorShell() {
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
    return <ImageDropzone onFileSelect={handleFileSelect} />;
  }

  return (
    <section aria-label="Favicon editor" className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100/70 shadow-[0_18px_60px_rgba(24,24,27,0.06)]">
      <div className="grid lg:grid-cols-[minmax(280px,0.72fr)_minmax(0,1.28fr)]">
        <div className="border-b border-zinc-200 bg-white p-5 sm:p-7 lg:border-r lg:border-b-0">
          <div className="mb-7 flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-orange-700">Controls</p>
              <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">Source artwork</h2>
            </div>
            <button type="button" onClick={() => setSelectedImage(null)} className="rounded-md px-2 py-1.5 text-xs font-medium text-zinc-500 outline-none transition-colors hover:bg-zinc-100 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-zinc-900" aria-label={`Remove ${selectedImage.file.name}`}>Remove</button>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50 p-3">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-white">
              <Image src={selectedImage.url} alt="Selected logo" fill unoptimized sizes="56px" className="object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs font-medium text-zinc-800" title={selectedImage.file.name}>{selectedImage.file.name}</p>
              <p className="mt-1 text-xs text-zinc-500">{Math.max(1, Math.round(selectedImage.file.size / 1024))} KB</p>
            </div>
            <label className="cursor-pointer rounded-md border border-zinc-300 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 shadow-sm outline-none hover:bg-zinc-50 focus-within:ring-2 focus-within:ring-zinc-900">
              Replace
              <input type="file" accept="image/png,image/jpeg,image/svg+xml" className="sr-only" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file && isAcceptedImage(file)) handleFileSelect(file);
                else if (file) setReplaceError("Choose a PNG, JPEG, or SVG file.");
                event.target.value = "";
              }} />
            </label>
          </div>
          {replaceError && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{replaceError}</p>}

          <div className="mt-8 space-y-7">
            <RangeControl label="Scale" value={settings.scale} min={50} max={150} onChange={(value) => updateSetting("scale", value)} />
            <RangeControl label="Padding" value={settings.padding} min={0} max={30} onChange={(value) => updateSetting("padding", value)} />

            <fieldset>
              <legend className="mb-3 text-sm font-medium text-zinc-800">Background</legend>
              <div className="flex items-center gap-3">
                <label className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-zinc-300 shadow-sm focus-within:ring-2 focus-within:ring-zinc-900 focus-within:ring-offset-2" style={{ backgroundColor: settings.background }}>
                  <span className="sr-only">Background color</span>
                  <input type="color" value={settings.background} disabled={settings.transparent} onChange={(event) => updateSetting("background", event.target.value)} className="absolute -inset-2 size-14 cursor-pointer opacity-0 disabled:cursor-not-allowed" />
                </label>
                <code className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">{settings.background}</code>
              </div>
              <label className="mt-3 flex w-fit cursor-pointer items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" checked={settings.transparent} onChange={(event) => updateSetting("transparent", event.target.checked)} className="size-4 rounded border-zinc-300 accent-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900" />
                Transparent background
              </label>
            </fieldset>
          </div>

          <div className="mt-9 border-t border-zinc-200 pt-6">
            <button type="button" disabled={!selectedImage} onClick={() => console.log({ file: selectedImage.file, settings })} className="w-full rounded-lg bg-zinc-950 px-4 py-3 text-sm font-semibold text-white shadow-sm outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-zinc-300">Generate favicon package</button>
            <p className="mt-3 text-center text-xs text-zinc-500">Next.js export support coming next.</p>
          </div>
        </div>

        <div className="p-5 sm:p-7">
          <div className="mb-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">Live output</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-zinc-950">Previews</h2>
          </div>
          <PreviewGrid imageUrl={selectedImage.url} settings={settings} />
        </div>
      </div>
    </section>
  );
}
