# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. A bilingual product frontpage explains the tool, and a dedicated generator route handles upload, customization, preview, and download.

## Canonical routes

| Route | Purpose | Language |
| --- | --- | --- |
| `/` | Product landing page | English |
| `/es` | Product landing page | Spanish |
| `/generator` | Upload, editor, previews, generation, and download | English |
| `/es/generator` | Upload, editor, previews, generation, and download | Spanish |

English is unprefixed; Spanish is served under `/es`. Legacy `/en`-prefixed URLs permanently redirect to their unprefixed equivalents (`/en` → `/`, `/en/generator` → `/generator`, `/en/:path*` → `/:path*`), preserving any query string. `/` always renders the English landing page, even when the browser prefers Spanish — Spanish stays reachable through the language switcher and metadata alternates.

## Current features

- A bilingual landing page explaining previewing, customization, and the downloadable favicon package, with purposeful, reduced-motion-safe Motion entrance animations
- A dedicated generator page with keyboard-accessible drag-and-drop upload for PNG, JPEG, and SVG files
- Local-only image handling with client-side type and 4 MB size validation and safe object URL cleanup
- A platform-aware editor with four progressively disclosed roles, each with its own scale/padding/background controls that default to inheriting the regular icon until a dedicated source is chosen:
  - **Regular browser icon** — the default artwork used almost everywhere.
  - **Dark-theme browser icon** (optional) — a separate icon for browsers and search engines that support a dark UI.
  - **Apple Touch icon (iOS)** — always opaque, with an optional app name for the iOS home screen (falls back to the page title when blank).
  - **Web app manifest (Android)** — normal and maskable icons, a required app name, an optional short name (falls back to the app name), and manifest background/theme colors.
- Light/dark browser tab and search-result previews, an iOS home-screen preview, and an Android home-screen preview with a maskable safe-area visualization
- Responsive layouts with accessible form controls, a keyboard-visible skip link, and surface-aware language switching
- Reduced-motion-aware transitions powered by Motion
- Server-side favicon generation, producing a downloadable Next.js favicon package (ICO, PNG icons, web manifest, and integration README) from validated PNG, JPEG, or SVG sources for each configured role
- Output settings before the Generate button: a root-relative favicon path prefix applied to the manifest's icon URLs, an optional cache-busting version string appended to those URLs, and a toggle to skip embedding FavForge's creator metadata in generated raster images
- The editor's Generate button triggers that processing directly: it disables the source and setting controls during generation, downloads the resulting ZIP automatically, and offers an accessible "download again" link and package summary — with localized pending, success, and error feedback and no lost editor state on failure

## Generated package

The generator produces a `favforge-nextjs.zip` archive. Its contents depend on what was configured:

- `app/favicon.ico`, `app/icon.png` — always generated from the regular icon; `app/icon.svg` is added only when the regular source is a valid SVG.
- `app/icons/icon-dark.png` (and `app/icons/icon-dark.svg` when that source is SVG) — added only when a dedicated dark icon was configured. Next.js's file-convention icon discovery does not conditionally serve this by `prefers-color-scheme`, so the generated README documents the exact `metadata.icons` entries needed to wire it up.
- `app/apple-icon.png` — always generated (from the dedicated Apple source, or the regular icon when inherited), always with an opaque background.
- `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-maskable-512.png` — always generated from the configured manifest icon source; the maskable variant always uses an opaque, safe-area background regardless of the transparency setting.
- `public/manifest.webmanifest` — `name`, `short_name` (falls back to `name` when blank), `background_color`, and `theme_color` reflect the manifest settings. Icon `src` URLs are prefixed with the configured favicon path (default `/`) and suffixed with `?v=<version>` when a version string is set.
- `README.md` — file placement, manifest linking, dark-icon wiring (when applicable), the configured favicon path/version (when non-default), embedded-metadata behavior, and background-transparency notes, generated to match the actual archive contents.

Every asset is rendered fresh from its own original source; identical uploads and settings produce byte-identical archives. Generated raster images embed a small creator-metadata tag by default (the same convention used by image editors); the "Skip metadata injection" output setting omits it. The source image's own embedded metadata, if any, is never carried into the output.

Generation happens through an internal, same-origin request handler under `src/app/api/v1/generate` — an implementation detail of the web app, not a published product surface. It is not documented for external or programmatic use, and this refactor does not add network-level access control to it (see [idea.md](idea.md) for the current security posture). The browser editor calls it through a small typed client (`src/lib/api/generate-client.ts`) that never trusts the response: it checks the success content type and body size, and validates the shape of any error before reading it. Invalid uploads or settings produce a localized, user-facing error message without exposing server details.

