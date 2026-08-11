import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import type { IconSettings } from "@/types/favicon";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Variant = { imageUrl: string; settings: IconSettings };
type PreviewProps = { light: Variant; dark: Variant; dictionary: Dictionary["previews"] };

function Tab({ imageUrl, settings, label, dark, siteTitle }: Variant & { label: string; dark: boolean; siteTitle: string }) {
  return (
    <div className={`overflow-hidden rounded-xl border pt-3 ${dark ? "border-zinc-700 bg-zinc-900" : "border-zinc-200 bg-zinc-100"}`}>
      <div className={`ml-3 flex h-10 max-w-[220px] items-center gap-2 rounded-t-lg border-x border-t px-3 ${dark ? "border-zinc-700 bg-zinc-800" : "border-zinc-200 bg-white"}`}>
        <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-4 shrink-0 rounded-[3px]" />
        <span className={`truncate text-xs font-medium ${dark ? "text-zinc-200" : "text-zinc-700"}`}>{siteTitle}</span>
        <span className={`ml-auto ${dark ? "text-zinc-500" : "text-zinc-400"}`} aria-hidden="true">×</span>
      </div>
      <p className={`sr-only`}>{label}</p>
    </div>
  );
}

export function BrowserTabPreview({ light, dark, dictionary }: PreviewProps) {
  return (
    <section aria-labelledby="browser-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 id="browser-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.browserTab}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">16 px</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-zinc-400">{dictionary.lightSurface}</p>
          <Tab imageUrl={light.imageUrl} settings={light.settings} label={dictionary.lightSurface} dark={false} siteTitle={dictionary.siteTitle} />
        </div>
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-zinc-400">{dictionary.darkSurface}</p>
          <Tab imageUrl={dark.imageUrl} settings={dark.settings} label={dictionary.darkSurface} dark siteTitle={dictionary.siteTitle} />
        </div>
      </div>
    </section>
  );
}
