# FavForge — Favicon Generator and Preview Studio

> Upload one source image, preview it across real-world contexts, and download a ready-to-use favicon package from the web app.

## 1. Product summary

FavForge is a developer-focused web application for generating complete favicon and app-icon packages from a PNG, JPEG, or SVG source.

It solves four related problems:

1. **Generation** — create the files a modern website actually needs.
2. **Previewing** — show how artwork behaves in browser tabs, search results, mobile home screens, and masked icon contexts.
3. **Integration** — generate one universal web-root package, then provide browser-local manual guidance and a repository-led AI installation prompt that adapt to the target project's real asset and metadata conventions.
4. **Validation** — identify missing, incorrectly sized, or poorly configured favicons on an existing website.

FavForge is inspired by tools such as RealFaviconGenerator, but it should have its own product experience, visual design, terminology, and implementation.

The core promise is simple: a developer should get a dependable result in a few minutes without first researching every browser and platform convention. FavForge should turn that complexity into sensible defaults, visual feedback, and explicit integration steps.

## 2. Product shape: one web interface

FavForge is one public product surface: a polished browser-based editor for people. There is no public API, developer portal, or programmatic integration path — generation is a private, same-origin implementation detail that only the web app calls.

For the first versions, the whole product lives in one Next.js application deployed on Vercel:

```text
Browser
   │
   ▼
┌───────────────────────────────┐
│ Next.js application           │
│                               │
│ Public routes                 │
│ - / and /es (landing)         │
│ - /generator and /es/generator│
│ - /checker and /es/checker    │
│                               │
│ Internal routes                │
│ - /api/v1/generate            │
│ - /api/v1/check               │
│ - same-origin, browser-only   │
│          │                    │
│          ▼                    │
│ Validation, image pipeline,   │
│ and SSRF-safe remote fetcher  │
└───────────────────────────────┘
```

In the repository, the internal generation route handler lives under `src/app/api` as an App Router route handler (`src/app/api/v1/generate/route.ts`, exposed at `/api/v1/generate`). The `api` naming and filesystem location are retained implementation detail, not a public product name — this route is not documented, versioned, or offered for external or programmatic use. It remains reachable over the network like any unauthenticated same-origin route handler; see "Security and operational limits" below for what that does and does not mean.

English is the unprefixed, canonical default language; Spanish is served under an explicit `/es` prefix. The product landing page lives at `/` and `/es`; the generator tool lives at `/generator` and `/es/generator`. `/` always renders in English regardless of browser language — automatic `Accept-Language`-based redirecting was deliberately removed in favor of a stable, linkable, crawlable default with Spanish reachable through the language switcher and metadata alternates. Legacy `/en`-prefixed URLs permanently redirect to their unprefixed equivalents.

This monolithic structure keeps the portfolio project easy to understand and deploy. The frontend calls the internal generation route over same-origin HTTP, including in Vercel preview deployments. The processing layer should remain independent of React and route handlers so it can be extracted into a worker or separate service later if scale or platform limits require it.

## 3. Responsibilities

### Frontend

The frontend owns:

- File selection and immediate client-side validation.
- Fast, approximate previews using CSS and browser APIs.
- Editor state and accessible controls.
- Calling the internal generation route for definitive processing.
- Displaying validation and processing errors.
- Downloading the returned package.
- Showing universal installation guidance and a repository-led AI installation prompt.

### Generation service (internal)

The internal generation route owns:

- Treating every request as untrusted input.
- Validating MIME type, file signature, size, dimensions, and settings.
- Decoding and normalizing source artwork safely.
- Applying scale, padding, background, fit, and masking rules.
- Generating all required raster and vector outputs.
- Creating manifests and universal installation instructions.
- Packaging generated files into a ZIP.
- Returning predictable error responses without leaking implementation details.
- Inspecting existing sites in the future.

### Shared domain layer

Types, validation rules, universal export generation, and processing functions should live outside UI components and route handlers.

```text
src/
├── app/
│   ├── api/                          # Internal generation route (not a public surface)
│   │   └── v1/
│   │       ├── generate/route.ts
│   │       └── check/route.ts       # Phase 3, internal, browser-only
│   ├── [lang]/                      # Validated locale layout and shared localized pages
│   │   ├── layout.tsx                # <html lang> for en or es
│   │   ├── page.tsx                  # Landing page
│   │   ├── generator/page.tsx
│   │   ├── checker/page.tsx
│   │   └── [readySlug]/page.tsx      # Locale-specific ready-workspace slugs
│   └── ...
├── components/
│   ├── editor/
│   ├── generator/
│   ├── landing/
│   ├── layout/
│   ├── motion/
│   ├── previews/
│   └── upload/
├── lib/
│   ├── api/                         # Internal response/error contract and browser generation client
│   ├── export-profiles/             # One universal web-root package generator
│   ├── i18n/                        # Locale config, dictionaries, and route-path helpers
│   ├── image/                       # Validation and processing pipeline
│   └── archive/                     # ZIP assembly
└── types/
```

