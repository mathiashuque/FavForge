import { BrowserTabPreview } from "@/components/previews/BrowserTabPreview";
import { MobileIconPreview } from "@/components/previews/MobileIconPreview";
import { SearchResultPreview } from "@/components/previews/SearchResultPreview";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type PreviewGridProps = { imageUrl: string; settings: IconSettings; dictionary: Dictionary["previews"] };

export function PreviewGrid({ imageUrl, settings, dictionary }: PreviewGridProps) {
  return (
    <div className="grid gap-4">
      <BrowserTabPreview imageUrl={imageUrl} settings={settings} dictionary={dictionary} />
      <SearchResultPreview imageUrl={imageUrl} settings={settings} dictionary={dictionary} />
      <MobileIconPreview imageUrl={imageUrl} settings={settings} dictionary={dictionary} />
    </div>
  );
}
