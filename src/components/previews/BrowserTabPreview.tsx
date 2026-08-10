import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import type { IconSettings } from "@/types/favicon";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type PreviewProps = { imageUrl: string; settings: IconSettings; dictionary: Dictionary["previews"] };

export function BrowserTabPreview({ imageUrl, settings, dictionary }: PreviewProps) {
  return (
    <section aria-labelledby="browser-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 id="browser-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.browserTab}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">16 px</span>
      </div>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 pt-3">
        <div className="ml-3 flex h-10 max-w-[260px] items-center gap-2 rounded-t-lg border-x border-t border-zinc-200 bg-white px-3">
          <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-4 shrink-0 rounded-[3px]" />
          <span className="truncate text-xs font-medium text-zinc-700">{dictionary.siteTitle}</span>
          <span className="ml-auto text-zinc-400" aria-hidden="true">×</span>
        </div>
      </div>
    </section>
  );
}