Folders should be introduced when their first implementation is added; this is a target structure, not a reason to create empty placeholders.

The public URL policy remains asymmetric even though the implementation is parameterized: `src/proxy.ts` rewrites only the known unprefixed English product pages to the internal `en` branch, while Spanish reaches the `es` branch directly. The browser URL never changes during that internal rewrite. Static `/en` redirect rules remain in `next.config.ts`, so legacy English-prefixed links retain their permanent canonical redirects.

## 4. Why build it?

Favicons look simple, but modern websites require several formats, sizes, metadata declarations, and platform-specific variations. A developer should be able to:

- Upload one good source image.
- See cropping or readability problems immediately.
- Adjust padding, scale, background, and masking.
- Generate a correct, reproducible output package.
- Download everything as a ZIP.
- Copy universal installation markup and a repository-led AI installation prompt.
- Check an existing page's SEO, favicon included, and see what to fix first.

The project demonstrates frontend product design, image processing, server-side generation, TypeScript, accessibility, validation, downloadable artifact generation, and developer experience without requiring unnecessary infrastructure.

### Product surfaces

The product can grow into three related surfaces without trying to launch all of them at once:

1. **Generator** — the primary editor and export workflow.
2. **Checker** — a single-page SEO audit with a 1–10 score, prioritized fixes, and detailed favicon results.
3. **Guides** — concise reference material explaining formats, platforms, integration, and common failures.

A built-in logo maker is not part of the initial scope. FavForge begins with user-provided artwork and can consider basic source creation only after the generation and checker experiences are strong.

## 5. Technical direction

### Core

- Next.js with the App Router
- React Server Components by default
- Client Components only for browser interaction
- TypeScript in strict mode
- Tailwind CSS
- Motion for purposeful UI transitions and effects
- ESLint
- npm

### Processing

FavForge should use a hybrid model:

- The browser provides immediate, approximate visual previews.
- The internal generation route performs deterministic final rendering and packaging.
- The generated result from that route is the source of truth.

An image library such as `sharp` can perform server-side decoding, resizing, compositing, and format conversion. A ZIP library can assemble the final download. These dependencies should be added only when the generation pipeline is implemented.

### Validation

A schema validator such as Zod may be introduced with the generation route. Validation should cover both structured settings and uploaded files. TypeScript types alone do not validate runtime input.

### Testing

- Unit tests for settings validation, universal export generation, and transformation calculations.
- Integration tests for generation-route status codes, content types, and generated archive contents.
- Playwright tests for upload, customization, generation, download, and keyboard access.

## 6. Product principles

### Fast

Users should go from upload to download in a couple of minutes. Local previews should never wait on the network.

### Visual

Users should not need to understand favicon specifications before using the tool. Previews should reveal cropping, contrast, and safe-area problems.

### Developer-friendly

Every export should answer: “What files do I put where, and what code do I need?” Generation feedback and errors should be equally clear.

### Simple infrastructure, not overbuilt

The frontend calls one internal generation route, but FavForge does not need microservices, a database, queues, or user authentication for the generation flow. Generation computation itself remains stateless and synchronous; the one piece of infrastructure it now owns is a private Vercel Blob store used purely for short-lived result retention (see "Expiring result storage" below), not a job queue, database, or asynchronous processing pipeline. Introduce further infrastructure only for a demonstrated need.

### Opinionated defaults

Provide safe defaults and keep advanced controls out of the primary flow until users need them.

### Original

Use existing favicon tools as domain inspiration, not as visual templates. FavForge should have its own design system, information architecture, copy, previews, and export experience.

### Confidence without research

Users should not have to decide how many touch icons to create or memorize format support. FavForge owns those choices in its maintained universal package and explains only the decisions that affect the user's design.

## 7. Main user flow

### Step 1 — Upload

Supported input:

- PNG
- JPEG
- SVG

Initial rules:

