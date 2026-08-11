import { AppleIconPreview } from "@/components/previews/AppleIconPreview";
import { BrowserTabPreview } from "@/components/previews/BrowserTabPreview";
import { ManifestIconPreview } from "@/components/previews/ManifestIconPreview";
import { SearchResultPreview } from "@/components/previews/SearchResultPreview";
import type { RoleHandlers, RoleState } from "@/components/editor/RoleIconControls";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

type Variant = { imageUrl: string; settings: IconSettings };

type RoleControlProps = {
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
} & RoleHandlers;

type DarkPreviewProps = RoleControlProps & {
  copy: Dictionary["editor"]["dark"];
};

type ApplePreviewProps = Variant &
  RoleControlProps & {
    appName: string;
    copy: Dictionary["editor"]["apple"];
    onAppNameChange: (value: string) => void;
    appNameTooLong: boolean;
  };

type ManifestPreviewProps = Variant &
  RoleControlProps & {
    name: string;
    shortName: string;
    backgroundColor: string;
    themeColor: string;
    copy: Dictionary["editor"]["manifest"];
    onNameChange: (value: string) => void;
    onShortNameChange: (value: string) => void;
    onBackgroundColorChange: (value: string) => void;
    onThemeColorChange: (value: string) => void;
    nameInvalid: boolean;
    shortNameTooLong: boolean;
  };

type PreviewGridProps = {
  regular: Variant;
  dark: Variant;
  darkControls: DarkPreviewProps;
  apple: ApplePreviewProps;
  manifest: ManifestPreviewProps;
  dictionary: Dictionary["previews"];
};

export function PreviewGrid({ regular, dark, darkControls, apple, manifest, dictionary }: PreviewGridProps) {
  return (
    <div className="grid gap-4">
      <BrowserTabPreview light={regular} dark={dark} dictionary={dictionary} />
      <SearchResultPreview light={regular} dark={dark} dictionary={dictionary} darkControls={darkControls} />
      <AppleIconPreview
        imageUrl={apple.imageUrl}
        settings={apple.settings}
        appName={apple.appName}
        dictionary={dictionary}
        copy={apple.copy}
        role={apple.role}
        disabled={apple.disabled}
        invalidTypeMessage={apple.invalidTypeMessage}
        tooLargeMessage={apple.tooLargeMessage}
        onSelectDedicated={apple.onSelectDedicated}
        onRevert={apple.onRevert}
        onSettingsChange={apple.onSettingsChange}
        onAppNameChange={apple.onAppNameChange}
        appNameTooLong={apple.appNameTooLong}
      />
      <ManifestIconPreview
        imageUrl={manifest.imageUrl}
        settings={manifest.settings}
        name={manifest.name}
        shortName={manifest.shortName}
        backgroundColor={manifest.backgroundColor}
        themeColor={manifest.themeColor}
        dictionary={dictionary}
        copy={manifest.copy}
        role={manifest.role}
        disabled={manifest.disabled}
        invalidTypeMessage={manifest.invalidTypeMessage}
        tooLargeMessage={manifest.tooLargeMessage}
        onSelectDedicated={manifest.onSelectDedicated}
        onRevert={manifest.onRevert}
        onSettingsChange={manifest.onSettingsChange}
        onNameChange={manifest.onNameChange}
        onShortNameChange={manifest.onShortNameChange}
        onBackgroundColorChange={manifest.onBackgroundColorChange}
        onThemeColorChange={manifest.onThemeColorChange}
        nameInvalid={manifest.nameInvalid}
        shortNameTooLong={manifest.shortNameTooLong}
      />
    </div>
  );
}
