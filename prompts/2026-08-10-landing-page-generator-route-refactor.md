# Split the landing page from the favicon generator

## Mission

Refactor FavForge so `/` is a modern, minimal product frontpage that explains what FavForge does, while the upload/editor/generation workflow lives on a dedicated generator route. Build a polished bilingual landing experience with purposeful Motion animations, clear calls to action, and no upload dropzone on the frontpage. Preserve the completed API and generation behavior.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 1–7, 11–13
- `README.md`
- `package.json`
- `next.config.ts`
- `src/proxy.ts`
- `src/app/[locale]/layout.tsx`
- `src/app/[locale]/page.tsx`
- `src/app/globals.css`
- `src/components/layout/Header.tsx`
- `src/components/layout/Container.tsx`
- `src/components/editor/EditorShell.tsx`
- `src/lib/i18n/config.ts`
- `src/lib/i18n/dictionaries.ts`
- `playwright.config.ts`
- All files under `e2e/`

Verify framework and animation patterns against current official documentation:

- [Next.js project structure and multiple root layouts](https://nextjs.org/docs/app/getting-started/project-structure)
- [Next.js Route Groups](https://nextjs.org/docs/app/api-reference/file-conventions/route-groups)
- [Next.js redirects](https://nextjs.org/docs/app/guides/redirecting)
- [Motion components in React and RSC](https://motion.dev/docs/react-motion-component)
- [Motion reduced-motion configuration](https://motion.dev/docs/react-motion-config)
- [Motion `useReducedMotion`](https://motion.dev/docs/react-use-reduced-motion)

Treat those sources and the current worktree as ground truth. Preserve unrelated changes and do not rewrite the generation API to support this routing/UI refactor.

## Canonical routing decision

Replace automatic browser-language prefixing with a stable default-locale strategy:

| Route | Purpose | Language |
| --- | --- | --- |
| `/` | Product landing page | English |
| `/es` | Product landing page | Spanish |
| `/generator` | Upload, editor, previews, generation, and download | English |
| `/es/generator` | Upload, editor, previews, generation, and download | Spanish |
| `/api/v1/*` | Existing versioned API | Unlocalized |

Legacy English-prefixed URLs must permanently redirect while preserving the remaining path and query string:

- `/en` → `/`
- `/en/generator` → `/generator`
- `/en/:path*` → `/:path*`

`/` must render the English landing page directly, even when `Accept-Language` prefers Spanish. Do not redirect `/` based on browser language. Spanish remains explicitly discoverable through the language switcher and metadata alternates.

Use simple static redirects in `next.config.ts` if they cover this legacy mapping cleanly. Remove `src/proxy.ts` if it no longer has a real responsibility; do not keep an empty or pass-through proxy.

## Route and layout architecture

The current `[locale]` layout is itself a root layout and owns `<html lang>`, fonts, and global CSS. Refactor it deliberately so both canonical languages retain correct server-rendered document languages.

A suitable target is:

```text
src/app/
├── (english)/
│   ├── layout.tsx              # root layout with <html lang="en">
│   ├── page.tsx                # /
│   └── generator/page.tsx      # /generator
├── es/
│   ├── layout.tsx              # root layout with <html lang="es">
│   ├── page.tsx                # /es
│   └── generator/page.tsx      # /es/generator
├── api/v1/...                  # unchanged public API routes
└── globals.css
```

Route-group names must not appear in URLs. Extract shared font setup, metadata builders, landing composition, and generator-page composition where that prevents English/Spanish markup from drifting, but do not create speculative framework layers. Multiple root layouts may cause a full document navigation when switching languages; that is acceptable and preferable to returning an incorrect `<html lang>`.

Delete the obsolete `[locale]` route files after their behavior has moved. Do not leave duplicate filesystem routes that resolve to the same URL.

## Landing page content

Create a shared server-rendered landing page composition that receives the typed dictionary and locale-aware links. Keep it concise: five main content sections or fewer, plus header/footer.

### Header

- FavForge wordmark linking to the current language's landing route.
- Real anchor navigation to landing sections such as Features and API; remove the existing placeholder Checker/GitHub links unless they point to a real implemented destination.
- A visible primary “Open generator” action.
- EN/ES switcher that preserves the current surface:
  - landing: `/` ↔ `/es`;
  - generator: `/generator` ↔ `/es/generator`.
- Responsive behavior that remains useful at narrow widths without hiding the primary generator action.

### Hero

- A short developer-focused eyebrow, decisive headline, and one supporting paragraph explaining that FavForge turns one PNG/JPEG/SVG into a previewed, Next.js-ready favicon package.
- Primary CTA to the localized generator route.
- Secondary anchor action to the API section.
- A compact code/CSS-native product visual showing the flow from source artwork through browser/mobile previews to a ZIP package. It must be illustrative, not a working or fake upload dropzone.

### Capabilities

Explain three concrete capabilities with compact visual treatment:

1. Preview across browser, search, and mobile contexts.
2. Customize scale, padding, background, and transparency.
3. Generate a validated Next.js package through the same public API used by the frontend.

### API-first section

- Explain that `POST /api/v1/generate` is the authoritative processor and `GET /api/v1/health` is available.
- Show a short, readable request example or contract summary without reproducing the entire README API reference.
- Link the primary API action to the generator for now; do not invent an API documentation route that does not exist.

### Final CTA and footer

- Repeat a concise localized CTA to open the generator.
- Footer with the FavForge name, a brief portfolio-project description, and only real internal links.

All landing copy must live in the typed English and Spanish dictionaries. Keep technical path names and endpoint names untranslated.

## Visual direction

The frontpage should feel modern, minimal, and developer-oriented while remaining recognizably FavForge:

- Preserve the existing zinc/white foundation and orange accent rather than introducing a new brand system.
- Use strong typography, generous whitespace, restrained borders, and a clear vertical rhythm.
- Prefer a few well-composed sections over a dense dashboard, oversized card grid, or generic SaaS template.
- Use subtle code-like details, browser/icon frames, and the existing mono font where they clarify the product.
- Avoid stock imagery, generated raster art, decorative 3D objects, excessive gradients, glassmorphism, carousels, testimonials, pricing, fake metrics, and invented customer logos.
- Keep content readable and the main CTA visible without requiring animation.
- Ensure no horizontal overflow at 320 px and comfortable layout at common desktop widths.

Do not copy another favicon tool's visual design or language.

## Motion direction

Use the installed Motion dependency for purposeful page choreography:

- Stagger the initial hero copy, CTAs, and product visual with small opacity/vertical-offset transitions.
- Reveal later sections once as they enter the viewport.
- Use a restrained layout or transform transition inside the illustrative favicon flow if it helps explain source → preview → package.
- Keep hover color/border changes in CSS.

Do not add looping decoration, scroll-jacking, large parallax movement, cursor followers, typewriter effects, animated background noise, or motion that delays interaction. Keep durations short and transforms small.

Respect `prefers-reduced-motion` through `MotionConfig reducedMotion="user"` and/or `useReducedMotion`. Reduced-motion users must receive immediately visible content or opacity-only transitions with no spatial movement. Keep the page a Server Component by default and use Motion's supported RSC import or the smallest focused Client Component boundary needed for orchestration; do not turn the full page into a Client Component without necessity.

## Generator page

Move the existing localized hero/editor composition off the landing route and into `/generator` and `/es/generator`.

- Preserve upload validation, editor controls, previews, API submission, downloads, localized errors, object URL cleanup, and keyboard behavior exactly.
- Replace the current marketing-sized hero with a compact tool introduction so the generator reaches the dropzone quickly.
- Keep the existing dropzone text and all “Drop your logo here” behavior exclusively on generator routes.
- The generator header logo must return to the localized landing page, and its language switch must remain on the generator surface.
- Correct the stale editor note that still says Next.js export support is “coming next”; replace it with accurate localized copy about the generated Next.js package.

Do not reset editor state through unrelated component remounts during ordinary interaction. A language change may perform a full navigation and reset local editor state; do not add persistence solely for this refactor.

## Metadata and accessibility

- Give landing and generator pages distinct localized titles and descriptions.
- Add canonical URLs and language alternates for each surface:
  - landing: English `/`, Spanish `/es`;
  - generator: English `/generator`, Spanish `/es/generator`.
- Ensure each page has one clear `<h1>`, semantic sections with useful headings, and a `<main id="main">` target.
- Add a keyboard-visible skip link if the shared header precedes substantial landing navigation.
- Preserve visible focus, logical tab order, sufficient contrast, meaningful link names, and semantic buttons/links.
- Decorative product visuals must be hidden from assistive technology; explanatory visuals need a concise accessible label or adjacent text.
- Do not make essential content dependent on viewport animation or JavaScript completion.

## Update automated coverage

Update the existing Playwright suite and minimal copy helpers instead of replacing them.

Cover the routing refactor across Chromium, Firefox, and WebKit:

- `/` renders the English landing page directly and contains no upload dropzone/file input.
- `/es` renders the Spanish landing page and contains no upload dropzone/file input.
- Landing primary CTAs navigate to `/generator` and `/es/generator` respectively.
- `/generator` and `/es/generator` contain the localized upload/editor flow.
- Language switching preserves landing versus generator surface.
- `/en` resolves permanently/canonically to `/`, and `/en/generator` to `/generator`; add a lower-level redirect assertion when browser-followed navigation cannot prove status.
- An `Accept-Language: es` request to `/` still resolves to the English `/` page without redirect.
- Existing keyboard upload, validation, generation/download, retry, mobile, and reduced-motion cases use the new generator paths and continue to pass.
- Add a focused landing responsive/reduced-motion scenario that checks key content and CTA visibility, lack of horizontal overflow, and successful navigation to the generator; do not add screenshot baselines.

Use event/web-first assertions and semantic locators. Do not weaken existing generation coverage merely to accommodate new routes.

Add focused unit tests only if routing/link/metadata helpers contain meaningful logic. Do not add shallow component snapshots.

## Documentation and harness updates

Update all durable sources of truth:

- `README.md`: canonical routes, current features, local navigation, project structure, and status.
- `idea.md`: product-surface route diagram and the decision that English is unprefixed while Spanish uses `/es`.
- `AGENTS.md`: replace the blanket locale-prefix rule with the new canonical route policy and tell future agents to preserve surface-aware language switching.
- E2E copy/helpers and any prompt/harness references that actively encode `/en` and `/es` as generator routes. Historical completed prompts may remain unchanged as records of their original tasks.

Do not change API URLs or localize `/api/v1/*`.

## Scope boundaries

In scope:

- Canonical route and redirect refactor
- New bilingual landing page and localized generator pages
- Shared, route-aware header and language switching
- Purposeful Motion animations with reduced-motion behavior
- Page-specific metadata and accessibility
- Updating existing tests, E2E scenarios, README, idea, and AGENTS

Out of scope:

- Changes to generation validation, Sharp processing, ZIP contents, API contracts, or output profile
- New Checker or API documentation pages
- Authentication, analytics, newsletter forms, database, CMS, deployment, or external integrations
- New production dependencies, image assets, icon libraries, component libraries, or design-system packages
- Persisting editor state between language or route navigation
- Blog, pricing, testimonials, changelog, or fabricated social proof
- SEO schema beyond appropriate Next.js metadata, canonical URLs, and language alternates

## Implementation constraints

- Use Next.js App Router and route groups/multiple root layouts only where needed for correct URLs and `<html lang>` values.
- Keep landing and generator composition shared across languages; do not duplicate full page markup for English and Spanish.
- Keep all user-facing copy typed and localized.
- Keep the API route tree untouched and outside page redirects.
- Reuse Motion, Tailwind, fonts, container primitives, and the existing visual language; add no production dependency.
- Preserve Server Components and the narrowest practical client boundaries.
- Remove obsolete route/proxy code rather than leaving compatibility wrappers with no purpose.
- Preserve unrelated uncommitted work.
- Follow the permanent project rules in `AGENTS.md`, updating them where this explicit product decision supersedes the old route convention.

## Acceptance criteria

- `/` is a real English product frontpage, not a redirect, and has no upload/dropzone/editor UI.
- `/es` is the equivalent localized Spanish frontpage.
- The complete existing tool works at `/generator` and `/es/generator`.
- Legacy `/en` paths permanently redirect to their unprefixed English equivalents without affecting APIs or query strings.
- Header logo, language links, anchors, and generator CTAs point to real destinations and preserve the current surface.
- Landing pages explain previewing, customization, Next.js ZIP generation, and the public API in a concise original design.
- Motion is present, purposeful, performant, and reduced-motion-safe.
- Landing and generator metadata, canonical links, alternates, document language, headings, and focus behavior are correct.
- Existing unit/API behavior remains green, and updated E2E coverage passes in Chromium, Firefox, and WebKit.
- README, idea, AGENTS, and project structure describe the new routes without stale locale-prefix or “generator on `/en`” guidance.
- No new production dependency is added.

## Verification

Run:

```bash
npm test
npm run test:e2e
npm run lint
npm run typecheck
npm run build
git diff --check
```

Manually verify at desktop and 320–390 px widths:

- `/`, `/es`, `/generator`, and `/es/generator` render the intended surface and language.
- `/` remains English when requested with Spanish `Accept-Language`.
- `/en`, `/en/generator`, and an English-prefixed URL with a query string redirect correctly.
- Landing and generator language switches preserve the surface.
- Every header/CTA/anchor has a real destination, visible focus, and logical keyboard order.
- Landing motion feels restrained under normal settings and removes spatial movement with reduced motion.
- No landing content flashes hidden, becomes inaccessible without animation, or causes layout shift/horizontal overflow.
- The generator still accepts files, updates previews, generates through the real API, and downloads the ZIP.
- API health and generation routes remain unredirected and unchanged.

Inspect the production build route table for obsolete or duplicate routes. Do not claim Vercel deployment or remote CI execution unless it actually ran.

## Handoff

Summarize the canonical routes, layout strategy, landing sections, Motion behavior, generator preservation, redirects, metadata, and documentation changes. List automated and manual checks with exact results by browser where applicable, and call out any remaining full-document language-switch or SEO risk. Do not claim checks that were not run.
