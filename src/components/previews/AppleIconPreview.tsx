import { TextField } from "@/components/editor/fields";
import { MAX_NAME_LENGTH, RoleIconFieldset, type RoleControlProps } from "@/components/editor/RoleIconControls";
import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { PreviewSection } from "@/components/previews/PreviewSection";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { IconSettings } from "@/types/favicon";

export type AppleIconPreviewProps = {
  imageUrl: string;
  settings: IconSettings;
  appName: string;
  copy: Dictionary["editor"]["apple"];
  controls: RoleControlProps;
  onAppNameChange: (value: string) => void;
  appNameTooLong: boolean;
};

export function AppleIconPreview({
  imageUrl,
  settings,
  appName,
  dictionary,
  copy,
  controls,
  onAppNameChange,
  appNameTooLong,
}: AppleIconPreviewProps & { dictionary: Dictionary["previews"] }) {
  return (
    <PreviewSection titleId="ios-preview-title" title={dictionary.ios.heading} aside={<span className="text-xs text-muted">{dictionary.ios.homeLabel}</span>}>
      <div className="flex items-center gap-5 rounded-lg bg-sunken p-5">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} alt={dictionary.ios.artworkAlt} className="size-20 shrink-0 rounded-[22%]" />
        <p className="min-w-0 truncate text-sm font-medium text-ink">{appName || dictionary.siteTitle}</p>
      </div>

      <RoleIconFieldset
        {...controls}
        idPrefix="apple"
        copy={copy}
        note={copy.opaqueNote}
        extraFields={
          <div className="mt-5">
            <TextField
              id="apple-app-name"
              label={copy.appName}
              value={appName}
              help={copy.appNameHelp}
              invalid={appNameTooLong}
              invalidMessage={copy.appNameInvalid}
              maxLength={MAX_NAME_LENGTH + 20}
              onChange={onAppNameChange}
            />
          </div>
        }
      />
    </PreviewSection>
  );
}
