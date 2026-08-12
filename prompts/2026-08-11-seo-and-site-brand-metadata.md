# Add production-ready SEO, social metadata, and FavForge site icons

## Mission

Make FavForge itself discoverable and shareable as a bilingual web product. Add a complete, truthful SEO foundation for the public landing, generator, and checker surfaces, and add FavForge’s own favicon/app-icon/manifest assets in the correct Next.js App Router locations.

This task is about FavForge’s site metadata and brand assets — never generated user favicon packages, uploaded source artwork, or the internal generation/check APIs.

## Read first

- `AGENTS.md`
- `idea.md`, especially product summary, route policy, product surfaces, and deployment constraints.
- `README.md`, canonical routes, current features, and Vercel setup.
- `package.json`
- `src/app/[lang]/layout.tsx`, `src/app/[lang]/locale.ts`, and every public `page.tsx` under `src/app/[lang]/`.
- `src/lib/i18n/config.ts`, `src/lib/i18n/routes.ts`, and `src/lib/i18n/dictionaries.ts`.
- `src/proxy.ts` and `next.config.ts`.
- Existing files under `src/app/` and `public/` to confirm what branded SEO assets do or do not exist.
- Current Next.js 16 official documentation for App Router Metadata, app icons, manifest, Open Graph/Twitter images, `robots`, and `sitemap` file conventions.

Inspect `git status` first and preserve all unrelated in-progress work.

## Current state

FavForge has localized titles/descriptions and canonical/hreflang alternates on individual public pages, but no root metadata baseline, production `metadataBase`, branded favicon/icon assets, web manifest, robots policy, sitemap, social preview image, or structured data. There is currently no `public/` asset set and no root `src/app/favicon.ico`, `icon`, `apple-icon`, `manifest`, `robots`, `sitemap`, or Open Graph metadata file.

Public human-facing routes are English unprefixed and Spanish under `/es`:

- `/`, `/es`
- `/generator`, `/es/generator`
- `/checker`, `/es/checker`
- `/your-favicon-is-ready`, `/es/tu-favicon-esta-listo`

The ready workspace is browser-result-specific and may be an empty recovery shell. `/api/v1/*` is private implementation detail, not a product surface.

## Required behavior

### 1. Establish one accurate site URL and reusable metadata baseline

- Add a small server-safe site-URL/SEO configuration module under `src/lib/` that reads one documented production environment variable (for example `SITE_URL`) and accepts only an absolute HTTPS origin in production. Normalize it without a trailing slash.
- Do not hard-code a guessed Vercel deployment, localhost, portfolio domain, author identity, social handle, pricing, ratings, or launch date.
- Local development, tests, and preview builds must continue to build without a production URL. In that case, preserve relative page metadata and omit only metadata that cannot be truthful without an absolute canonical origin (notably absolute sitemap/robots host entries). In production, make missing/invalid site URL configuration obvious and documented rather than silently emitting localhost or an incorrect canonical domain.
- Configure shared root metadata in the locale layout (or an equally central App Router location): product/application name, a sensible title template/default, default description, `metadataBase` when available, Open Graph defaults, Twitter card defaults, and a stable `robots` baseline appropriate for indexable public pages.
- Reuse page-specific localized metadata from the typed dictionaries. Avoid copy-pasting Open Graph/Twitter objects across every page; introduce a small typed helper only if it demonstrably removes repeated logic.

### 2. Make indexability and international metadata intentional

- Keep landing, generator, and checker indexable (`index, follow`) in both locales. They are real, stable product surfaces.
- Mark both ready-workspace variants as `noindex, nofollow` because they are transient, result-dependent pages and must not be indexed through an empty shell or `result` query.
- Preserve the existing canonical URL policy: English canonical URLs remain unprefixed; Spanish URLs remain `/es`-prefixed. Do not change routes, redirects, proxy behavior, or language-switching helpers.
- Ensure each indexable surface emits correct canonical and reciprocal `en`/`es` alternate-language metadata. Add an `x-default` alternate pointing to the English landing only if the Next.js Metadata types support it cleanly; do not bypass typed metadata with hand-written `<link>` tags.
- Ensure titles/descriptions for landing, generator, and checker are meaningful, distinct, localized, and faithful to the current product. Add typed dictionary SEO fields only where existing copy cannot provide an accurate surface-specific title/description.

### 3. Add FavForge’s own icon, manifest, and social-preview assets

Use Next.js file-based metadata conventions at the root of `src/app/`, so the assets apply to all localized public routes without manual `<head>` tags or per-page duplication:

- A real root `favicon.ico` for conventional browser compatibility.
- A modern FavForge app icon and Apple Touch icon in the appropriate `app` file-convention locations/formats.
- A root `manifest.ts` or `manifest.webmanifest` that truthfully describes FavForge as a web-based favicon generator/checker, uses an appropriate standalone display/theme/background configuration, and references only FavForge-owned app icons.
- A reusable Open Graph and Twitter social-preview image using the App Router image conventions. It should be a crisp, minimal FavForge brand composition — wordmark/mark, concise product proposition, and neutral/orange visual language — not a screenshot, stock image, or user-uploaded artwork.

Create a single coherent FavForge brand mark for these assets. It may be code-generated or use simple repository-native SVG/vector/raster generation with existing tooling; do not add an AI image, external image URL, icon library, or a new production dependency. Keep it legible at tiny favicon sizes and do not use any user upload or generated package asset as FavForge’s brand icon.

