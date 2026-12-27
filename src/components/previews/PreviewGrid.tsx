import type { RoleControlProps } from "@/components/editor/RoleIconControls";
import { AppleIconPreview, type AppleIconPreviewProps } from "@/components/previews/AppleIconPreview";
import { BrowserTabPreview } from "@/components/previews/BrowserTabPreview";
import { ManifestIconPreview, type ManifestIconPreviewProps } from "@/components/previews/ManifestIconPreview";
import { SearchResultPreview } from "@/components/previews/SearchResultPreview";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type Variant = { imageUrl: string; settings: IconSettings };

type PreviewGridProps = {
  regular: Variant;
  dark: Variant;
  darkCopy: Dictionary["editor"]["dark"];
  darkControls: RoleControlProps;
  apple: AppleIconPreviewProps;
  manifest: ManifestIconPreviewProps;
  dictionary: Dictionary["previews"];
};

export function PreviewGrid({ regular, dark, darkCopy, darkControls, apple, manifest, dictionary }: PreviewGridProps) {
  return (
    <div>
      <BrowserTabPreview light={regular} dark={dark} dictionary={dictionary} />
      <SearchResultPreview light={regular} dark={dark} dictionary={dictionary} darkCopy={darkCopy} darkControls={darkControls} />
      <AppleIconPreview {...apple} dictionary={dictionary} />
      <ManifestIconPreview {...manifest} dictionary={dictionary} />
    </div>
  );
}
