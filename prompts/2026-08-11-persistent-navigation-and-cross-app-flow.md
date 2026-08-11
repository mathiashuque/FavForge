# Improve persistent navigation and cross-app flow

## Mission

Make FavForge feel like one coherent application rather than separate screens. Introduce a consistently visible, sticky navigation bar on every public surface—landing, generator, checker, and ready workspace—with these primary actions always available:

- **Open generator**
- **Check a site**
- English/Spanish language toggle

The navigation must remain clear, localized, keyboard-accessible, and usable on narrow mobile screens. It must preserve the user’s current surface when switching languages and avoid sending users to broken, redundant, or misleading destinations.

## Read first

- `AGENTS.md`
- `README.md` and relevant user-flow sections of `idea.md`
- `src/components/layout/Header.tsx` and `Container.tsx`
- `src/components/landing/LandingPage.tsx`
- `src/components/generator/GeneratorPage.tsx`
- `src/components/checker/CheckerPage.tsx`
- English/Spanish ready-route pages and `src/components/ready/ReadyWorkspace.tsx`
- `src/lib/i18n/config.ts`, `routes.ts`, and `dictionaries.ts`
- App Router route files under `src/app/(english)` and `src/app/es`
- existing locale, landing, generator, checker, ready-route, responsive, and accessibility Playwright specs in `e2e/`

Treat the current worktree as the source of truth. Preserve unrelated in-progress work, including the generator, universal package/ready handoff, and checker functionality.

## Current state

FavForge already has a shared `Header`, surface-aware route helpers, a skip link, and English/Spanish routes for landing, generator, checker, and the temporary ready workspace. However, primary navigation is conditional by surface: “Open generator” is only shown on the landing page; “Check a site” is hidden at small breakpoints and omitted on the checker itself; and the header is not sticky. This makes the main product paths harder to discover or switch between once a user leaves the landing page.

## Required behavior

### 1. Make primary navigation consistent and persistent

Use `Header` as the single shared navigation component on every public surface. Make it sticky at the top of the viewport while scrolling, with an opaque/readable background, a subtle separator, and an appropriate stacking layer so it does not disappear behind page content. The existing skip link must still become visible/focusable above the sticky header and jump to `#main` without content being obscured.

The header must always contain:

1. The FavForge home/logo link.
2. A visible **Open generator** link to the locale-correct generator route.
3. A visible **Check a site** link to the locale-correct checker route.
4. The existing English/Spanish language toggle.

Do not hide either primary action on the active page: render it as a normal link with `aria-current="page"` when applicable. This makes the global information architecture stable and tells users where they are. Do not replace the active link with plain text or a disabled button.

Retire the landing-only `#features`/`#package` links from the global header if they prevent the required universal navigation from fitting cleanly. Landing sections remain reachable in-page; global navigation should prioritize moving between FavForge’s main tools.

### 2. Design the responsive header deliberately

At desktop width, keep the logo, primary actions, and language toggle on one balanced horizontal row. The primary actions should be visually distinct from the language control, with one clear emphasis (Generator can remain the primary filled action and Checker a quieter outlined/text action) without making Checker look unavailable.

At narrow mobile widths, do not hide “Open generator” or “Check a site.” Use compact but still fully localized labels, sensible wrapping into a second row, or a small horizontal nav area so all three required controls remain visible and easily tappable. Do not introduce a hamburger menu or dependency solely for this task. Maintain comfortable touch targets, readable labels, no horizontal page overflow, and a predictable keyboard focus order.

Use CSS for simple hover/color/layout transitions. Do not add decorative Motion animations to navigation; retain reduced-motion-safe behavior elsewhere.

### 3. Preserve context across language changes and temporary flows

Continue using the typed route helpers rather than hand-writing URLs in components. Extend/update helpers and tests only if needed so the language toggle maps:

- landing ↔ landing
- generator ↔ generator
- checker ↔ checker
- ready workspace ↔ ready workspace