Prefer Next.js’s automatic file conventions over manually adding duplicate `icons`/`manifest` link declarations in page metadata. Verify the root icon/metadata files are not intercepted by `src/proxy.ts`; adjust the proxy matcher only if a real collision is demonstrated.

### 4. Add crawler discovery and honest structured data

- Add root `src/app/robots.ts` and `src/app/sitemap.ts` using typed Next.js MetadataRoute conventions.
- `robots` must allow the indexable public site, disallow `/api/`, include the sitemap URL only when a valid production `SITE_URL` is available, and explicitly avoid treating robots as access control.
- `sitemap` must include only stable indexable canonical pages: English and Spanish landing, generator, and checker. Exclude ready pages, any result query, API paths, Blob URLs, and legacy redirect aliases. Use no fake `lastModified`; omit it unless a real source exists.
- Add concise JSON-LD only where it is truthful and useful: a `WebApplication`/`SoftwareApplication` or `WebSite` description on the landing page is sufficient. It must use the configured production URL when present, current localized product description, and no fabricated reviews, offers, ratings, organization/person facts, or unsupported claims. Serialize safely and keep it server-rendered.

### 5. Documentation and verification support

- Update `README.md` with the required `SITE_URL` production configuration, the SEO files/URLs provided, and a brief instruction for checking deployed metadata, `/robots.txt`, `/sitemap.xml`, manifest, and icons.
- Update `idea.md` only if its architecture/roadmap description needs to record this SEO capability; do not add a broad marketing roadmap unrelated to the change.
- Add/update focused automated tests for URL normalization/validation, sitemap route membership, robots behavior with/without the configured origin, metadata index/noindex intent, and the public availability/content type of the special metadata routes where the existing test setup supports it.

## Scope boundaries

In scope:

- Technical/on-page SEO metadata, site-owned icons/manifest/social preview, crawler discovery, truthful JSON-LD, route-specific indexing policy, tests, and documentation.

Out of scope:

- Changing UI layout/copy beyond necessary metadata strings, content/blog pages, keyword stuffing, analytics, Search Console submission, backlinks, paid marketing, tracking pixels, external image hosting, or generated user-package behavior.
- Indexing `/api`, ready-result URLs, Blob URLs, source uploads, or any transient/private output.
- A public API, automatic language redirects, or route-policy changes.

## Implementation constraints

- Follow all App Router, strict TypeScript, typed i18n, privacy, and Vercel rules in `AGENTS.md`.
- Use current Next.js 16 file conventions and `Metadata`/`MetadataRoute` types; do not implement raw route handlers for files Next already handles through metadata conventions.
- Keep root asset generation deterministic and build-safe. Do not require an unavailable external service, secret, network fetch, canvas dependency, or browser API at build time.
- Treat site URL configuration separately from client/public generation settings; never leak Vercel Blob credentials, signed URLs, or internal API details into metadata, manifests, JSON-LD, sitemap, robots, social images, or page source.
- Do not emit `noindex` on the landing/generator/checker merely because the deployment is a preview; use the documented site URL/production boundary deliberately and test it.
- Keep all existing per-page metadata alternates correct. When metadata inheritance/overrides could replace nested Open Graph fields, compose objects carefully rather than accidentally dropping titles, descriptions, images, or locale information.

## Acceptance criteria

- Every public indexable page has a localized, distinct title/description; correct canonical and reciprocal alternate-language links; accurate Open Graph/Twitter metadata; and a production absolute URL whenever `SITE_URL` is configured.
- Ready-workspace pages are `noindex, nofollow`, including URLs with `?result=...`; they do not appear in the sitemap.
- `/robots.txt` and `/sitemap.xml` are served through Next.js metadata conventions, include only the intended routes/policy, and never expose internal/private URLs.
- FavForge itself has a cohesive favicon, app icon, Apple Touch icon, manifest, and social-share preview rendered by standard App Router conventions, with no manually duplicated head links.
- The manifest describes FavForge itself and contains only its own static icon URLs.
- Landing JSON-LD is valid, localized/truthful, safely serialized, and has no invented claims.
- The app builds locally without a production site URL; production configuration is documented and invalid/missing production URL behavior is explicit.
- Existing user favicon generation, Blob-result storage, checker behavior, route policy, and UI interactions are unchanged.
- No new dependency or external asset/service is added.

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

Manually verify locally and, once `SITE_URL` is configured on a Vercel preview/production deployment:

- View page source/head for each English/Spanish landing, generator, checker, and ready route; confirm title, description, canonical, hreflang, robots, social metadata, and no duplicate icon/manifest declarations.
- Request `/favicon.ico`, the modern icon, Apple icon, `/manifest.webmanifest` (or its framework-generated equivalent), `/robots.txt`, `/sitemap.xml`, and social image routes; confirm successful responses and sensible content types.
- Inspect the sitemap: it contains exactly six stable canonical URLs and no API, ready, query, Blob, or redirect-alias URL.
- Inspect social previews with a metadata debugger after deployment; confirm they use FavForge-owned brand imagery and localized title/description where appropriate.
- Test narrow browser tabs, iOS/Android add-to-home-screen behavior where devices are available, and confirm the icon remains legible at small sizes.

## Handoff

Summarize the SEO decisions, generated asset locations, configuration required before production, changed files, and verification results. Clearly distinguish local metadata tests from deployed crawler/social-platform validation, and preserve unrelated work.
