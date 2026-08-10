# FavForge

FavForge is a developer-focused favicon workspace for turning one source image into a polished, framework-ready favicon package. This repository currently contains the first product slice: upload an image, adjust its presentation, and inspect it in useful live previews.

## Current features

- Keyboard-accessible drag-and-drop upload for PNG, JPEG, and SVG files
- Local-only image handling with file validation and safe object URL cleanup
- Live scale, padding, background color, and transparency controls
- Browser tab, search result, and mobile icon previews
- Rounded, circular, and square mobile mask visualization
- Responsive editor layout with accessible form controls
- English and Spanish interfaces at `/en` and `/es`
- Browser-language routing with an accessible locale switcher
- Reduced-motion-aware transitions powered by Motion

## Planned features

### Phase 1

- Image upload
- Editor
- Live previews

### Phase 2

- Server-side image generation
- Next.js favicon export
- ZIP downloads
- Manifest generation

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
- ESLint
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
npm run lint
npm run typecheck
npm run build
npm start
```

## Project structure

```text
src/
├── app/
│   └── [locale]/        # Localized App Router pages and layout
├── components/
│   ├── editor/          # Shared editor state and controls
│   ├── layout/          # Header and page container
│   ├── previews/        # Reusable live preview components
│   └── upload/          # File selection and drag-and-drop UI
├── lib/
│   ├── i18n/            # Locale configuration and typed dictionaries
│   └── image/           # Image file validation (processing comes later)
├── proxy.ts             # Locale detection and URL redirects
└── types/               # Shared favicon domain types
```

Reusable implementation briefs can be kept under `prompts/`; permanent product decisions still belong in `idea.md`.

## Status

Phase 1 foundation is implemented. FavForge does not upload files, generate favicon assets, or create downloads yet; all current editing and preview work stays in the browser.

## Coding-agent harness

The repository includes shared guidance for Codex and Claude Code:

- `AGENTS.md` is the canonical project context and engineering contract.
- `CLAUDE.md` imports the canonical instructions for Claude Code.
- `.agents/skills` contains the canonical project workflows.
- `.claude/skills` exposes those same workflows to Claude Code without maintaining duplicate copies.

Use `write-favforge-feature-prompt` to plan a clean-context implementation brief, `implement-favforge-feature` for product work, and `verify-favforge-change` for scoped validation before handoff.