- Maximum aggregate direct-upload size across all selected source files: 4 MB, leaving room for multipart metadata within Vercel Function request limits.
- Raster dimensions must be within a safe processing limit.
- Square artwork is recommended but not required.
- Transparent backgrounds are supported.
- Client validation improves feedback, but the internal generation route repeats every security-relevant check.

After upload, show the original image and move the user into the editor.

### Step 2 — Customize

The editor is organized around four icon roles rather than one shared settings object. The regular icon selected at upload is canonical; the other three roles start by inheriting its source and layout settings and can diverge only once the user explicitly picks a dedicated file for that role ("use another icon" always means an explicit, keyboard-accessible PNG/JPEG/SVG picker — never a remote URL). Returning a role to inheritance discards its dedicated settings and revokes its object URL.

- **Regular browser icon** — scale, padding, background color, transparent background. This is the default rendering used almost everywhere.
- **Dark-theme browser icon** (optional) — inherits the regular icon and settings until a dedicated source is chosen; the same layout controls as the regular icon, including transparency. When left inherited, no separate dark asset is produced at all.
- **Apple Touch icon (iOS)** — inherit-or-dedicated source and layout controls, but always renders with an opaque background (iOS does not reliably support transparency here) and offers an optional app-name field. An empty app name is valid and means iOS falls back to the page title; it is a labeling convention, not embedded in the PNG.
- **Web app manifest (Android)** — inherit-or-dedicated source and layout controls (including transparency for the normal icon), plus manifest identity: a required app name, an optional short name that falls back to the app name when blank, and separate manifest background and theme colors. The maskable variant always renders with a safe, opaque background regardless of the transparency setting, independent of the normal manifest icon's transparency.

Discontinued platform assets (Windows Metro tiles, MacBook Touch Bar icons) are out of scope and are not offered as configuration.

Below the four icon roles, before the Generate action, output settings apply across the whole package: a normalized root-relative favicon path prefix (default `/`) applied to manifest and markup URLs; an optional cache-busting version appended as `?v=<version>`; and a toggle to skip FavForge's small creator-metadata tag in generated raster images. The path grammar permits only safe URL segments and rejects dot segments, query, fragment, quotes, backslashes, and markup delimiters.

The browser updates visual previews immediately for every role. When the user generates a package, the frontend sends the regular source plus any dedicated role sources and the full structured settings, including output settings, to the internal generation route.

### Step 3 — Preview

Preview components are role-aware and should include:

- Browser tab and search-result previews on light and dark surfaces, using the regular icon for light and the effective dark icon (dedicated or inherited) for dark.
- An iOS home-screen preview using the Apple Touch settings and its effective source, with the configured (or fallback) app name.
- An Android home-screen preview using the manifest icon settings and its effective source, with a rounded/circle/square mask switcher.
- A maskable safe-area visualization showing what a circular mask would crop, using the enforced opaque background.

The goal is useful visual testing, not a pixel-perfect clone of a specific browser, search engine, or OS.

### Step 4 — Generate

The frontend validates settings and the aggregate 4 MB source-file budget, then submits a multipart request with the regular source, dedicated role sources, and structured settings. The server repeats those checks, renders each target from its original source, stores the assets and ZIP privately, and returns a typed JSON result containing one-hour signed GET URLs. The browser stores that result in IndexedDB and opens the localized ready workspace.

### Step 5 — Integrate

After generation, the UI should show:

- A download action.
- A summary of generated files.
- Universal web-root paths and markup.
- Stack-aware manual and AI installation guidance.
- Warnings that do not prevent a valid export.

## 8. Internal generation route design

The generation route is an internal implementation detail the frontend calls, not a published product contract. It is free to evolve alongside the frontend without preserving compatibility for outside consumers.

### Generate request

Accepts `multipart/form-data`:

- `image`: PNG, JPEG, or SVG file.
- `settings`: JSON containing validated icon settings.
The aggregate size of all image fields must remain at or below 4 MB so multipart framing and settings stay below the platform's ordinary 4.5 MB request ceiling.

On success, return `200 OK` JSON with signed asset and ZIP URLs, authoritative expiry, output settings, and optional-role flags. There is no public profile selector or direct ZIP response.

The first implementation should generate synchronously. An asynchronous job model should only be introduced if real processing time or deployment limits make synchronous responses unreliable.

### Checker request — implemented

`POST /api/v1/check` accepts a small JSON body (`{ "url": string }`) naming a public website on port 80 or 443, and returns a versioned report DTO with a 1–10 SEO score, six scored sections, prioritized fixes, discovered favicon states, and bounded PNG preview data URLs. Like generation, this stays an internal route behind the browser Checker surface (`/checker`, `/es/checker`), not a published API.

