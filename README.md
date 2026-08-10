# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. A bilingual product frontpage explains the tool, and a dedicated generator route handles upload, customization, preview, and download.

## Canonical routes

| Route | Purpose | Language |
| --- | --- | --- |
| `/` | Product landing page | English |
| `/es` | Product landing page | Spanish |
| `/generator` | Upload, editor, previews, generation, and download | English |
| `/es/generator` | Upload, editor, previews, generation, and download | Spanish |
| `/api/v1/*` | Versioned API | Unlocalized |

English is unprefixed; Spanish is served under `/es`. Legacy `/en`-prefixed URLs permanently redirect to their unprefixed equivalents (`/en` → `/`, `/en/generator` → `/generator`, `/en/:path*` → `/:path*`), preserving any query string. `/` always renders the English landing page, even when the browser prefers Spanish — Spanish stays reachable through the language switcher and metadata alternates.

## Current features

- A bilingual landing page explaining previewing, customization, Next.js ZIP generation, and the public API, with purposeful, reduced-motion-safe Motion entrance animations
- A dedicated generator page with keyboard-accessible drag-and-drop upload for PNG, JPEG, and SVG files
- Local-only image handling with client-side type and 4 MB size validation and safe object URL cleanup
- Live scale, padding, background color, and transparency controls
- Browser tab, search result, and mobile icon previews
- Rounded, circular, and square mobile mask visualization
- Responsive layouts with accessible form controls, a keyboard-visible skip link, and surface-aware language switching
- Reduced-motion-aware transitions powered by Motion
- Versioned API health check at `GET /api/v1/health`
- Server-side favicon generation API at `POST /api/v1/generate`, producing a downloadable Next.js favicon package (ICO, PNG icons, web manifest, and integration README) from a validated PNG, JPEG, or SVG source
- The editor's Generate button calls that API directly: it disables the source and setting controls during generation, downloads the resulting ZIP automatically, and offers an accessible "download again" link and package summary — with localized pending, success, and error feedback and no lost editor state on failure

## API reference

### `GET /api/v1/health`

Returns `{ "status": "ok", "version": "1" }`.

### `POST /api/v1/generate`

Accepts `multipart/form-data` with three required fields:

- `image`: a PNG, JPEG, or SVG file, at most 4 MB.
- `settings`: a JSON string — `{ "scale": 50-150, "padding": 0-30, "background": "#RRGGBB", "transparent": boolean }` — with no missing or unknown keys.
- `profile`: currently only `"nextjs"`.

```bash
curl -X POST http://localhost:3000/api/v1/generate \
  -F "image=@logo.png;type=image/png" \
  -F 'settings={"scale":100,"padding":10,"background":"#ffffff","transparent":false}' \
  -F "profile=nextjs" \
  -o favforge-nextjs.zip
```

On success, returns `200` with `Content-Type: application/zip` and a `favforge-nextjs.zip` attachment containing `app/favicon.ico`, `app/icon.png`, `app/apple-icon.png`, `public/icons/icon-{192,512,maskable-512}.png`, `public/manifest.webmanifest`, and an integration `README.md`. Every request is rendered fresh from the source image; identical requests produce byte-identical archives.

Invalid requests return a JSON body of the form `{ "error": { "code": "...", "message": "...", "details": [] } }` with status `400` (malformed request/settings/profile), `413` (file over 4 MB), `415` (unsupported or mismatched image type), or `422` (corrupt, unsafe, or oversized image content).

The browser editor calls this same endpoint through a small typed client (`src/lib/api/generate-client.ts`) that never trusts the response: it checks the success content type and body size, and validates the shape of any JSON error before reading its code.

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
- Browser editor wired to the generation API, with download and download-again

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
│           ├── health/    # GET /api/v1/health route handler
│           └── generate/  # POST /api/v1/generate route handler
├── components/
│   ├── editor/          # Shared editor state and controls
│   ├── generator/       # Generator page composition
│   ├── landing/         # Landing page composition and illustrative visuals
│   ├── layout/          # Surface-aware Header and page container
│   ├── motion/          # Reduced-motion-safe entrance animation wrapper
│   ├── previews/        # Reusable live preview components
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

`e2e/` holds Playwright end-to-end tests (`playwright.config.ts` at the repository root configures them) covering landing/generator routing and language switching, the legacy `/en` redirects, keyboard upload and validation, real generation and downloads, localized failure/retry, and narrow-viewport/reduced-motion smoke checks for both surfaces.

## Status

Phase 1 and Phase 2 are both implemented. The product frontpage (`/`, `/es`) is separate from the generator tool (`/generator`, `/es/generator`); the versioned API exposes `GET /api/v1/health` and `POST /api/v1/generate` (Next.js profile only), and the generator's Generate button is connected to it end to end: it submits the current source image and settings, downloads the resulting ZIP automatically, and offers a download-again link and package summary, with accessible localized feedback for pending, success, and failure states. This flow now has Playwright coverage across Chromium, Firefox, and WebKit, run locally with `npm run test:e2e` and in CI on every push and pull request.

## Coding-agent harness

The repository includes shared guidance for Codex and Claude Code:

- `AGENTS.md` is the canonical project context and engineering contract.
- `CLAUDE.md` imports the canonical instructions for Claude Code.
- `.agents/skills` contains the canonical project workflows.
- `.claude/skills` exposes those same workflows to Claude Code without maintaining duplicate copies.

Use `write-favforge-feature-prompt` to plan a clean-context implementation brief, `implement-favforge-feature` for product work, and `verify-favforge-change` for scoped validation before handoff.
