import { RoleIconFieldset, type RoleControlProps } from "@/components/editor/RoleIconControls";
import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { PreviewSection } from "@/components/previews/PreviewSection";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type Variant = { imageUrl: string; settings: IconSettings };

type PreviewProps = {
  light: Variant;
  dark: Variant;
  dictionary: Dictionary["previews"];
  darkCopy: Dictionary["editor"]["dark"];
  darkControls: RoleControlProps;
};

/** Fixed colors on purpose: this simulates the visitor's search page, not FavForge's own theme. */
function Result({ imageUrl, settings, dark, dictionary }: Variant & { dark: boolean; dictionary: Dictionary["previews"] }) {
  return (
    <div className={`rounded-lg border p-4 ${dark ? "border-zinc-700 bg-zinc-900" : "border-zinc-300 bg-white"}`}>
      <div className="flex items-center gap-2">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-6 shrink-0 rounded-full border border-zinc-200" />
        <span className={`text-xs ${dark ? "text-zinc-300" : "text-zinc-700"}`}>{dictionary.domain}</span>
      </div>
      <p className={`mt-2 text-base font-medium ${dark ? "text-blue-300" : "text-blue-800"}`}>{dictionary.siteTitle}</p>
      <p className={`mt-1 text-xs leading-5 ${dark ? "text-zinc-400" : "text-zinc-600"}`}>{dictionary.searchDescription}</p>
    </div>
  );
}

export function SearchResultPreview({ light, dark, dictionary, darkCopy, darkControls }: PreviewProps) {
  return (
    <PreviewSection titleId="search-preview-title" title={dictionary.searchResult}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-xs text-muted">{dictionary.lightSurface}</p>
          <Result {...light} dark={false} dictionary={dictionary} />
        </div>
        <div>
          <p className="mb-2 text-xs text-muted">{dictionary.darkSurface}</p>
          <Result {...dark} dark dictionary={dictionary} />
        </div>
      </div>

      <RoleIconFieldset {...darkControls} idPrefix="dark" copy={darkCopy} transparentLabel={darkCopy.transparent} />
    </PreviewSection>
  );
}