The score is rule-based and covers only the submitted page: indexing (3 points), title and description (2), content (2), social sharing (1), technical basics (1), and favicon (1). Rules live in `src/lib/checker/seo-rules.ts` and scoring in `src/lib/checker/score.ts`. A page blocked by `noindex` or `robots.txt` scores 3 at most, and the minimum is 1. Checks that cannot be verified, and content that needs JavaScript to appear, leave the total instead of costing points. Pages that answer with status 400 or above, or that are not HTML, return an error instead of a score. Speed, backlinks, and rankings are not measured.

The route is stateless and synchronous — no site, screenshot, report, HTML, or fetched image is stored; a report exists only in the requesting browser's active session. Its remote-fetch boundary (`src/lib/checker/fetcher.ts`) never uses plain global `fetch()` for the outbound request, because `fetch()`/undici would re-resolve DNS internally after any prior validation (a TOCTOU/DNS-rebinding gap). Instead it issues requests through Node's `http`/`https` `request()` with a custom `lookup` function: that function performs DNS resolution itself (`dns.promises.lookup`, all addresses), rejects the request outright if every resolved address falls in a disallowed range, and only then hands back a validated address for the actual socket connection — resolution and validation happen atomically at connect time, with no separate resolve-then-connect window. Disallowed ranges cover loopback, unspecified/"this network", RFC1918 private space, link-local, carrier-grade NAT (100.64.0.0/10), multicast, IANA reserved/documentation ranges, broadcast, and their IPv6 equivalents (loopback, unique-local `fc00::/7`, link-local `fe80::/10`, multicast, documentation `2001:db8::/32`, and IPv4-mapped addresses classified via their embedded IPv4). URLs with embedded credentials or a non-`http(s)` scheme are rejected before any network activity. Every redirect (capped at 3) is re-parsed and revalidated in full — scheme, credentials, hostname, and every resolved address — before being followed; there is no case where a redirect target connects without going through the same validated-lookup path.

Every request has an inactivity timeout and an absolute timer tied to the shared wall-clock deadline; expiration destroys both request and response streams even while bytes arrive. Every body, including redirects, uses the same byte cap. The whole check shares a budget of 14 fetches, one of them reserved for the sitemap, and bounded concurrency. It only fetches the submitted document, `robots.txt`, one sitemap, the `og:image`, declared icon/manifest candidates, manifest icons, and the conventional `/favicon.ico` fallback. HTML discovery safely applies `<base href>` and tokenizes `rel`/`sizes`; candidate selection can try a later asset when the first is invalid. PNG, JPEG, WebP, GIF, ICO, and safe SVG inputs are inspected with bounded decoders.

The response never includes raw HTML, raw manifest text, request headers, resolved IP addresses, remote preview URLs, or stack traces. Preview images are metadata-free 64 px PNG data URLs rasterized from the exact inspected bytes under a strict encoded-size cap. The browser validates DTO enums, counts, URL schemes, evidence bounds, and the preview scheme before rendering.

**Before either costly route sees real traffic, configure separate external/edge rate limits and staging checks.** An in-process limiter would not be consistent across Vercel's distributed function instances.

### Error format

Non-success responses should use one consistent JSON shape:

```json
{
  "error": {
    "code": "UNSUPPORTED_IMAGE_TYPE",
    "message": "Upload a PNG, JPEG, or SVG image.",
    "details": []
  }
}
```

Expected status codes include:

- `400` for malformed settings.
- `413` for oversized uploads.
- `415` for unsupported media.
- `422` for an image that cannot be decoded or processed.
- `429` from the configured external/edge rate-limit policies.
- `500` for unexpected processing failures without leaking internals.

## 9. Generated output

Generated files are defined by one typed universal web-root package generator rather than competing dormant profiles:

```text
favicon.ico
favicon-96x96.png
favicon-dark.png                    # dark role only, when dedicated
apple-touch-icon.png
web-app-manifest/icon-192.png
web-app-manifest/icon-512.png
web-app-manifest/icon-maskable-512.png
site.webmanifest
README.md
```

Every target defines its filename, dimensions, format, background behavior, maskability, and integration instructions. It renders from its role's original source—never from another resized output. SVG sources are accepted for high-quality rendering but never copied into the result; the exported package contains only freshly rendered raster/ICO output and generated text metadata.

The generated family covers distinct roles rather than producing sizes without purpose:

