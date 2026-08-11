# Platform-aware favicon editor and export

## Mission

Evolve FavForge’s generator from one set of shared image settings into a focused, platform-aware favicon editor. A user must be able to customize a regular browser icon, optionally supply a dark-theme browser icon, configure an Apple Touch icon, and set web-app manifest identity and colors. The live previews and downloaded Next.js package must reflect those choices. Keep this as a calm, original FavForge interface inspired by the *capabilities* of favicon tooling, not a visual or copy-level replica of any other product.

## Read first

- `AGENTS.md`
- `idea.md`, especially product principles, the main user flow, and generated output
- `README.md`
- `package.json`
- `src/components/editor/EditorShell.tsx`
- `src/components/previews/PreviewArtwork.tsx`, `BrowserTabPreview.tsx`, `SearchResultPreview.tsx`, `MobileIconPreview.tsx`, and `PreviewGrid.tsx`
- `src/types/favicon.ts`
- `src/lib/image/settings.ts`, `layout.ts`, and `transform.ts`
- `src/lib/export-profiles/nextjs.ts` and its tests
- `src/app/api/v1/generate/route.ts` and its tests
- `src/lib/i18n/dictionaries.ts`
- the existing generator and generation Playwright tests in `e2e/`

Treat those files and the current worktree as the source of truth. Preserve unrelated work, including any in-progress landing/API-surface changes.

## Current state

FavForge currently accepts one PNG, JPEG, or SVG source image and exposes shared `scale`, `padding`, background color, and transparency settings. The browser tab, search result, and mobile-icon previews all use those settings. The internal generation route produces one fixed Next.js archive: ICO frames, `app/icon.png`, an opaque `app/apple-icon.png`, three manifest PNGs, a manifest with placeholder `App` names, and an integration README.

That is a useful first package but it does not let users intentionally differentiate light and dark browser surfaces, Apple Touch branding, or installable web-app metadata. The UI also does not expose the light/dark browser and search contexts that make those decisions visible.

## Product decisions

- FavForge remains a browser product. The generation route remains an internal, same-origin implementation detail; do not introduce a public API, API documentation, accounts, storage, or background jobs.
- The regular source selected at the start of the editor remains the canonical icon. A dedicated dark icon, Apple Touch icon, or manifest icon is optional; each starts by inheriting the regular icon.
- “Use another icon” always means an explicit, keyboard-accessible PNG/JPEG/SVG picker using the existing client validation and the existing 4 MB limit. It is never a remote URL.
- Each role has its own layout settings (`scale`, `padding`, background color, and transparency where the platform reliably supports it). New role settings inherit the current regular settings when first enabled, then can diverge without mutating the regular icon.
- A transparent background remains available for browser and normal manifest icons. Apple Touch and maskable icons must always render with an opaque background. Explain this briefly where it affects a user’s choice.
- A classic `favicon.ico` remains the compatibility fallback and uses the regular icon. It cannot switch by OS color scheme.
- When the chosen regular source is SVG, preserve a validated SVG browser icon in the archive in addition to the ICO fallback. When a dedicated dark source is SVG, preserve its validated SVG counterpart too. Raster sources must not be converted into a misleading “SVG” file.
- The default remains safe and simple: no dedicated variants, sensible regular settings, opaque Apple/maskable output, app name `App`, short name `App`, and matching manifest background/theme colors. An existing user who changes nothing should still receive a valid package.

## Required behavior

### 1. Restructure the editor around output roles

Keep the initial upload flow and current generation lifecycle intact, but replace the single undifferentiated control column with clear, progressively disclosed sections:

1. **Regular browser icon**: the existing source thumbnail/replace/remove controls and regular image settings. Describe it as the default icon used in most places.
2. **Dark-theme browser icon**: light/dark browser and search previews; a choice to inherit the regular icon or select a dedicated source; dedicated layout controls only when that option is selected. Provide a way to return to inheritance and revoke any no-longer-needed preview object URL.
3. **Apple Touch icon (iOS)**: an iOS home-screen preview, inherited-versus-dedicated source choice, opaque background color, layout controls, and an app-name text field. The field’s empty-state help must state that iOS will use the page title when no name is set. Do not force users to provide a name.
4. **Web app manifest (Android)**: an Android home-screen/splash-oriented preview, inherited-versus-dedicated source choice, opaque/transparent behavior appropriate to normal and maskable output, background color, theme color, name, and short-name fields. The short name is optional; when it is blank, use the full name in the generated manifest.