## Planned features

### Phase 1

- Image upload
- Editor
- Live previews

### Phase 2 (complete)

- Server-side image generation
- Next.js favicon export
- ZIP downloads
- Manifest generation
- Browser editor wired to server-side generation, with download and download-again
- Platform-aware regular/dark/Apple Touch/manifest icon roles, with inherit-or-dedicated source selection and role-specific previews

### Phase 3

- Favicon health score
- Existing-site favicon checker
- Additional framework exports

## Tech stack

- Next.js (App Router)
- React and React Server Components by default
- TypeScript in strict mode
- Tailwind CSS
- Motion for React
- Sharp for server-side image processing
- Zod for runtime request validation
- ESLint
- Vitest
- Playwright
- npm

## Run locally

You need a recent Node.js release and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For a production verification:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm start
```

## End-to-end tests

Cross-browser coverage for the real upload → customize → generate → download flow lives under `e2e/` and runs with Playwright against a production build.

```bash
npx playwright install chromium firefox webkit
npm run test:e2e
```

`npm run test:e2e` builds the app and starts it on `http://127.0.0.1:3100` automatically; no separate server needs to be running first. Use `npm run test:e2e:ui` for interactive local iteration. Playwright reports and traces are written to `playwright-report/` and `test-results/`, which are git-ignored.

## Project structure

```text
src/
├── app/
│   ├── (english)/        # Root layout (<html lang="en">) for / and /generator
│   │   ├── layout.tsx
│   │   ├── page.tsx        # /
│   │   └── generator/page.tsx
│   ├── es/                # Root layout (<html lang="es">) for /es and /es/generator
│   │   ├── layout.tsx
│   │   ├── page.tsx        # /es
│   │   └── generator/page.tsx
│   ├── fonts.ts           # Shared next/font setup for both root layouts
│   └── api/
│       └── v1/
│           └── generate/  # Internal generation route handler (same-origin, not a public product surface)
├── components/
│   ├── editor/          # Shared editor state and controls
│   ├── generator/       # Generator page composition
│   ├── landing/         # Landing page composition and illustrative visuals
│   ├── layout/          # Surface-aware Header and page container
│   ├── motion/          # Reduced-motion-safe entrance animation wrapper
│   ├── previews/        # Role-aware live preview components (browser tab, search, iOS, Android/maskable)
│   └── upload/          # File selection and drag-and-drop UI
├── lib/
│   ├── api/              # Shared error contract, server response helper, browser generation client
│   ├── archive/           # ZIP and ICO container assembly
│   ├── export-profiles/   # Next.js favicon export profile
│   ├── i18n/              # Locale configuration, typed dictionaries, and route-path helpers
│   └── image/             # Client/server validation, decoding, and transformation
└── types/               # Shared favicon domain types
```

The (english) route group and the es/ segment are independent Next.js root layouts (see [Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)); the group name never appears in the URL. Legacy `/en` redirects are handled as static rules in `next.config.ts`; there is no proxy/middleware file.

Reusable implementation briefs can be kept under `prompts/`; permanent product decisions still belong in `idea.md`.

`e2e/` holds Playwright end-to-end tests (`playwright.config.ts` at the repository root configures them) covering landing/generator routing and language switching, the legacy `/en` redirects, keyboard upload and validation, real generation and downloads (including a configured dark-icon flow), localized failure/retry, and narrow-viewport/reduced-motion smoke checks for both surfaces.

## Status

Phase 1 and Phase 2 are both implemented. The product frontpage (`/`, `/es`) is separate from the generator tool (`/generator`, `/es/generator`); the generator's Generate button drives server-side generation (Next.js profile only) end to end across the regular, dark, Apple Touch, and manifest icon roles: it submits the current source images and settings, downloads the resulting ZIP automatically, and offers a download-again link and package summary, with accessible localized feedback for pending, success, and failure states. This flow has Playwright coverage across Chromium, Firefox, and WebKit, run locally with `npm run test:e2e` and in CI on every push and pull request.

## Coding-agent harness

The repository includes shared guidance for Codex and Claude Code:

- `AGENTS.md` is the canonical project context and engineering contract.
- `CLAUDE.md` imports the canonical instructions for Claude Code.
- `.agents/skills` contains the canonical project workflows.
- `.claude/skills` exposes those same workflows to Claude Code without maintaining duplicate copies.

Use `write-favforge-feature-prompt` to plan a clean-context implementation brief, `implement-favforge-feature` for product work, and `verify-favforge-change` for scoped validation before handoff.
