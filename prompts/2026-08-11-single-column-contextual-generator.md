# Convert the generator to a single-column contextual editor

## Mission

Make FavForge’s post-upload editor one coherent, single-column workflow. Eliminate the separate controls column: begin with the regular source artwork and its shared scale/padding/background controls, then place every remaining control inside the preview context it affects. In particular, put dark-theme browser icon configuration in the Search Result preview section. Keep Apple and Web App Manifest controls in their existing iOS and Android preview sections. End the column with the centered Generate action and result state.

Users should be able to work top-to-bottom, immediately seeing the platform context for each choice, without losing any existing configuration, validation, generation, download, localization, or accessibility behavior.

## Read first

- `AGENTS.md`
- `idea.md` and `README.md`
- `package.json`
- `src/components/editor/EditorShell.tsx`
- `src/components/editor/RoleIconControls.tsx` (if present in the current worktree)
- `src/components/previews/PreviewGrid.tsx`
- `src/components/previews/BrowserTabPreview.tsx`
- `src/components/previews/SearchResultPreview.tsx`
- `src/components/previews/AppleIconPreview.tsx`
- `src/components/previews/ManifestIconPreview.tsx`
- `src/components/previews/PreviewArtwork.tsx`
- `src/lib/i18n/dictionaries.ts`
- the generator-related Playwright tests in `e2e/`, including platform, responsive, locale, generation, and preview-geometry specs

Treat those files and the current worktree as the source of truth. Preserve unrelated in-progress work, including the landing/API-surface changes and preview-geometry regression fix.

## Current state

The generator has regular-icon controls in an editor area; browser and search preview cards; contextual iOS and Android cards that now contain their respective controls; and a generation action/result area beneath the main editor body. The current responsive layout still reflects an earlier controls-versus-preview split. Browser and search cards show both light and dark surfaces, but dark-icon source and layout settings are not yet located in the Search Result context. Manifest background and theme color fields have labels and color inputs but no explanation of their distinct platform roles.

## Required behavior

### 1. Establish one top-to-bottom editor flow

Replace the post-upload multi-column layout with one responsive single column. At all widths, DOM order and visual order must be the same:

1. **Regular icon / source artwork** at the beginning: selected-file summary, replace/remove actions, regular scale, padding, background color, and transparency controls. Include the primary browser-tab preview in this section or immediately after it so the user can judge the regular icon without scrolling past unrelated configuration.
2. **Search result**: light and dark result previews, followed by the dark-theme browser icon configuration described below.
3. **Apple Touch icon (iOS)**: its preview and already-contextual Apple controls.
4. **Web App Manifest (Android)**: Android home/maskable previews and already-contextual manifest controls.
5. **Generation**: one centered action and its feedback at the bottom of the complete flow.

The single column should have a deliberate readable maximum width, consistent spacing, and cards/section boundaries that make each platform easy to scan. Do not recreate a visual replica of another favicon service. At narrow viewport widths no content may be clipped, horizontally overflow, or rely on a desktop-only grid.

### 2. Make dark icon configuration contextual to Search Result

Move the existing dark-role controls out of the regular/source section and into `SearchResultPreview` after the light/dark search-result examples. This section controls the dark rendition shown in both the dark search-result and dark browser-tab previews.

It must retain all existing dark-role behavior:

- regular-icon inheritance by default
- optional dedicated PNG/JPEG/SVG file selection, replacement, filename display, and reversion to inheritance
- dedicated scale, padding, background color, and transparency settings
- client file validation and localized errors
- immediate updates to all dark previews
- correct disabled state during generation
- generation invalidation when a setting or source changes

Use a concise localized explanation that a dark icon is used for dark platform surfaces and affects both dark preview contexts. Do not duplicate state or validation: `EditorShell` remains the owner and passes typed state/callbacks through `PreviewGrid`.

### 3. Preserve and refine all other contextual sections

Keep Apple controls in `AppleIconPreview` and Web App Manifest controls in `ManifestIconPreview`. Their source inheritance, dedicated-source handling, layout controls, validation feedback, and file-object lifecycle must remain unchanged.

The regular source controls at the beginning are the only controls not nested inside a later platform preview card. They are global defaults by product design. Keep their labels and values fully localized and accessible.

### 4. Explain manifest colors accessibly

