"use client";

import { useState } from "react";
import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type IconShape = "rounded" | "circle" | "square";
type PreviewProps = { imageUrl: string; settings: IconSettings; dictionary: Dictionary["previews"] };

const shapes: IconShape[] = ["rounded", "circle", "square"];
const shapeClasses: Record<IconShape, string> = { rounded: "rounded-[22%]", circle: "rounded-full", square: "rounded-none" };

export function MobileIconPreview({ imageUrl, settings, dictionary }: PreviewProps) {
  const [shape, setShape] = useState<IconShape>("rounded");

  return (
    <section aria-labelledby="mobile-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h3 id="mobile-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.mobileIcon}</h3>
        <div className="flex rounded-lg bg-zinc-100 p-1" role="group" aria-label={dictionary.shapeLabel}>
          {shapes.map((option) => (
            <button key={option} type="button" aria-pressed={shape === option} onClick={() => setShape(option)} className={`rounded-md px-2.5 py-1 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-zinc-900 ${shape === option ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-500 hover:text-zinc-900"}`}>{dictionary[option]}</button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-5 rounded-xl bg-zinc-100 p-5">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} alt={dictionary.mobileArtworkAlt} className={`size-20 shrink-0 shadow-lg ${shapeClasses[shape]}`} />
        <div>
          <p className="text-sm font-semibold text-zinc-900">{dictionary.appName}</p>
          <p className="mt-1 text-xs leading-5 text-zinc-500">{dictionary.maskDescription}</p>
        </div>
      </div>
    </section>
  );
}
