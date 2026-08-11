import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { RoleIconFieldset, type RoleHandlers, type RoleState } from "@/components/editor/RoleIconControls";
import type { IconSettings } from "@/types/favicon";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type Variant = { imageUrl: string; settings: IconSettings };

type DarkControlProps = {
  copy: Dictionary["editor"]["dark"];
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
} & RoleHandlers;

type PreviewProps = {
  light: Variant;
  dark: Variant;
  dictionary: Dictionary["previews"];
  darkControls: DarkControlProps;
};

function Result({ imageUrl, settings, dark, dictionary }: Variant & { dark: boolean; dictionary: Dictionary["previews"] }) {
  return (
    <div className={`rounded-xl border p-4 ${dark ? "border-zinc-700 bg-zinc-900" : "border-zinc-200 bg-white"}`}>
      <div className="flex items-center gap-2">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} className="size-6 shrink-0 rounded-full border border-zinc-200" />
        <span className={`text-xs ${dark ? "text-zinc-300" : "text-zinc-700"}`}>{dictionary.domain}</span>
      </div>
      <p className={`mt-2 text-base font-medium ${dark ? "text-blue-300" : "text-blue-800"}`}>{dictionary.siteTitle}</p>
      <p className={`mt-1 text-xs leading-5 ${dark ? "text-zinc-400" : "text-zinc-600"}`}>{dictionary.searchDescription}</p>
    </div>
  );
}

export function SearchResultPreview({ light, dark, dictionary, darkControls }: PreviewProps) {
  return (
    <section aria-labelledby="search-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 id="search-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.searchResult}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">{dictionary.preview}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-zinc-400">{dictionary.lightSurface}</p>
          <Result imageUrl={light.imageUrl} settings={light.settings} dark={false} dictionary={dictionary} />
        </div>
        <div>
          <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-zinc-400">{dictionary.darkSurface}</p>
          <Result imageUrl={dark.imageUrl} settings={dark.settings} dark dictionary={dictionary} />
        </div>
      </div>

      <RoleIconFieldset
        idPrefix="dark"
        copy={darkControls.copy}
        transparentLabel={darkControls.copy.transparent}
        role={darkControls.role}
        disabled={darkControls.disabled}
        invalidTypeMessage={darkControls.invalidTypeMessage}
        tooLargeMessage={darkControls.tooLargeMessage}
        onSelectDedicated={darkControls.onSelectDedicated}
        onRevert={darkControls.onRevert}
        onSettingsChange={darkControls.onSettingsChange}
      />
    </section>
  );
}
