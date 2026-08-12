# Render the FavForge portfolio footer on every public page

## Mission

Make FavForge’s existing portfolio footer appear exactly once at the bottom of every localized public surface: landing, generator, checker, and ready workspace. The footer must keep its current localized message and minimal visual style while becoming a shared layout concern instead of landing-page-only markup.

## Read first

- `AGENTS.md`
- `package.json`
- `src/app/[lang]/layout.tsx`
- `src/app/[lang]/page.tsx`, `src/app/[lang]/generator/page.tsx`, `src/app/[lang]/checker/page.tsx`, and `src/app/[lang]/[readySlug]/page.tsx`
- `src/components/landing/LandingPage.tsx`
- `src/components/layout/Container.tsx` and `src/components/layout/Header.tsx`
- `src/lib/i18n/config.ts`, `src/lib/i18n/dictionaries.ts`, and `src/app/[lang]/locale.ts`
- Existing public-route E2E tests under `e2e/`.

Inspect `git status` before changes and preserve unrelated work, including the in-progress checker visual-polish files.

## Current state

`LandingPage` renders a footer containing the FavForge wordmark and the localized text:

> FavForge is a developer-focused portfolio project for previewing and generating favicon packages.

Its Spanish equivalent is stored in `landing.footer.description`. Generator, checker, and ready routes do not render that footer. All four page surfaces already pass through `src/app/[lang]/layout.tsx`, which validates the locale and owns the root document.

## Required behavior

1. Extract the existing footer into a small reusable server-compatible layout component (for example, `src/components/layout/SiteFooter.tsx`) rather than copying its markup into each page.
2. Render that component once from the validated `[lang]` layout so it follows all localized public pages automatically:
   - `/` and `/es`
   - `/generator` and `/es/generator`
   - `/checker` and `/es/checker`
   - `/your-favicon-is-ready` and `/es/tu-favicon-esta-listo`, including their recovery state.
3. Remove the now-duplicated footer from `LandingPage`; the landing must still render one footer, not zero or two.
4. Preserve the existing copy in both languages and move its dictionary ownership from `landing.footer` to a top-level/site-wide footer dictionary shape if needed to express that it is shared. Update the typed dictionary contract and both locale values together. Do not hard-code the message in the component.
5. Keep the visual treatment consistent with the current minimal footer: a subtle top border, FavForge wordmark with orange dot, centered readable description, and responsive spacing. It should not introduce navigation links, icons, animations, a dark theme, or a new dependency.
6. Ensure the document remains structurally sound: the footer follows the page’s `<main>`, the skip link still targets `#main`, and the shared layout does not render a footer around internal `/api` route handlers.

## Scope boundaries

In scope:

- Shared footer component, locale dictionary relocation if necessary, layout integration, landing cleanup, and focused route/UI test updates.

Out of scope:

- Header/navigation changes, footer links/socials/copyright, design-system changes, new copy, animations, or changes to API/generator/checker behavior.
- Refactoring unrelated page composition or in-progress checker visual work.

## Implementation constraints

- Follow the App Router, typed i18n, Server Component, semantic HTML, Tailwind, and accessibility rules in `AGENTS.md`.
- The locale layout already resolves a valid locale; use that validated value and its dictionary rather than reading browser state or adding a client component.
- Do not change current canonical URLs, proxy/rewrite behavior, metadata, query preservation, or the header language switcher.
- Preserve the existing look unless a small layout adjustment is required to ensure footer spacing looks correct on short and long pages. Do not add a `min-h-screen`/flex rewrite unless it is necessary and verified not to disrupt page layouts.

## Acceptance criteria

- Every localized public surface renders exactly one semantic `<footer>` with the FavForge wordmark and the correct English or Spanish portfolio description.
- The landing page still has one footer after its inline implementation is removed.
- Generator, checker, and ready/recovery pages now show the same footer without each page manually importing it.
- Footer copy comes from typed locale dictionaries, with no hard-coded UI text.
- Internal API routes do not gain HTML wrappers or a footer.
- Header, skip link, locale switching, page semantics, responsive layout, and all existing page behavior remain unchanged.
- No new dependency, route, global CSS rewrite, or unrelated visual change is introduced.

## Verification

Run:

```bash
npm run lint
npm run typecheck
npm run build
npm run test:e2e
git diff --check
```

Add or update focused E2E coverage that verifies the footer’s localized description is visible exactly once on each English and Spanish public surface, including a ready URL without a valid result. Keep existing routing and checker/generator flow assertions.

Manually verify the footer at narrow mobile and desktop widths on a short page and a long generator/checker result page. Confirm the footer follows main content, stays readable, and the skip link and keyboard navigation still behave normally.

## Handoff

Summarize the shared-footer change, list changed files and verification results, and identify any unrelated preserved work. Do not claim API or generation behavior changed.
