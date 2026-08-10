# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. This repository currently contains the first product slice: upload an image, adjust its presentation, preview it live, and generate and download a real Next.js favicon package.

## Current features

- Keyboard-accessible drag-and-drop upload for PNG, JPEG, and SVG files
- Local-only image handling with client-side type and 4 MB size validation and safe object URL cleanup
- Live scale, padding, background color, and transparency controls
- Browser tab, search result, and mobile icon previews
- Rounded, circular, and square mobile mask visualization
- Responsive editor layout with accessible form controls
- English and Spanish interfaces at `/en` and `/es`
- Browser-language routing with an accessible locale switcher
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
│   ├── [locale]/        # Localized App Router pages and layout
│   └── api/
│       └── v1/
│           ├── health/    # GET /api/v1/health route handler
│           └── generate/  # POST /api/v1/generate route handler
├── components/
│   ├── editor/          # Shared editor state and controls
│   ├── layout/          # Header and page container
│   ├── previews/        # Reusable live preview components
│   └── upload/          # File selection and drag-and-drop UI
├── lib/
│   ├── api/              # Shared error contract, server response helper, browser generation client
│   ├── archive/           # ZIP and ICO container assembly
│   ├── export-profiles/   # Next.js favicon export profile
│   ├── i18n/              # Locale configuration and typed dictionaries
│   └── image/             # Client/server validation, decoding, and transformation
├── proxy.ts             # Locale detection and URL redirects
└── types/               # Shared favicon domain types
```

Reusable implementation briefs can be kept under `prompts/`; permanent product decisions still belong in `idea.md`.

`e2e/` holds Playwright end-to-end tests (`playwright.config.ts` at the repository root configures them) covering locale routing, keyboard upload and validation, real generation and downloads, localized failure/retry, and a narrow-viewport/reduced-motion smoke check.

## Status

Phase 1 and Phase 2 are both implemented. The versioned API exposes `GET /api/v1/health` and `POST /api/v1/generate` (Next.js profile only), and the browser editor's Generate button is connected to it end to end: it submits the current source image and settings, downloads the resulting ZIP automatically, and offers a download-again link and package summary, with accessible localized feedback for pending, success, and failure states. This flow now has Playwright coverage across Chromium, Firefox, and WebKit, run locally with `npm run test:e2e` and in CI on every push and pull request.

## Coding-agent harness

The repository includes shared guidance for Codex and Claude Code:

- `AGENTS.md` is the canonical project context and engineering contract.
- `CLAUDE.md` imports the canonical instructions for Claude Code.
- `.agents/skills` contains the canonical project workflows.
- `.claude/skills` exposes those same workflows to Claude Code without maintaining duplicate copies.

Use `write-favforge-feature-prompt` to plan a clean-context implementation brief, `implement-favforge-feature` for product work, and `verify-favforge-change` for scoped validation before handoff.
