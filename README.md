# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. A bilingual product frontpage explains the tool, and a dedicated generator route handles upload, customization, preview, and download.

## Canonical routes

| Route | Purpose | Language |
| --- | --- | --- |
| `/` | Product landing page | English |
| `/es` | Product landing page | Spanish |
| `/generator` | Upload, editor, previews, generation, and download | English |
| `/es/generator` | Upload, editor, previews, generation, and download | Spanish |
| `/checker` | Existing-site favicon checker | English |
| `/es/checker` | Existing-site favicon checker | Spanish |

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
- Server-side generation of one universal web-root favicon package, followed by a browser-local setup workspace for HTML, React, Next.js, Rails, Node, Node CLI, Gulp, Grunt, and ASP.NET Core
- Output settings before the Generate button: a root-relative favicon path prefix applied to the manifest's icon URLs, an optional cache-busting version string appended to those URLs, and a toggle to skip embedding FavForge's creator metadata in generated raster images
- The editor's Generate button triggers that processing directly: it disables the source and setting controls during generation, downloads the resulting ZIP automatically, and offers an accessible "download again" link and package summary — with localized pending, success, and error feedback and no lost editor state on failure

## Generated packages

The generator produces `favforge-favicon-package.zip`, a universal web-root package. A successful generation uploads every generated asset plus that ZIP to a **private** Vercel Blob store under an unguessable per-job prefix, and the generation route returns a typed JSON result with a one-hour, GET-only signed URL for each file. The browser stores only that typed result (URLs and metadata, never the file bytes) in IndexedDB for the same one hour, and opens it at `/your-favicon-is-ready` (or `/es/tu-favicon-esta-listo`); the route itself is shareable only as an empty shell, not as a download link. Package contents depend on what was configured:

- `favicon.ico`, `favicon-96x96.png`, `apple-touch-icon.png`, `site.webmanifest`, and `web-app-manifest/` assets; `favicon.svg` and dedicated dark assets are included only when applicable.
- `README.md` — universal web-root placement and matching markup. The ready workspace provides one copyable universal markup block and manual guidance to locate the target project's actual public asset directory and shared metadata integration point.

Every asset is rendered fresh from its own original source; identical uploads and settings produce the same set of generated files. Generated raster images embed a small creator-metadata tag by default (the same convention used by image editors); the "Skip metadata injection" output setting omits it. The source image's own embedded metadata, if any, is never carried into the output.

Generation happens through an internal, same-origin request handler under `src/app/api/v1/generate` — an implementation detail of the web app, not a published product surface. It is not documented for external or programmatic use, and this refactor does not add network-level access control to it (see [idea.md](idea.md) for the current security posture). The browser editor calls it through a small typed client (`src/lib/api/generate-client.ts`) that never trusts the response: it validates the JSON result's shape, including that every asset/ZIP URL is HTTPS and that `expiresAt` is still in the future, and validates the shape of any error before reading it. Invalid uploads, settings, or storage failures produce a localized, user-facing error message without exposing server details or signed URLs. If Blob storage is not configured, generation fails with a clear localized error rather than falling back to any local/disk storage.

### Copy AI installation prompt

The ready workspace's **Copy AI installation prompt** button builds a localized brief for an external coding assistant (Codex, Claude Code, etc.). It contains `curl --fail --location` commands for each generated asset's signed URL, the ZIP URL as an optional single-file backup, and an explicit one-hour expiry warning. The receiving agent is instructed to inspect the target repository first, determine whether it is a browser-delivered project, discover its actual public asset directory and one shared metadata/head integration point, and then choose the appropriate installation mechanism from that evidence. The prompt is built by a pure module (`src/lib/ai-install-prompt.ts`) and never includes storage credentials, a write/delete URL, the browser-local result id, or an invented endpoint.

### Object storage cleanup

Stored job objects are deleted independently of signed-URL expiry (which is what actually stops a URL from resolving) by an authenticated cron route, `GET /api/v1/cron/cleanup`, requiring `Authorization: Bearer $CRON_SECRET`. `vercel.json` schedules it hourly. It paginates safely, deletes only expired job objects under the `results/` prefix, and treats a missing or already-deleted object as success (idempotent) — see `src/lib/storage/results-storage.ts`.

### Required Vercel configuration

Before deploying, create and connect a **private** Vercel Blob store and set:

- `BLOB_READ_WRITE_TOKEN` — the store's read-write token, for preview and production environments.
- `CRON_SECRET` — a strong random secret; Vercel Cron sends it automatically as `Authorization: Bearer $CRON_SECRET` for scheduled invocations.

Both are server-only environment variables; they must never reach the client bundle.

## Favicon checker

`/checker` and `/es/checker` let a visitor enter any public website URL and get a stateless, evidence-based audit of its favicon setup — nothing is stored, and a report only exists in the active browser session. The checker fetches the page once, discovers `<link>`-declared icon/manifest URLs, fetches a bounded set of those assets, and reports:

- **Classic and SVG favicon** — whether a declared SVG favicon is reachable and square, whether a declared 96×96 PNG favicon is reachable and correctly sized, and whether `favicon.ico` (declared or at the conventional root fallback) is reachable and includes 16×16, 32×32, and 48×48 frames.
- **Search readiness** — whether a usable square icon (SVG, or raster at least 48×48) is available for search-result display; this is a plausibility check, not a guarantee of Google's behavior.
- **Apple Touch icon** — whether `apple-touch-icon` is declared, reachable, square, and exactly 180×180, plus the page title likely used as the iOS home-screen label.
- **Web app manifest / Android** — whether the manifest is declared, reachable, and valid JSON; whether it has non-empty name/short name/background/theme color fields; whether it declares reachable, correctly sized 192×192 and 512×512 icons; and whether a square maskable icon is present (missing maskable support is a warning, not a required failure).

A report is "perfect" only when every required check passes with zero warnings or failures; otherwise the summary is "needs attention" (warnings only) or "incomplete" (at least one failure). Findings carry stable IDs, a category, a severity (`pass`/`warning`/`fail`/`info`), a localized message key the browser maps to its own dictionary copy, and optional short evidence (a normalized path or dimensions) — the server never returns raw HTML, raw manifest text, request headers, resolved IP addresses, or stack traces.

Checking happens through an internal, same-origin route under `src/app/api/v1/check` (Node.js runtime) — not a published or documented API. Its remote-fetch boundary (`src/lib/checker/fetcher.ts`) is SSRF-safe by construction: it resolves DNS itself via a custom `lookup` function supplied to Node's `http`/`https` `request()`, rejects the request if every resolved address falls in a disallowed range (loopback, unspecified, RFC1918/private, link-local, CGNAT, multicast, reserved/documentation, or IPv4-mapped/private IPv6), and only then connects to a validated address — it never calls plain global `fetch()` for the outbound request, since that would re-resolve DNS after validation. Every redirect (capped at 3) is revalidated the same way before being followed. Requests carry no credentials, enforce a per-request timeout, a per-response byte cap, and a shared per-check time/asset budget (`src/lib/checker/limits.ts`), and the checker only ever fetches the submitted document, its declared icon/manifest URLs, and the conventional `/favicon.ico` fallback — it never crawls further, renders the page, or executes scripts. HTML `<link>` discovery uses `node-html-parser` (a small, dependency-light DOM parser) rather than ad-hoc regex; ICO frame directories are parsed directly from the well-documented fixed binary layout (no dependency needed); fetched images are decoded with the same guarded-`sharp` decode-bomb protections (`limitInputPixels`, `unlimited: false`) used for uploads, and SVG bytes are only ever scanned as text against the existing unsafe-content denylist — remote markup is never injected into FavForge's DOM. The browser client (`src/lib/api/check-client.ts`) mirrors the generation client's defensive posture: it validates response content type and report shape before rendering, and preserves the entered URL on error.

**Before production deployment, configure an external/edge rate limit for `/api/v1/check`** (for example through Vercel's protection/rate-limiting configuration) — this repository does not implement one, and an in-process/in-memory limiter would not be effective across Vercel's distributed function instances. A passing checker report is an audit, not a certification: real browser, search-engine, and OS behavior can still vary.

## Planned features

### Phase 1

- Image upload
- Editor
- Live previews

### Phase 2 (complete)

- Server-side image generation
- Universal favicon assets with stack-agnostic manual installation guidance and a repository-led AI installation prompt
- ZIP downloads
- Manifest generation
- Browser editor wired to server-side generation, with download and download-again
- Platform-aware regular/dark/Apple Touch/manifest icon roles, with inherit-or-dedicated source selection and role-specific previews

### Phase 3

- Existing-site favicon checker (complete — see "Favicon checker" above; requires an external/edge rate-limit configuration before production deployment)
- Expiring private object storage and signed-URL result handoff (complete — see "Generated packages" above)
- AI-installation-prompt copy action for coding assistants (complete — see "Copy AI installation prompt" above)
- Favicon health score
- Additional framework exports

## Tech stack

- Next.js (App Router)
- React and React Server Components by default
- TypeScript in strict mode
- Tailwind CSS
- Motion for React
- Sharp for server-side image processing
- Zod for runtime request validation
- node-html-parser for bounded `<link>` discovery in the favicon checker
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
│   ├── [lang]/            # Validated locale layout (<html lang>) and shared product pages
│   │   ├── layout.tsx
│   │   ├── page.tsx        # /es (and internal /en for unprefixed English)
│   │   ├── generator/page.tsx
│   │   ├── checker/page.tsx
│   │   └── [readySlug]/page.tsx
│   ├── fonts.ts           # Shared next/font setup for the locale layout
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

The validated `[lang]` tree is the one localized page implementation. A narrow `src/proxy.ts` internally rewrites only the known unprefixed English page routes to its `en` branch, so the browser continues to show canonical English URLs. Spanish routes use the `es` branch directly; the ready-workspace page validates its locale-specific slug. Legacy `/en` redirects are still handled as static rules in `next.config.ts`.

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
