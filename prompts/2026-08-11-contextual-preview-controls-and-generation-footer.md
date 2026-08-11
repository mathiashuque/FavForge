# Move platform controls into previews and center generation action

## Mission

Refine the generator’s information architecture so platform-specific configuration happens beside the platform context it affects. Move Apple Touch icon controls into the iOS preview card and Web App Manifest/Android controls into the Android preview card. Move the single “Generate favicon package” action, its status, and post-generation result out of the left editor column into a full-width footer below both editor columns, with the primary button centered.

The generator must remain functionally identical: users can configure the same values, generate the same package, recover from errors, and download again. This task is a layout and component-boundary refactor, not a change to the generation contract.

## Read first

- `AGENTS.md`
- `idea.md` and `README.md`
- `package.json`
- `src/components/editor/EditorShell.tsx`
- `src/components/previews/PreviewGrid.tsx`
- `src/components/previews/AppleIconPreview.tsx`
- `src/components/previews/ManifestIconPreview.tsx`
- `src/components/previews/BrowserTabPreview.tsx` and `SearchResultPreview.tsx`
- `src/lib/i18n/dictionaries.ts`
- `src/types/favicon.ts`
- current Playwright generator tests, especially `e2e/platform-icons.spec.ts`, `e2e/generate-and-download.spec.ts`, `e2e/generation-failure-retry.spec.ts`, and the locale/responsive specs

Treat those files and the current worktree as the source of truth. Preserve unrelated in-progress work, including the preview-padding fix and landing/API-surface edits.

## Current state

The generator uses a two-column desktop layout. The left column holds regular-icon controls, dark-icon controls, Apple Touch settings, Web App Manifest settings, and the Generate button. The right column holds browser/search previews plus iOS (`AppleIconPreview`) and Android (`ManifestIconPreview`) preview cards. Apple and manifest state already lives in `EditorShell`, and the preview components are currently presentational.

This separation makes users configure Apple/Android options away from the iOS/Android visual feedback. The Generate action is also visually tied to the left column even though it applies to every setting and both columns.

## Required behavior

### 1. Put Apple Touch controls in the iOS preview card

Keep the iOS preview intact, then add an accessible control area within the same `AppleIconPreview` card, below or adjacent to the visual without crowding it. It must contain the controls currently supplied through the Apple role fieldset:

- inherited regular icon state and optional dedicated image picker
- dedicated-source filename, replacement picker, and return-to-inherited action where applicable
- dedicated Apple layout settings (scale, padding, opaque background color)
- Apple app-name input, validation feedback, and its localized empty-state help
- the localized opaque-background note

The controls must update the iOS preview immediately. They must use the existing state, validation, role-selection semantics, settings bounds, and generation invalidation behavior; moving the controls must not create a second source of truth or duplicate image/file validation.

### 2. Put Web App Manifest controls in the Android preview card

Keep the Android home and maskable/safe-area preview intact, then add a clearly separated, accessible control area within the same `ManifestIconPreview` card. It must contain all current manifest configuration:

- inherited regular icon state and optional dedicated image picker
- dedicated-source filename, replacement picker, and return-to-inherited action where applicable
- dedicated manifest layout settings, background color, and transparency setting
- manifest full name and short-name inputs, their localized help, and localized validation feedback
- manifest background and theme color inputs
- the maskable/opaque-background explanation

Changes must update the Android home and splash/maskable contexts immediately and preserve the existing rule that only maskable output uses an opaque background. Do not make all normal manifest previews opaque merely because the maskable preview is.

### 3. Keep shared state in the editor and make previews controlled

`EditorShell` remains the owner of files, variant modes, settings, manifest metadata, validation state, generation state, and object-URL lifecycle. Pass only the required state and typed callbacks through `PreviewGrid` to the Apple and manifest preview components.

Refactor the existing reusable role-control UI only if it prevents clean composition. Reuse it where practical, but do not force a generic abstraction that hides semantic labels, introduces `any`, or makes the two preview components responsible for server or object-URL behavior. Browser/dark controls remain in the regular editor column for this task.