Add a compact, reusable dependency-free help affordance next to each Web App Manifest color label. A tooltip/popover is acceptable, but it must work with mouse, keyboard focus, and touch/click; it must have an accessible localized name and must not rely solely on hover. If a disclosure pattern is clearer on mobile, use it instead. Keep the explanation short and close to its corresponding field.

Add typed English and Spanish copy that accurately distinguishes:

- **Manifest background color** (`background_color`): the expected background of the app’s launch/splash experience while the installed web app loads. It does not automatically change the normal icon artwork.
- **Theme color** (`theme_color`): a color browsers/platforms may use for surrounding browser or app UI, such as the address-bar/app-chrome color.

State that actual appearance varies by browser and platform. Do not claim either property controls the maskable icon’s safe-area fill or the regular icon’s background; those are separate icon-rendering settings.

### 5. Keep one centered generation area at the end

Keep exactly one Generate button after every configuration/preview section. It must be horizontally centered in the single column, with a sensible maximum width rather than an unnecessarily full-width desktop button. Keep the localized export note, live pending announcement, error alert, success result, Download again link, package list, and README note grouped beneath it.

Automatic ZIP download, pending-state locking across every control, retry after failure, editor-state preservation, and invalidation of stale success output after an edit must remain unchanged.

## Scope boundaries

In scope:

- Single-column generator composition and responsive styling
- Moving dark-role controls into the search-result section
- Keeping regular controls first and existing Apple/manifest controls contextual
- Accessible localized explanations for manifest background/theme colors
- Targeted test updates for layout, focus order, dark controls, and color help

Out of scope:

- New settings, icon roles, previews, output files, validation constraints, or changes to archive generation
- Changing the server request shape, internal route, public product messaging, or Next.js integration README
- New dependencies, tooltip libraries, global state, dialogs, persistence, or animation redesign
- Pixel-perfect platform emulation, checker work, or landing-page changes

## Implementation constraints

- Follow `AGENTS.md`: strict TypeScript, typed dictionaries, semantic form controls, visible focus states, Tailwind-first styling, narrow client boundaries, object-URL cleanup, and reduced-motion respect.
- Do not hard-code new user-visible strings. Update the typed dictionaries and Playwright fixtures/types together.
- Do not make preview components own server generation, file URLs, or domain validation. Keep state and lifecycle in `EditorShell`; pass explicit typed props/callbacks.
- Preserve unique, descriptive field IDs and accessible names after controls are moved. Avoid duplicate IDs where the regular and dark settings use similar labels.
- A tooltip must be dismissible/losable without trapping focus, not be hover-only, and not block color-picker keyboard operation. Prefer simple semantic HTML/CSS plus minimal React state over a dependency.
- Preserve every unrelated worktree change and avoid broad formatting churn.

## Acceptance criteria

- After upload, the editor renders as one vertical column at both mobile and desktop widths; no separate control column exists.
- Source artwork and regular scale/padding/background/transparency controls appear first. Browser-tab preview appears in or directly after that regular section.
- Dark-icon controls appear only in the Search Result section, update dark search and browser previews immediately, and retain inherit/dedicated/revert, validation, and pending-disabled behavior.
- Apple and Android controls remain adjacent to their platform previews, with all existing behavior unchanged.
- Both manifest color labels expose accessible English/Spanish explanations that correctly differentiate launch/splash background from browser/app chrome theme color and disclose platform variability.
- One centered Generate button appears after all editor sections; its pending, error, and success/download-again experiences work exactly as before.
- Keyboard traversal follows the visible top-to-bottom order. All inputs, file pickers, toggles, color inputs, help affordances, and Generate action have usable labels and visible focus.
- Existing upload, platform-icon, preview geometry, generation, locale, reduced-motion, and responsive coverage still passes; add focused Playwright assertions for the moved dark controls, single-column order, and help affordances.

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
- Source/artwork controls appear first; search-dark controls, iOS controls, and Android controls follow their matching previews; generation appears last.
- Configure a dedicated dark icon and verify both dark previews change, then revert to inheritance.
- Open/read and dismiss each manifest color explanation using mouse, keyboard, and touch-equivalent click; operate the adjacent color inputs afterward.
- Generate a package, trigger a recoverable generation error if the existing test mechanism supports it, and verify the footer/result behavior and editor state remain correct.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the final top-to-bottom information architecture, list changed files and check results, and call out any remaining browser/platform variability in manifest-color rendering. Do not claim checks that were not run.
