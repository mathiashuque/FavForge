# Polish the “Check a site” experience with minimal Motion design

## Mission

Elevate FavForge’s existing **Check a site** page into a polished, calm, developer-facing audit experience. Give the implementation agent meaningful creative freedom over visual hierarchy, composition, cards, findings, and microinteractions, while retaining FavForge’s minimal light visual language and making purposeful use of the installed `motion` package.

This is a frontend presentation and interaction refinement. The checker’s audit semantics, security boundary, API behavior, report shape, URLs, and localized content must remain intact.

## Read first

- `AGENTS.md`
- `idea.md` sections describing the checker, product principles, accessibility, and the internal check route.
- `README.md` section **Favicon checker**.
- `package.json`
- `src/components/checker/CheckerPage.tsx`
- `src/components/checker/CheckerShell.tsx`
- `src/components/checker/CheckerResult.tsx`
- `src/components/layout/Header.tsx`, `src/components/layout/Container.tsx`, and `src/app/globals.css`
- `src/lib/i18n/dictionaries.ts`
- `src/lib/checker/report.ts` and `src/lib/api/check-client.ts` (read-only behavioral contracts).
- `e2e/checker-check.spec.ts`, `e2e/checker-locale.spec.ts`, and checker fixtures.

Inspect `git status` first and preserve unrelated work, especially any in-progress generated-result/ready-workspace changes.

## Current state

The checker already works end to end: it accepts a public URL, uses a cancellable request, renders localized errors, displays a status summary, shows four collapsible finding categories, and renders four small platform previews. The interface is structurally sound but visually plain:

- the page heading, form, “What we check” content, results summary, accordions, and previews have limited hierarchy;
- the pending state is only a small spinning border;
- results have one short entrance animation, while expandable finding details snap open/closed;
- severity is technically clear but its visual rhythm, scanability, and relationship to the summary can be more intentional.

The UI already uses Tailwind, minimal zinc/orange styling, and `motion/react`; no new animation or component dependency is needed.

## Required outcome

Create a refined audit workspace that feels trustworthy and tactile without becoming a dashboard, a glossy security product, or a clone of another favicon tool. The user should immediately understand:

1. where to enter a public URL;
2. that the scan is actively progressing;
3. whether the result is healthy, needs attention, or is incomplete;
4. how to inspect and act on grouped findings;
5. which browser/search/mobile contexts the report checked.

### Creative direction

The executor has freedom to choose the exact layout and visual treatment. Useful directions include, but are not limited to:

- a more deliberate hero/form composition, possibly with a compact “public-site audit” cue or URL-field framing;
- a result summary with a clear status emblem, restrained color accent, report hierarchy, and an easy “check another” action;
- category cards that visibly communicate pass/warning/failure composition at a glance before expanding;
- more elegant finding rows with calm severity markers, concise evidence treatment, and better whitespace;
- platform previews that feel like a coherent mini preview strip rather than four generic boxes;
- a lighter, more editorial “What we check” section that supports the form instead of competing with it.

Keep the palette restrained: FavForge’s neutral light surfaces and orange identity accent remain the base, while green/amber/red communicate report state sparingly. Do not add a dark theme, gradients-as-decoration, stock illustrations, remote assets, a charting library, an icon package, or a new design system.

### Motion requirements

Use `motion/react` for stateful transitions that make the flow easier to follow, not for continuous decoration. Implement a cohesive small motion language, for example:

- staged entrance of the heading/form and informational cards on initial view;
- a contained, non-distracting pending/scan treatment while the request is active;
- result summary and category cards entering in a short stagger once a report arrives;
- expandable category content animating opacity and height via `AnimatePresence` or equivalent, without clipping focusable content;
- subtle state transition between the form/error/pending/result states and a gentle layout transition when resetting to “check another.”

All motion must respect user reduced-motion preferences through the existing `MotionConfig` and/or appropriate `motion-reduce` styling. Reduced-motion users must still receive every state change and visual status without relying on animation. Avoid looping motion that persists after the pending request ends, large translations, long durations, layout shifts, or animations that delay interaction.

## Functional and accessibility constraints

- Preserve `CheckerShell`’s current request normalization, `AbortController` lifecycle, pending guard, errors, input retention, focus-on-reset behavior, and report handling exactly.
- Preserve existing semantic form markup, labels, `aria-busy`, error alert, pending live announcement, summary live region, category buttons, `aria-expanded`, keyboard operation, and visible focus states.
- Never make color, an icon, or animation the only indication of finding severity or report status. Keep the localized text labels available to assistive technology.
- Maintain the current default behavior: categories containing warnings/failures start expanded; all-pass categories can start collapsed. Do not reset a category’s open state unexpectedly while a user is inspecting it.
- Preserve every report finding, evidence string, preview, and category. Do not alter report calculations, checker API calls, SSRF protections, request limits, or remote image handling.
- Continue treating preview assets as remote untrusted images. Do not change them to inline SVG/HTML or loosen their existing safe rendering boundary.
- Do not hard-code new English or Spanish interface copy. Reuse existing dictionaries; add typed dictionary fields only if the new composition genuinely requires a user-visible label.
- Keep mobile form controls comfortably usable and ensure results, long URLs, long evidence strings, and the four preview cards do not overflow at narrow widths.

## Scope boundaries

In scope:

- Visual hierarchy, responsive Tailwind styling, component composition, purposeful Motion transitions, and narrow UI-only dictionary additions if needed.
- Browser-visible regression coverage or adaptation for this refined checker flow.

Out of scope:

- New checker findings, health scoring, remediation automation, check-route/API/report changes, database/storage work, URL-history persistence, or external integrations.
- Changing landing/generator/ready pages, persistent header behavior, locale route policy, or global typography/design system outside what the checker itself needs.
- New runtime dependencies, icon libraries, generated images, illustrations, dark theme, or broad CSS rewrites.

## Acceptance criteria

- `/checker` and `/es/checker` retain their exact user flows and localized content while feeling materially more polished and intentional at desktop and mobile widths.
- The URL form, help text, submit state, errors, pending state, report summary, four category controls, finding evidence, preview cards, and “check another” action remain discoverable and keyboard-operable.
- Status severity is easier to scan, but text and semantic labels still communicate it without color or motion.
- Report arrival, accordion expansion/collapse, pending, error, and reset have restrained Motion transitions that respect reduced-motion preferences.
- The pending animation stops/cleans up when the request completes, fails, or is aborted; no object URLs, timers, listeners, or requests leak.
- Existing checker API behavior, report types, localized assertions, and accessibility contracts remain unchanged.
- No new dependency is added, and no unrelated worktree changes are modified.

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

Update or add focused browser coverage only where presentation changes need behavioral protection. Retain current tests for URL submission, pending state, error retention, report categories, locale switching, and reset/focus behavior.

Manually verify:

- English and Spanish checker pages at approximately 320 px, tablet, and wide desktop widths.
- Idle, invalid URL, API error, pending, perfect, needs-attention, and incomplete report states.
- Keyboard submission, category toggling, focus visibility, error announcement, “check another” focus return, and no horizontal overflow with a long URL/evidence string.
- Normal-motion and reduced-motion environments: all content/state changes remain clear, and reduced motion removes nonessential movement without breaking accordions or focus.

## Handoff

Summarize the visual decisions made, list changed files, report checks and results, and call out any unavailable browser/reduced-motion verification. Preserve unrelated work and do not claim checker API/security behavior was changed or revalidated beyond the existing tests.