Use semantic headings, fieldsets, legends, explicit labels, and visible focus indicators. Controls must retain their values when another section changes, and must be disabled together with the existing controls while a package is generating. Do not make interaction depend on hover, drag-and-drop, or color alone.

Avoid presenting discontinued Windows Metro or MacBook Touch Bar assets as active configuration. If a compact educational note is useful, keep it informational and do not add obsolete files to the archive.

### 2. Expand previews into real decision aids

Replace the current generic three-card preview grid with platform-context previews that react immediately to the relevant state:

- Browser tab previews on light and dark browser chrome, using the regular and dark variants respectively.
- Search-result previews on light and dark surfaces with a plausible domain, title, and description. They should demonstrate recognizability, not impersonate a specific search engine pixel-for-pixel.
- An iOS home-screen card using the Apple Touch settings and chosen/fallback source.
- Android home and splash-style cards using the manifest settings, including a clear mask-safe-area visualization for maskable output.

Use CSS and browser-local rendering only for immediate previews; they are approximate. The internal generator remains authoritative for downloaded files. Preserve `MotionConfig reducedMotion="user"`; use Motion only for purposeful section/preview transitions, not continuous decoration. The layout must remain usable at narrow mobile widths and should not force a large desktop-only comparison grid.

### 3. Define a typed, validated generation model

Replace the flat image settings contract with deliberate domain types for the regular icon, optional dedicated variants, and manifest metadata. Keep browser-only `File`/object-URL state out of server domain types; the submitted multipart form must make each optional source and its role explicit.

Validate all new structured settings on the server with Zod (and use compatible client-side constraints for immediate feedback):

- Numeric layout values stay bounded consistently with current safe scale/padding limits.
- Colors remain six-digit `#RRGGBB` values.
- App/manifest names must be trimmed, bounded strings. Reject control-only or whitespace-only values rather than silently emitting unusable metadata. Choose and document reasonable finite maximum lengths in the validation module and expose localized field errors in the UI.
- Optional replacement images must receive the same type, byte-size, signature, decoded-dimension, pixel-count, and SVG-safety validation as the regular source.
- Omitted optional variant files must deterministically inherit the regular source and relevant inherited settings.

The request and generation client must still fail safely: validate malformed responses, preserve the editor state after a server error, never expose internal error details, and clean up every object URL for replaced or discarded regular and dedicated files, including the ZIP URL.

### 4. Generate a package that matches the editor

Extend the tested Next.js export profile and archive summary so its contents match the selected configuration. At minimum:

- Generate `app/favicon.ico` from the regular icon as a classic multi-size fallback.
- Generate the regular browser icon (`app/icon.png`) and, only for a valid SVG regular source, an SVG counterpart (`app/icon.svg`).
- When a dedicated dark variant is selected, emit distinct dark icon assets in a stable documented `public/` location. Preserve a valid SVG counterpart only when that dedicated source is SVG. Update the archive README with the exact Next.js `metadata.icons` configuration needed to serve that variant under `prefers-color-scheme: dark`; do not pretend Next.js’s file-convention discovery alone makes a dark asset conditional.
- Generate `app/apple-icon.png` from the configured Apple source/settings with its selected opaque background, and use its optional app name only in the relevant user-facing integration guidance—not as an unsupported image metadata claim.
- Generate normal and maskable manifest icons from the configured manifest source/settings. The maskable asset must use a safe opaque background and the manifest must declare `purpose: "maskable"` for it.
- Write `name`, `short_name`, `background_color`, and `theme_color` from manifest settings, with the defined fallback from blank short name to the full name. Update the package README’s examples and pre-ship guidance to describe the generated values accurately.

Keep rendering bounded and sequential as today. Every generated raster target must render from its selected original source, never from another resized output. Preserve the existing safety guarantees for uploaded SVGs and do not inject them into FavForge’s own HTML.

