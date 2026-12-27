# FavForge

FavForge is a bilingual (English/Spanish) favicon workspace: upload one source image, customize it across every platform role, preview the result live, and export a complete, framework-ready favicon package.

**Live routes:** `/` and `/generator` (English) · `/es` and `/es/generator` (Spanish) · `/checker` and `/es/checker` (1–10 SEO score for any public page, favicon included)

## Highlights

- **Light and dark theme** — follows the operating system until the visitor picks one with the header toggle; the choice is stored in the browser. Colors are semantic tokens in `src/app/globals.css`.
- **Platform-aware editor** — independent scale/padding/background controls for the regular browser icon, an optional dark-theme icon, the Apple Touch icon, and the Android web-app-manifest icon, each with its own live preview (browser tab, search result, iOS home screen, Android maskable safe area).
- **Server-side generation** — a Next.js route handler validates uploads and settings, rasterizes and composites every icon variant with `sharp`, and assembles a universal web-root package (`favicon.ico`, PNGs, `site.webmanifest`) plus install instructions.
- **Private, expiring downloads** — generated files are uploaded to a private Vercel Blob store and served back as one-hour signed URLs; nothing is ever written to public storage or kept longer than necessary.
- **SEO checker** — point it at any public page and get a 1–10 score with prioritized fixes across indexing, title and description, content, social sharing, technical basics, and favicon/Apple Touch/manifest correctness. Start from the landing page or `/checker`: a pixel board shows every check, and each area links to its details. It is stateless and rule-based, covers on-page and technical SEO only (not speed, backlinks, or rankings), and uses an SSRF-hardened fetch boundary (DNS-pinned, public-IP-only, bounded redirects and byte caps).
- **Full i18n routing** — canonical unprefixed English + `/es` Spanish routes, reciprocal hreflang alternates, and language switching that preserves the current surface.
- **Accessible by default** — keyboard-operable drag-and-drop, visible focus states, reduced-motion-safe transitions, and semantic form controls throughout.

## Tech stack

Next.js (App Router) · React Server Components · TypeScript (strict) · Tailwind CSS · Motion · Sharp · Zod · Vercel Blob · Vitest · Playwright

## Run locally

Requires Node.js 24 and npm.

```bash
npm install
cp .env.example .env.local   # add a Vercel Blob token to use generation locally
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Vitest unit tests
npm run test:e2e    # Playwright, against a production build
npm run build        # Production build
```

## Project structure

```text
src/
├── app/                 # Routes (App Router): locale layout, generator, checker, API
├── components/          # Editor, previews, upload, layout, motion
├── lib/                 # Image processing, archive/export, checker, i18n, SEO — framework-agnostic
└── types/               # Shared domain types

public/    # Static site assets
e2e/       # Playwright end-to-end tests
```

## License

See [LICENSE](LICENSE). The source is available to read, but copying, redistribution, modification, and commercial use are not permitted without permission.
