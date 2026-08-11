# Unify the public UI under `app/[lang]`

## Mission

Replace FavForge's duplicated English route group and Spanish route tree with one locale-dynamic App Router tree under `src/app/[lang]`. Make both languages explicit in the canonical URL (`/en/...` and `/es/...`), while permanently redirecting every currently public URL to its replacement.

The result must retain every existing public surface, language-specific document metadata, language switcher behavior, and the internal API routes. This is a route and localization-structure refactor, not a visual or product-feature change.

## Read first

- `AGENTS.md` — update its canonical-route rule as part of this migration.
- `idea.md` — especially the product-shape, language-routing, and target-tree sections.
- `README.md` — current route table, architecture tree, and implementation notes.
- `package.json` — use only the listed verification commands.
- `next.config.ts`
- `src/app/(english)/layout.tsx`, all pages under `src/app/(english)/`, and all pages under `src/app/es/`.
- `src/lib/i18n/config.ts`, `src/lib/i18n/dictionaries.ts`, `src/lib/i18n/routes.ts`, and `src/lib/i18n/routes.test.ts`.
- `src/components/layout/Header.tsx`, `src/components/landing/LandingPage.tsx`, `src/components/generator/GeneratorPage.tsx`, `src/components/checker/CheckerPage.tsx`, `src/components/ready/ReadyWorkspace.tsx`, and `src/components/editor/EditorShell.tsx`.
- `e2e/fixtures/copy.ts`, `e2e/fixtures/checker-copy.ts`, and every test that navigates to a public route.

Before editing, inspect `git status` and preserve unrelated in-progress work (notably the current generator visual polish and persistent-navigation changes).

## Current behavior and required routing decision

The repository currently has two independent App Router roots:

- `src/app/(english)/` serves English at `/`, `/generator`, `/checker`, and `/your-favicon-is-ready`.
- `src/app/es/` repeats those pages for Spanish at `/es`, `/es/generator`, `/es/checker`, and `/es/tu-favicon-esta-listo`.

The route helpers, metadata alternates, documentation, test fixtures, and static redirects all encode the current asymmetrical URL policy. This duplication exists because the two trees have separate root layouts solely to set `<html lang>`.

For this migration, adopt this explicit, symmetrical canonical policy:

| Surface | English canonical URL | Spanish canonical URL |
| --- | --- | --- |
| Landing | `/en` | `/es` |
| Generator | `/en/generator` | `/es/generator` |
| Checker | `/en/checker` | `/es/checker` |
| Ready workspace | `/en/your-favicon-is-ready` | `/es/your-favicon-is-ready` |

The ready-workspace path is intentionally one shared technical slug. Its interface and metadata remain fully localized through the locale dictionary; do not retain a second Spanish page just to localize the URL slug.

This URL change is deliberate. The old public URLs must remain usable through permanent redirects, but they are no longer canonical. Do not attempt to keep English unprefixed with rewrites, duplicate wrappers, middleware locale injection, or a catch-all route: those alternatives undermine the purpose of one clear `[lang]` page tree.

## Scope

### 1. Build one locale route tree

Create the following single source of public page implementations:

```text
src/app/
├── [lang]/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── generator/page.tsx
│   ├── checker/page.tsx
│   └── your-favicon-is-ready/page.tsx
└── api/v1/...                    # unchanged internal route handlers
```

- Remove the obsolete `src/app/(english)/` and `src/app/es/` page/layout trees once their behavior has been consolidated.
- Treat `[lang]` as a locale, not arbitrary text. Only configured locales (`en`, `es`) may render; an unsupported segment must return the normal Next.js not-found response, never silently fall back to English.
- Use the existing typed locale guard/configuration. Generate the known locale params where it benefits the App Router build, and use the Next.js 16 async `params` shape correctly.
- The dynamic locale layout must be the document root for these public pages and set the correct `<html lang>` from the validated locale. Retain fonts, global CSS, body classes, and other behavior currently supplied by the two layouts.
- Keep pages server components unless their existing functionality requires a client boundary. Continue passing the validated locale and typed dictionary into the existing shared surface components.
- Do not move, expose, rename, or otherwise alter `src/app/api/v1/*`. `/api` is an internal implementation detail and must not be interpreted as a locale.

### 2. Centralize surface rendering and metadata without duplicate language pages

- Each of the four surfaces must have one page implementation under `[lang]`, not an English and Spanish copy.
- Preserve the present localized titles and descriptions. Update `generateMetadata` to derive the locale from validated route params and return canonical and `languages` alternates using the new URLs.
- The ready page must continue to read the optional `result` query, pass it to `Header` for surface-preserving language switches, and pass it to `ReadyWorkspace`. A language switch must preserve an encoded result identifier exactly as it does today.
- Do not change generator state, IndexedDB result handoff, checker behavior, upload/generation behavior, or interface copy as part of this refactor.

