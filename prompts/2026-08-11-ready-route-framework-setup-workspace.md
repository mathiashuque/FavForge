# Send generation results to a framework setup workspace

## Mission

Change FavForge’s completion flow from an inline success panel to a dedicated, localized “your favicon is ready” workspace. When the user clicks **Generate favicon package**, generation succeeds, and the browser receives the ZIP, navigate to:

- English: `/your-favicon-is-ready`
- Spanish: `/es/tu-favicon-esta-listo`

That destination shows a prominent Download button and a technology tab bar—HTML, React, Next.js, Ruby on Rails, Node, Node CLI, Gulp, Grunt, and ASP.NET Core—followed by numbered, copyable setup steps for the selected technology. It should capture the practical, step-by-step usefulness of the provided reference without copying its branding, layout, icons, wording, or visual design.

The same generated ZIP must stay available while the user changes technology tabs. Technology selection belongs on the ready page, after generation—not in the editor before generation.

## Read first

- `AGENTS.md`
- `idea.md` and `README.md`
- `package.json`
- `src/components/editor/EditorShell.tsx`
- `src/components/generator/GeneratorPage.tsx`
- `src/lib/api/generate-client.ts`
- `src/app/api/v1/generate/route.ts`
- `src/lib/export-profiles/nextjs.ts` and any current `src/lib/export-profiles/profiles.ts`
- `src/lib/archive/zip.ts`
- `src/types/favicon.ts`
- `src/lib/i18n/config.ts`, `routes.ts`, and `dictionaries.ts`
- `src/components/layout/Header.tsx`
- all generation, locale, responsive, and output-profile Playwright tests under `e2e/`

Treat those files and the current worktree as the source of truth. Preserve unrelated work, especially single-column editor, platform-icon, preview-geometry, and API-surface changes.

## Current state

The editor currently generates a ZIP in the browser, downloads it automatically, and renders a success card in the generator itself. Recent work may also expose an export-profile selector and inline setup code after generation. The browser generation client returns a `Blob`; the internal handler is stateless and does not persist generated archives. Current locale route helpers only model landing and generator surfaces.

This does not provide the separate completion experience the product needs: a user cannot move from generation into a focused setup workflow and switch between technology-specific instructions while retaining the same generated package.

## Product decisions

- Generation produces **one universal web favicon package**, not a technology-specific ZIP selected before generation. Its conventional web-root asset layout is usable by every documented web target; technology tabs explain where to place it and how to reference it. Do not regenerate solely because a user changes tabs.
- Retire any pre-generation technology/export-target selector introduced by earlier work. The editor should not claim it is generating a framework-specific archive.
- The universal package must include classic `favicon.ico`, `favicon-96x96.png`, `favicon.svg` only for a valid SVG regular source, `apple-touch-icon.png`, `site.webmanifest`, normal/maskable assets under `web-app-manifest/`, and dedicated dark assets only when selected. Its generated README must describe this universal layout, not one framework’s file convention.
- Continue honoring current role settings, output path/version behavior, optional dark asset behavior, SVG safety/preservation rules, metadata-injection option, source validation, bounded Node image processing, and deterministic archive behavior.
- The ready workspace is a browser product surface, not an API or a persistent download service. Never upload/archive the ZIP merely to make the route work.
- The completion artifact is short-lived and device-local. Store its ZIP Blob plus minimal safe metadata in IndexedDB (or an equally durable browser-only blob store) under an opaque random result ID before navigating. Do not put blobs, filenames, source image bytes, or instructions in a query string, localStorage, server memory, or cookies.
- Result records expire after a documented short TTL (for example one hour), are removed when stale, and may be deleted after the user explicitly discards/starts over. A direct visit, refresh after expiry, unsupported browser storage failure, or missing record must show a localized recovery state with a link back to the generator—never an empty/broken download button.
- Keep the regular external route canonical and shareable as a page shell, but its package-specific content is intentionally available only in the originating browser session. Do not claim that a copied ready-page URL can retrieve someone’s generated ZIP.

## Required behavior

### 1. Route to the ready workspace after successful generation

On successful generation:

1. Create a cryptographically strong opaque result ID using browser APIs.
2. Persist the ZIP Blob and metadata needed to render setup instructions (whether optional SVG/dark assets exist; the configured base path/version; creation/expiry time) in the browser-only result store.
3. Navigate with the App Router to the locale-correct ready path with only the opaque result ID as a query parameter (for example `/your-favicon-is-ready?result=<id>`).
4. Do **not** trigger an automatic download on the generator page and do not leave the old inline success card/guide there.

