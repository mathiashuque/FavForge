import { PreviewArtwork } from "@/components/previews/PreviewArtwork";
import { InlineAlert, MAX_NAME_LENGTH, RoleIconFieldset, type RoleHandlers, type RoleState } from "@/components/editor/RoleIconControls";
import type { IconSettings } from "@/types/favicon";
import type { Dictionary } from "@/lib/i18n/dictionaries";

type PreviewProps = {
  imageUrl: string;
  settings: IconSettings;
  appName: string;
  dictionary: Dictionary["previews"];
  copy: Dictionary["editor"]["apple"];
  role: RoleState;
  disabled: boolean;
  invalidTypeMessage: string;
  tooLargeMessage: string;
  onAppNameChange: (value: string) => void;
  appNameTooLong: boolean;
} & RoleHandlers;

export function AppleIconPreview({
  imageUrl,
  settings,
  appName,
  dictionary,
  copy,
  role,
  disabled,
  invalidTypeMessage,
  tooLargeMessage,
  onSelectDedicated,
  onRevert,
  onSettingsChange,
  onAppNameChange,
  appNameTooLong,
}: PreviewProps) {
  return (
    <section aria-labelledby="ios-preview-title" className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 id="ios-preview-title" className="text-sm font-semibold text-zinc-900">{dictionary.ios.heading}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">{dictionary.ios.homeLabel}</span>
      </div>
      <div className="flex items-center gap-5 rounded-xl bg-zinc-100 p-5">
        <PreviewArtwork imageUrl={imageUrl} settings={settings} alt={dictionary.ios.artworkAlt} className="size-20 shrink-0 rounded-[22%] shadow-lg" />
        <p className="max-w-[10rem] truncate text-sm font-medium text-zinc-900">{appName || dictionary.siteTitle}</p>
      </div>

      <RoleIconFieldset
        idPrefix="apple"
        copy={copy}
        note={copy.opaqueNote}
        role={role}
        disabled={disabled}
        invalidTypeMessage={invalidTypeMessage}
        tooLargeMessage={tooLargeMessage}
        onSelectDedicated={onSelectDedicated}
        onRevert={onRevert}
        onSettingsChange={onSettingsChange}
        extraFields={
          <div className="mt-5">
            <label htmlFor="apple-app-name" className="text-sm font-medium text-zinc-800">{copy.appName}</label>
            <input
              id="apple-app-name"
              type="text"
              value={appName}
              aria-invalid={appNameTooLong}
              aria-describedby={appNameTooLong ? "apple-app-name-help apple-app-name-error" : "apple-app-name-help"}
              disabled={disabled}
              onChange={(event) => onAppNameChange(event.target.value)}
              className="mt-2 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
              maxLength={MAX_NAME_LENGTH + 20}
            />
            <p id="apple-app-name-help" className="mt-1.5 text-xs text-zinc-500">{copy.appNameHelp}</p>
            {appNameTooLong && <InlineAlert id="apple-app-name-error" className="mt-1.5 text-xs">{copy.appNameInvalid}</InlineAlert>}
          </div>
        }
      />
    </section>
  );
}
