import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import type { IconSettings } from "@/types/favicon";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type PreviewProps = { imageUrl: string; settings: IconSettings; dictionary: Dictionary["previews"] };

export function SearchResultPreview({ imageUrl, settings, dictionary }: PreviewProps) {
  return (
    <section aria-labelledby="search-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 id="search-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.searchResult}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">{dictionary.preview}</span>
      </div>
      <div className="max-w-lg">
        <div className="flex items-center gap-2">
          <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-7 shrink-0 rounded-full border border-zinc-200" />
          <span className="text-xs text-zinc-700">{dictionary.domain}</span>
        </div>
        <p className="mt-3 text-lg font-medium text-blue-800">{dictionary.siteTitle}</p>
        <p className="mt-1 text-sm leading-5 text-zinc-600">{dictionary.searchDescription}</p>
      </div>
    </section>
  );
}