If persistence fails, do not navigate to a page that cannot download the result. Keep the user on the generator and show an existing-style localized, recoverable error. Revoke object URLs created for unsuccessful/cancelled handoff attempts; do not revoke the stored Blob before the ready page has read it.

Add the English and Spanish App Router routes, metadata, alternates, and typed locale route helpers. Follow the project’s canonical language policy: English stays unprefixed and Spanish stays under `/es`; preserve surface-aware language switching for the ready surface as well as landing/generator. The ready route should render a Server Component shell with only the result-interaction area as a Client Component.

### 2. Build the ready-page workspace

The page should be modern, minimal, and readable—not a copy of the reference. It needs:

- A localized completion heading and one-line description.
- A primary Download favicon package button that downloads the stored ZIP using the correct filename. It must be keyboard accessible and remain available while users switch tabs.
- A horizontally scrollable, keyboard-operable technology tab bar on narrow screens. Use a real tablist/tab/tabpanel pattern (or an equally accessible native alternative), with correct selected state and focus behavior. Do not add an icon dependency merely to mimic the screenshot.
- A localized numbered setup guide below the tabs. Use semantic ordered-list structure, code blocks with readable overflow behavior, and concise plain-language steps.
- Per-code-block Copy action(s) using the Clipboard API with localized success/error announcements and a safe unavailable-clipboard failure state. Copy only the relevant code.
- A secondary “Start another favicon” link back to the locale-correct generator. When it is used, remove the current temporary result record before navigation.

The page may use purposeful entrance transitions through the existing Motion conventions, but must respect reduced-motion preferences. Keep a constrained content width suitable for long code blocks and avoid horizontal page overflow.

### 3. Technology tabs and truthful instructions

Show tabs for the technologies in the user-provided reference, in this order: HTML, React, Next.js, Ruby on Rails, Node, Node CLI, Gulp, Grunt, ASP.NET Core. Each tab must use instructions grounded in the universal package paths and must clearly state any assumption:

- **HTML**: extract into the static site’s web root; show the standard `<link rel="icon">`, SVG, shortcut, Apple Touch, and manifest tags using the exact generated paths. Include dark media-tag markup only when a dedicated dark asset exists.
- **React**: explain that React itself does not prescribe a public directory; direct the user to their toolchain’s static/public assets directory and HTML document/head entry point. Provide the same standard tag block, with a concise note to adapt the directory to Vite/CRA/custom tooling.
- **Next.js**: tell the user to place the universal assets in `public/` (preserving the archive paths) and show exact `metadata`/`metadata.icons` configuration that references those public URLs. Do not pretend the universal package uses automatic `app/icon.*` file conventions. Include conditional dark `media` icon metadata only when present.
- **Ruby on Rails**: use the Rails `public/` directory and show the tag block for `app/views/layouts/application.html.erb`.
- **Node**: state the assumption of a Node server that serves a public directory and renders an HTML document; show where to serve/copy assets and the standard tag block in that document/template. Do not claim all Node apps share one framework layout.
- **Node CLI**: state plainly that a terminal-only CLI has no browser favicon surface and does not need this package. Offer a link/clear direction to select the technology used by the CLI’s web documentation or companion web app; do not manufacture irrelevant shell commands or `<head>` steps.
- **Gulp** and **Grunt**: explain that these are build tools, not web runtimes. Give build-pipeline-oriented guidance: copy the package assets from the project’s static source directory to the built site root, then use the standard tag block in the generated site’s document/head template. Keep example task snippets short, clearly labeled as illustrative, and do not assume a specific project structure.
- **ASP.NET Core**: direct files to `wwwroot/`, show the tag block in the shared Razor layout (`Views/Shared/_Layout.cshtml` or its project equivalent), and make the path assumption explicit.

Every tab must use the exact values/paths from the stored result metadata: optional SVG and dark lines are omitted when those files do not exist; configured favicon path/version appears wherever asset URLs are referenced. Do not hard-code a path that conflicts with the generated manifest or README.

Add a compact note that platform/favicon behavior varies by browser and users should verify the deployed site; do not build the future website checker in this task.

### 4. Keep guide data and archive data synchronized

Create a typed, non-React setup-guide data builder that receives the universal package output settings and optional asset flags and returns technology-specific structured steps/code blocks. Reuse it for both the ready page and the archive README where appropriate, so framework paths and conditional tags cannot drift.