- PNG artwork for modern browser tabs and search surfaces, in both a regular and, when configured, dark variant.
- A small compatibility `favicon.ico` fallback, always from the regular icon.
- A high-resolution Apple touch icon, always opaque.
- Manifest icons for installable experiences, carrying the configured app name, short name, and colors.
- A separately validated maskable icon with a safe, opaque background.

The package summary and generated README represent optional files truthfully and include dark-icon markup only when a dedicated dark asset exists. Installation adapts to the consumer through the ready-workspace guidance rather than parallel package layouts.

`manifest.webmanifest`'s icon `src` values are built from the configured output settings: prefixed with the favicon path (default `/`, so default output is unchanged) and suffixed with `?v=<version>` only when a version string was set. The README calls out the configured favicon path and version only when they differ from the default, and always states whether generated images carry the embedded creator-metadata tag or were generated with it skipped.

FavForge keeps these choices in one tested generator so they can evolve without exposing historical profile complexity.

## 10. Security and operational limits

Image processing and remote-site inspection handle hostile input. The internal generation route should:

- Enforce request-size and decoded-dimension limits.
- Verify file signatures rather than trusting extensions or browser MIME values.
- Configure SVG handling defensively and never inject untrusted SVG into application HTML.
- Bound processing time and memory usage.
- Store only generated output in private object storage for signed-URL handoff; never persist source uploads.
- Avoid logging source images or sensitive request bodies.
- Return signed references to generated output and release temporary resources promptly.
- Apply separate external/edge rate-limit policies before production traffic; application memory is not a valid distributed limiter.
- Restrict remote checker requests to public HTTP/HTTPS destinations and revalidate redirects — implemented in `src/lib/checker/url-safety.ts` and `src/lib/checker/fetcher.ts` (see the Checker request section above for the exact DNS-validation and redirect-revalidation mechanism).

Authentication, keys, quotas, persistent jobs, and usage billing are future decisions, not Phase 1 requirements.

**Important limitation:** removing the public product surface and public documentation is a product-messaging decision, not an access-control mechanism. `/api/v1/generate` is a same-origin Next.js route handler with no authentication, so it remains technically reachable over the network by anyone who requests it directly — the same as before this refactor. Do not treat `Origin`, `Referer`, CORS configuration, path obscurity, or client-only checks as security for this route; none of them meaningfully restrict a determined caller. If genuine external-access prevention becomes a real requirement, it needs an authenticated or session-bound design, or a different server architecture — a separate decision from this one.

## 11. Vercel deployment model

The intended production target is Vercel. The initial architecture should fit Vercel Functions rather than assume a persistent Node.js server.

### Runtime

- Run image generation in the **Node.js runtime**, not the Edge runtime, because the processing pipeline will use native Node.js image tooling such as `sharp`.
- Keep route handlers thin and import the processing pipeline from `src/lib`.
- Do not rely on in-memory global state being present across requests.
- Process with bounded buffers or streams and do not depend on the function filesystem for persistent storage.
- Set a deliberate `maxDuration` on processing routes only after measuring real generation times; a favicon package should remain a short synchronous operation.

### Payload strategy

Vercel Functions currently limit ordinary request and response bodies to 4.5 MB. The first release should therefore:

- Limit the aggregate of all direct source uploads to 4 MB.
- Reject an oversized multi-file selection in the browser before making a request and repeat the aggregate check in the internal generation route.
- Keep generated favicon packages compact and stream the ZIP response where practical.
- Measure worst-case archive sizes in integration tests.

If larger sources become a real requirement, upload them directly to temporary object storage using a signed client upload and pass a short-lived asset reference to the generation function. This is distinct from output storage (see "Expiring result storage" below): source uploads are never stored today, and Vercel Blob should not be used for them before it is genuinely needed.

### Expiring result storage

A successful generation stores the rendered package (every generated asset plus the ZIP) — never the source upload, request payload, or any log of it — in a **private** Vercel Blob store, under a job prefix seeded with `crypto.randomUUID()` and an encoded creation timestamp (`results/<createdAtSeconds>-<uuid>/...`), so cleanup can compute expiry without a database while the objects stay unguessable. The generation route (`src/lib/storage/results-storage.ts`) signs a one-hour, GET-only URL scoped to each object's exact pathname and returns them in the JSON result; no signed PUT/delete URL is ever exposed to the browser, and the browser never uploads directly to Blob. If any upload or signing step fails partway through a job, already-uploaded objects for that job are deleted before the request fails, so no partial result is ever returned. After each successful generation, a bounded best-effort cleanup deletes up to 25 expired objects under `results/`; no cron is required, so the design remains compatible with Vercel Hobby. Blob deletion is asynchronous and non-fatal, so signed-URL expiry (not cleanup timing) is what actually stops a URL from working after one hour. Cleanup treats a missing/already-deleted object as success and only ever touches the `results/` prefix.