### 3. Make URL helpers and navigation reflect the new policy

Update `src/lib/i18n/routes.ts` and its unit tests so every locale is prefixed:

- `landingPath("en")` → `/en`; `landingPath("es")` → `/es`.
- `generatorPath("en")` → `/en/generator`; `generatorPath("es")` → `/es/generator`.
- `checkerPath("en")` → `/en/checker`; `checkerPath("es")` → `/es/checker`.
- `readyPath("en")` → `/en/your-favicon-is-ready`; `readyPath("es")` → `/es/your-favicon-is-ready`.
- `surfacePath` must continue to delegate to those helpers with its current typed `Surface` contract.

Keep all navigation and CTA links helper-based. In particular, verify `Header`, landing CTAs, generator completion navigation, ready recovery/start-another links, and test fixtures. Surface-aware language switching must continue to keep a visitor on the corresponding surface.

### 4. Preserve links with explicit permanent redirects

Replace the old `/en`-to-unprefixed redirect rules with explicit permanent redirects from the existing canonical paths:

| Old URL | Destination |
| --- | --- |
| `/` | `/en` |
| `/generator` | `/en/generator` |
| `/checker` | `/en/checker` |
| `/your-favicon-is-ready` | `/en/your-favicon-is-ready` |
| `/es/tu-favicon-esta-listo` | `/es/your-favicon-is-ready` |

- Preserve query strings, especially `?result=...`, through these redirects.
- Do not add a broad `/:path*` redirect that could capture API routes, static assets, or future public routes.
- `/en` and its child routes are now canonical and must render, not redirect.

### 5. Update tests and documentation

- Update direct-path E2E fixtures and specs to use the new canonical URLs. Add or adjust focused coverage for the legacy redirects and for switching language on each surface, including the ready route with a `result` query, if that coverage is not already present.
- Keep all functional assertions language-aware; do not replace them with brittle implementation or directory assertions.
- Update the canonical-route policy and architectural tree in `AGENTS.md`, `idea.md`, and `README.md`. Remove references to English being unprefixed, `/es/tu-favicon-esta-listo`, the `(english)` group, and the two independent root layouts.
- State plainly in docs that both supported languages are explicit URL prefixes, `/en` is the default English canonical URL, and the prior paths redirect permanently for compatibility. Keep the API-private-product messaging intact.

## Acceptance criteria

- There is exactly one public page tree at `src/app/[lang]`; no public English/Spanish page duplicates remain in `src/app/(english)` or `src/app/es`.
- `/en`, `/es`, `/en/generator`, `/es/generator`, `/en/checker`, `/es/checker`, `/en/your-favicon-is-ready`, and `/es/your-favicon-is-ready` all render the correct localized surface.
- `/`, `/generator`, `/checker`, `/your-favicon-is-ready`, and `/es/tu-favicon-esta-listo` return permanent redirects to the specified destination; query strings survive.
- Unknown locale paths such as `/fr` and `/fr/generator` return a 404, while internal `/api/v1/generate` and `/api/v1/check` remain reachable at their existing paths.
- The root document’s `lang` attribute is `en` or `es` for the matching route.
- Canonical and alternate-language metadata uses only the new canonical URLs.
- Header/CTA links use the new helpers; the language toggle retains the current surface and retains the ready `result` query.
- Existing localized generator, checker, ready-workspace, upload, and generation behavior remains functionally unchanged.
- No new runtime dependency, middleware, public API, database, or locale-detection redirect is introduced.

## Deliberate exclusions

- Do not add languages beyond English and Spanish.
- Do not preserve unprefixed English URLs as renderable aliases; they are compatibility redirects only.
- Do not localize every URL slug or introduce a locale-to-slug routing layer in this slice.
- Do not change visual design, dictionaries/copy wording, favicon generation, checker validation, or API contracts except for link destinations needed by this route migration.
- Do not modify unrelated uncommitted generator/persistent-navigation work.

## Verification

Run the repository checks after the migration:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Manually verify at a narrow and desktop viewport:

- Each canonical English and Spanish surface renders, has the correct `<html lang>`, and the header language toggle stays on the same surface.
- A ready URL with a `result` query preserves that query when toggling locale and when reached through its legacy URL.
- All five legacy URLs redirect once (no chain) to the tabled target.
- `/fr`, `/fr/generator`, and both internal API paths have the expected 404/route behavior.

In the handoff, report the files changed, the redirect behavior verified, commands run and results, and any remaining migration risk. Preserve and identify any unrelated pre-existing working-tree changes.