Keep the internal route handler thin; universal-profile rendering, manifest URLs, archive README, guide construction, and result metadata types belong in `src/lib`. Do not leave dead Next.js-only profile-selector code, stale client types, or unsupported-profile assumptions after changing the package model.

### 5. Tests and documentation

- Update typed dictionaries and Playwright fixtures for the ready surface and every localized technology label/guide action. No hard-coded UI copy.
- Update `README.md`, `idea.md`, `AGENTS.md` only where necessary to accurately describe the universal package, the temporary browser-local ready result, and supported setup guidance. Do not describe the internal route as public.
- Add unit tests for universal archive paths, manifest URLs, guide construction, optional SVG/dark behavior, and expiry/result-store serialization boundaries.
- Add Playwright coverage for: generate → route transition; ZIP download from ready page; technology tab switching without loss of download; English/Spanish routes and language switching; missing/expired result recovery; keyboard tab/copy use; and narrow-width tab overflow/layout.

## Scope boundaries

In scope:

- Universal favicon archive generation replacing the pre-generation export-profile choice
- Browser-local, short-lived ZIP handoff and localized ready routes
- Accessible technology tabs and truthful framework/build-tool setup guidance
- Download/copy actions, recovery state, localization, tests, and documentation

Out of scope:

- Server-side archive storage, authentication, persistent user history, email delivery, shareable generated downloads, or a public API
- Automatic project/framework detection, repository access, codebase edits, GitHub Copilot/Claude Code/Cursor integration, or AI-assisted installation
- The future checker/validator, new favicon editing controls, deployment, or further animation overhaul
- Copying RealFaviconGenerator’s brand, visual design, icons, code, or wording

## Implementation constraints

- Follow all permanent `AGENTS.md` requirements: App Router, strict TypeScript, locale routing, RSC-first component boundaries, Tailwind, Motion reduced-motion behavior, accessible controls, image safety, Node runtime, and Vercel constraints.
- Use no new dependency for browser artifact storage, tabs, or copy controls unless the repository cannot meet the requirement with existing React/browser APIs. Prefer IndexedDB directly behind a small typed module.
- Protect result IDs against guessing with `crypto.getRandomValues`/`crypto.randomUUID`; treat query parameters and stored metadata as untrusted when reading them. Validate record shape, timestamps, asset flags, and path/version metadata before rendering.
- Object URLs belong only to the ready-page client component and must be revoked on unmount/replacement. Cleanup expired result records opportunistically without blocking the primary flow.
- Never leak uploaded source image data to route metadata, logs, URLs, or error messages.
- Preserve unrelated worktree changes and avoid broad formatting churn.

## Acceptance criteria

- Clicking Generate on `/generator` or `/es/generator` successfully navigates to the matching ready route with a browser-local result ID; it no longer auto-downloads or renders a full setup result inline.
- The ready workspace’s Download action produces the ZIP and remains functional after switching any technology tab.
- All nine reference tabs render in the specified order, are keyboard accessible, and produce appropriate, localized content. Node CLI clearly explains non-applicability rather than showing fake favicon instructions.
- HTML, React, Next.js, Rails, Node, Gulp, Grunt, and ASP.NET Core guides include the correct universal package paths and a copyable code block where relevant; optional SVG/dark markup appears only when those files were generated.
- The Next.js tab’s instructions correctly use `public/` plus explicit metadata, matching the universal package rather than obsolete `app/` file paths.
- A missing, expired, malformed, or browser-storage-unavailable result gives a localized recovery UI and never offers a broken download.
- Language switching preserves the ready surface and its result ID where valid; route metadata alternates and legacy English redirect policy remain correct.
- Existing upload, editor, preview, processing safety, output settings, and generation failure behavior remains working; generation tests are updated for redirect rather than generator-inline download success.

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

- Generate a default PNG package and an SVG-with-dedicated-dark package in English and Spanish; inspect universal ZIP paths, manifest, README, ready-page tabs, and downloaded filename.
- Refresh the ready page while the result is valid; test its expired/missing recovery state after removing/aging the local record through the supported test mechanism.
- Switch tabs with mouse, keyboard arrows/Home/End as appropriate, and at narrow mobile width; copy each code block and activate Download afterward.
- Switch language from the ready page and confirm it reaches the corresponding ready route with the same usable result.
- Use Start another favicon and verify it returns to the correct generator and removes the temporary result.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the ready-route lifecycle, universal package contract, technology assumptions, changed files, and check results. Call out that result pages are browser-session-local and intentionally not shareable archive links. Do not claim checks that were not run.