For the ready workspace, preserve the opaque `result` query parameter during a language switch, as the current temporary browser-local result needs it. Do not expose any new result data in the URL.

The global Generator and Checker links should work from every surface, including the ready page. Navigating away must not pretend to retain unsaved generator form edits. The ready result’s existing explicit “Start another favicon” cleanup semantics remain unchanged; ordinary navigation must not accidentally delete a temporary package result unless the existing route lifecycle deliberately does so.

### 4. Tighten route and navigation feedback

- Add or update localized navigation labels only through the typed dictionaries; do not hard-code UI copy.
- Give home, generator, checker, and language controls clear accessible names.
- Use `aria-current="page"` for the active primary destination and selected language. Do not use color alone to indicate the active state.
- Preserve visible focus rings, semantic `<nav>` labeling, and the skip link.
- Ensure the sticky header does not cover focus targets or anchor targets. Add a minimal global scroll-margin/scroll-padding adjustment only if needed for headings/anchors; do not use brittle per-page offsets.
- Do not make navigation logic depend on client JavaScript when static Next `Link` navigation and CSS are sufficient.

## Scope boundaries

In scope:

- Shared sticky Header layout and state semantics
- Always-visible Generator, Checker, and language navigation across all current public routes
- Responsive/mobile navigation usability, locale-surface preservation, and targeted tests
- Minimal documentation updates if the route/navigation map changes

Out of scope:

- New product routes, checker/generator/ready feature behavior, authentication, persistent drafts, breadcrumbs, a command palette, a mobile drawer/hamburger menu, or analytics
- Landing-page content redesign, new icons/dependencies, broad visual rebranding, or Motion animation work
- Changing the canonical English-unprefixed/Spanish-prefixed URL policy or the legacy `/en` redirect behavior

## Implementation constraints

- Follow all `AGENTS.md` requirements, particularly App Router, typed dictionaries, surface-aware locale helpers, semantic accessibility, Tailwind-first styling, and minimal client boundaries.
- Keep `Header` usable as a Server Component unless an actual browser-only interaction becomes necessary; this task should not need one.
- Do not hard-code `/generator`, `/checker`, ready, or locale URLs. Use `generatorPath`, `checkerPath`, `landingPath`, `surfacePath`, and any needed typed helper.
- The header must be present in landing, generator, checker, and ready page compositions. Avoid duplicated secondary nav bars that give conflicting current-page state.
- Preserve unrelated current worktree changes and avoid broad formatting churn.

## Acceptance criteria

- On `/`, `/generator`, `/checker`, `/your-favicon-is-ready`, and their `/es` equivalents, the header is visible and remains at the top while page content scrolls.
- Every header shows FavForge home, localized Open generator, localized Check a site, and the EN/ES toggle at desktop and narrow mobile widths.
- Generator/Checker navigation never disappears because it is active; the active destination has `aria-current="page"` and a non-color-only visual state.
- Language switching preserves the current product surface; the ready page also retains a valid opaque `result` query parameter.
- The header, skip link, primary links, and language toggle are keyboard operable with visible focus; skip-to-content does not land beneath the sticky header.
- No header controls are clipped, overlap, or create horizontal overflow at narrow widths; mobile focus order matches the visible order.
- Existing landing, locale, generator, ready-route, and checker tests remain passing, with focused regression coverage for navigation presence/current state/mobile behavior on every surface.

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

Manually verify:

- Landing, generator, checker, and ready routes in English and Spanish at desktop and narrow mobile widths.
- Scroll long generator/checker pages and confirm the header remains visible without obscuring content or focus targets.
- Keyboard-tab through skip link, home, Generator, Checker, and both language buttons on every surface.
- Switch languages on generator, checker, and ready routes; confirm the same surface (and ready `result` ID when present) is retained.
- Navigate from the ready workspace to Checker and Generator, then use Start another favicon and confirm its specific cleanup behavior still works.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the cross-app navigation behavior, responsive decisions, changed files, and verification results. Call out any unavoidable small-screen layout tradeoff. Do not claim checks that were not run.