Update the package-ready file list so it represents optional files truthfully: do not claim an SVG or dark asset is present unless it was produced. Keep automatic download and “download again” behavior unchanged.

### 5. Localize and document the feature

- Add all interface copy, help text, field errors, preview labels, and archive-result labels to the typed English and Spanish dictionaries. Do not hard-code user-visible strings in components.
- Update `README.md` and the relevant `idea.md` sections to describe the implemented role-based editor and package output, including the dark-icon Next.js integration requirement and the distinction between regular and maskable/Apple backgrounds.
- Update Playwright copy fixtures/types together with dictionary changes; do not weaken existing localization tests.

## Scope boundaries

In scope:

- Regular, optional dark, Apple Touch, and manifest icon configuration in both locales
- Light/dark browser/search, iOS, and Android/splash local previews
- Typed request validation, generation, archive contents, Next.js integration README, and test coverage for this configuration
- SVG preservation only where a supplied source is already valid SVG

Out of scope:

- Website checking, scoring, guides, user accounts, persistence, billing, rate limiting, or access control for the internal route
- Framework profiles beyond the existing Next.js profile
- Visual/copy replication of RealFaviconGenerator or another favicon tool
- Windows Metro, MacBook Touch Bar, or other discontinued-platform output
- Arbitrary user-supplied manifest fields, screenshots, browser titles, search-result text, or platform-by-platform pixel-perfect emulation
- Non-square crop positioning, fit modes, monochrome conversion, and theme detection beyond the explicit light/dark preview and optional dark source

## Implementation constraints

- Follow `AGENTS.md`, particularly the App Router, typed dictionary, accessibility, image-safety, Node.js runtime, 4 MB input, and Vercel constraints.
- Keep the internal route under `src/app/api/v1` thin and put validation, form parsing, image-role selection, and export rendering in non-React `src/lib` modules. Do not market or document that route as public.
- Preserve the generator URLs (`/generator`, `/es/generator`), unprefixed-English policy, surface-aware language switching, and the existing upload-to-download flow.
- Do not add dependencies unless the implementation has a demonstrated need that existing React, browser APIs, Zod, Sharp, and Motion cannot meet.
- Design the new settings so a future export profile can consume them without coupling domain types to component props, but do not build unused profile abstractions.
- Preserve unrelated current worktree changes and avoid broad formatting churn.

## Acceptance criteria

- In English and Spanish, an uploaded regular image immediately shows light/dark browser and search previews plus iOS and Android contexts, with clear localized labels.
- The user can inherit or replace dark, Apple, and manifest icon sources using accessible controls. Changing a dedicated variant affects only its relevant previews and generated assets; returning to inheritance restores regular-source behavior.
- The user can set Apple app-name and manifest name/short name/background/theme color values, receive localized validation feedback for invalid text, and keep valid editor state after a failed generation request.
- Generated archives contain correct regular files, correctly omit optional SVG/dark files when not applicable, and include them with correct data and README setup when selected and applicable.
- The generated manifest has the configured values, a sensible blank-short-name fallback, normal and maskable icons with correct purposes, and uses a safe opaque maskable background.
- Existing basic generation remains valid when the user only uploads an image and presses Generate.
- Existing keyboard upload, removal/replacement, pending-state locking, automatic download, download-again, reduced-motion, locale routing, and responsive behavior remain working.
- Unit/integration tests cover new parsing/defaulting, output selection, manifest metadata, SVG/dark asset conditions, and error cases; Playwright covers one representative configured flow in both locales and the inherited-default flow.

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

- The editor at `/generator` and `/es/generator` at a narrow mobile width and a desktop width.
- Keyboard operation of every source-selection toggle, file picker, slider, color input, text input, and Generate action.
- Light/dark previews with an inherited dark icon and a dedicated dark icon, then switch back to inheritance.
- Generated ZIP contents and README for a PNG-only default export, an SVG regular export, and a configured dedicated dark variant.
- No stale preview image or download URL remains after replacing/removing images or changing settings.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the user-visible editor and package changes, list every changed file and verification result, and call out any remaining compatibility caveat (especially how consumers must configure dark icon metadata in Next.js). Do not claim checks that were not run.