When generation is pending, every moved control remains disabled exactly as before. Dedicated file-selection errors and text-input validation remain localized, announced appropriately, and scoped to the relevant platform section.

### 4. Create one full-width generation footer

Restructure the editor card so the two editor/preview columns form its main body and a single generation area follows beneath them across the full card width:

- Place a border-separated footer below both columns at desktop widths—not inside either column.
- Center the primary Generate button horizontally. Keep a sensible constrained button width so it is prominent without stretching across the page.
- Keep the export note centered beneath the button.
- Place pending announcement, error alert, success status, download-again link, package file list, and README note in this same footer, centered or in a readable constrained result container as appropriate.
- Preserve automatic download, disabled/pending state, accessible busy state, retry after error, state preservation, and the invalidation of a prior success result when users edit settings.

On narrow screens, retain a clear logical order: regular/dark controls, browser/search previews, iOS preview with iOS controls, Android preview with Android controls, then the generation footer. Do not use CSS ordering that makes keyboard focus order differ from the visual order.

## Scope boundaries

In scope:

- Component composition and styling needed to co-locate Apple/manifest controls with their previews
- Typed callback plumbing from `EditorShell` through `PreviewGrid`
- One full-width, centered generation footer and relocation of existing feedback
- Targeted Playwright coverage for the new control locations and footer placement

Out of scope:

- New icon roles, settings, preview contexts, archive files, validation rules, or generation behavior
- Changing the dark-icon section, padding/scale semantics, upload rules, localization routes, or package README contents
- New dependencies, global state, dialogs, persistence, or animation redesign
- Landing page or public/internal API messaging work

## Implementation constraints

- Follow all permanent requirements in `AGENTS.md`, especially typed dictionaries, strict TypeScript, accessible controls, narrow client boundaries, Tailwind styling, object-URL cleanup, and reduced-motion support.
- Keep user-facing copy in `src/lib/i18n/dictionaries.ts`; add typed English/Spanish strings only if a new structural label is genuinely required. Do not hard-code interface copy in components.
- Preserve `<fieldset>`, `<legend>`, labels, native file input accessibility, visible focus states, disabled semantics, `role="alert"`, and `aria-live` behavior through the move.
- Keep the existing editor’s desktop two-column proportions unless a minimal responsive adjustment is necessary. The footer must use the full grid width at desktop and follow both columns in DOM order.
- Do not move generation state into preview components or make preview components call the internal generation client.
- Preserve all unrelated worktree changes and avoid broad formatting churn.

## Acceptance criteria

- Apple source/layout/app-name controls appear in the iOS preview card, not in the regular editor column, and changing them updates the iOS preview immediately.
- Manifest source/layout/name/color controls appear in the Android preview card, not in the regular editor column, and changing them updates relevant Android previews immediately.
- Dedicated source selection, replacement, revert-to-inheritance, invalid file errors, text validation, and pending-state disabling work in both moved sections for English and Spanish.
- The regular and dark browser controls remain in the left column; browser/search previews remain in the preview area.
- On desktop, exactly one Generate action exists beneath both columns and is horizontally centered. Its export note, errors, success state, package summary, and Download again link are part of that bottom footer.
- On mobile, visual and keyboard focus order are coherent, no control is clipped or horizontally overflows, and the bottom action follows every configurable section.
- Existing generation behavior—including automatic ZIP download, retry after failure, preservation of all settings after an error, and invalidation after an edit—remains intact.
- Existing locale, upload, generation, platform-icon, reduced-motion, and responsive tests remain valid; add or update only the locators/assertions necessary for this layout change.

## Verification

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Manually verify:

- `/generator` and `/es/generator` at narrow mobile and desktop widths.
- Keyboard traversal through the moved iOS and Android controls, including file pickers, source/revert controls, sliders, colors, and text inputs.
- A dedicated Apple source and a dedicated manifest source, then revert each to inheritance and confirm its preview updates.
- A generation request while pending: every regular, dark, Apple, manifest, and footer action has the expected disabled/busy behavior.
- The generated success and error states appear below the complete editor rather than within one column.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the component/layout changes, list changed files and check results, and call out any remaining responsive or accessibility consideration. Do not claim checks that were not run.
