import { BrowserTabPreview } from "@/components/previews/BrowserTabPreview";
import { MobileIconPreview } from "@/components/previews/MobileIconPreview";
import { SearchResultPreview } from "@/components/previews/SearchResultPreview";
import type { IconSettings } from "@/types/favicon";

type PreviewGridProps = { imageUrl: string; settings: IconSettings };

export function PreviewGrid({ imageUrl, settings }: PreviewGridProps) {
  return (
    <div className="grid gap-4">
      <BrowserTabPreview imageUrl={imageUrl} settings={settings} />
      <SearchResultPreview imageUrl={imageUrl} settings={settings} />
      <MobileIconPreview imageUrl={imageUrl} settings={settings} />
    </div>
  );
}