### Function and bundle limits

- Keep the native image-processing dependency and its traced assets within Vercel's function bundle limit.
- Bound decoded pixel count, concurrency, CPU work, and output sizes—not just the compressed upload size.
- Close streams and other resources promptly because a warm function instance may serve concurrent invocations.
- Track processing duration and failures through Vercel logs and observability before adding more infrastructure.

### Delivery workflow

- Pull requests receive Vercel preview deployments once the project is connected.
- `main` represents the production deployment branch; `develop` may be used for integration CI without becoming a second long-lived environment unless needed.
- CI remains responsible for audit, lint, typecheck, tests, and production build. Vercel is responsible for deployment, not for replacing repository quality checks.
- Secrets and environment-specific configuration belong in Vercel project settings and local environment files, never in source control.
- Set `SITE_URL` (an absolute `https://` origin, no path) on the production environment. It backs FavForge's own SEO metadata — `metadataBase`, canonical/hreflang links, the sitemap, and the robots sitemap entry — via `src/lib/seo/site-url.ts`. Local dev, tests, and preview builds work without it (metadata stays relative, the sitemap stays empty); an actual production deployment without a valid value logs an explicit error rather than guessing a domain. See README.md's "SEO and site metadata" section.

The exact limits and available runtimes vary by plan and can change. Verify the current Vercel documentation when implementing the processing endpoint rather than encoding plan assumptions into domain logic.

Relevant deployment references:

- [Vercel Functions limits](https://vercel.com/docs/functions/limitations)
- [Configuring function duration](https://vercel.com/docs/functions/configuring-functions/duration)
- [Vercel Functions Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js)
- [Handling the Function body-size limit](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions)

## 12. Delivery roadmap

### Phase 1 — Interactive foundation

- Image upload
- Editor controls
- Live browser-side previews
- Responsive and accessible interface
- English and Spanish localized routes

### Phase 2 — Generation (complete)

- Shared runtime validation
- Internal generation route (`/api/v1/generate`, same-origin, browser-only)
- Server-side image generation
- Universal web-root favicon package
- ZIP download
- Manifest and integration instructions
- Generation-route unit and integration tests
- Vercel preview and production deployment
- Measured upload, output-size, memory, and duration budgets
- Platform-aware editor: regular, optional dark, Apple Touch, and manifest icon roles with inherit-or-dedicated source selection, role-specific previews, and matching typed request validation and archive contents

### Phase 3 — Validation and automation

- Favicon health score
- Single-page SEO checker with favicon audit (complete — `/checker`, `/es/checker`, backed by the internal, browser-only `/api/v1/check` route; requires an external/edge rate-limit configuration before production traffic)
- Site-wide SEO and brand-metadata baseline (complete — see README.md's "SEO and site metadata": FavForge's own favicon/icon/manifest/social-preview assets, per-page canonical/hreflang/Open Graph/Twitter metadata, `robots.ts`/`sitemap.ts`, and truthful landing-page JSON-LD; requires `SITE_URL` configured before production launch)
- Safe remote URL inspection
- Additional framework-specific output only if measured installation failures justify it
- Favicon format and integration guides

### Phase 4 — Scale only if needed

- Rate limiting
- Asynchronous generation jobs
- Separate processing workers

Expiring private object storage for generated output (with signed per-asset/ZIP URLs, an AI-installation-prompt copy action, and authenticated cleanup) has moved out of this phase — it is implemented; see "Expiring result storage" above.

## 13. Success criteria

FavForge succeeds when:

- A user can generate and integrate a correct universal favicon package without consulting outside documentation.
- The web interface produces deterministic, reproducible output for a given set of source images and settings.
- Preview controls are responsive and representative of final generation, including per-role and light/dark differences.
- A user who only uploads an image and presses Generate — never touching the optional roles — still gets a correct, safe default package.
- Invalid or unsafe input fails with clear, consistent errors.
- Core generation behavior is covered by automated tests.
- Normal generation requests complete reliably within the selected Vercel plan's limits.
- The architecture remains understandable to one developer and can evolve without a rewrite.
