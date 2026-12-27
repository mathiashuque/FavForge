import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { PreviewSection } from "@/components/previews/PreviewSection";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type Variant = { imageUrl: string; settings: IconSettings };
type PreviewProps = { light: Variant; dark: Variant; dictionary: Dictionary["previews"] };

/** Fixed colors on purpose: this simulates the visitor's browser theme, not FavForge's own. */
function Tab({ imageUrl, settings, dark, siteTitle }: Variant & { dark: boolean; siteTitle: string }) {
  return (
    <div className={`overflow-hidden rounded-lg border pt-3 ${dark ? "border-zinc-700 bg-zinc-950" : "border-zinc-300 bg-zinc-200"}`}>
      <div className={`ml-3 flex h-10 max-w-[220px] items-center gap-2 rounded-t-lg px-3 ${dark ? "bg-zinc-800" : "bg-white"}`}>
        <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-4 shrink-0 rounded-[3px]" />
        <span className={`truncate text-xs font-medium ${dark ? "text-zinc-200" : "text-zinc-700"}`}>{siteTitle}</span>
        <span className={`ml-auto ${dark ? "text-zinc-400" : "text-zinc-500"}`} aria-hidden="true">×</span>
      </div>
      <div aria-hidden="true" className={`h-3 ${dark ? "bg-zinc-800" : "bg-white"}`} />
    </div>
  );
}

export function BrowserTabPreview({ light, dark, dictionary }: PreviewProps) {
  return (
    <PreviewSection titleId="browser-preview-title" title={dictionary.browserTab} aside={<span className="text-xs text-muted">16 px</span>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs text-muted">{dictionary.lightSurface}</p>
          <Tab {...light} dark={false} siteTitle={dictionary.siteTitle} />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted">{dictionary.darkSurface}</p>
          <Tab {...dark} dark siteTitle={dictionary.siteTitle} />
        </div>
      </div>
    </PreviewSection>
  );
}
