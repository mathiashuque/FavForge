# Polish the generator’s visual design and interaction rhythm

## Mission

Elevate the visual quality of FavForge’s generator without changing what it does. Give the uploaded-editor experience a more deliberate, refined, and pleasant visual rhythm: clearer hierarchy, better spacing and grouping, elegant controls, and purposeful Motion animations. Keep FavForge recognizably minimal, calm, developer-oriented, and original—not a dense design-tool clone or an imitation of another favicon generator.

The executor has creative freedom to choose the final composition, typography scale, card hierarchy, color accents, and microinteraction details within the constraints below. One specific problem to solve: **Scale** and **Padding** sliders currently read as long horizontal bars spanning too much of the interface. Rework them into compact, intentional controls that still work exceptionally well with pointer, keyboard, and touch input.

## Read first

- `AGENTS.md`
- `idea.md` and `README.md`
- `package.json`
- `src/components/generator/GeneratorPage.tsx`
- `src/components/editor/EditorShell.tsx`
- `src/components/editor/RoleIconControls.tsx`
- `src/components/editor/InlineHelp.tsx` (if present)
- `src/components/previews/PreviewGrid.tsx`
- `src/components/previews/BrowserTabPreview.tsx`
- `src/components/previews/SearchResultPreview.tsx`
- `src/components/previews/AppleIconPreview.tsx`
- `src/components/previews/ManifestIconPreview.tsx`
- `src/components/previews/PreviewArtwork.tsx`
- `src/components/motion/Reveal.tsx`
- `src/app/globals.css`
- current generator, responsive, reduced-motion, preview-geometry, output-settings, locale, and accessibility Playwright specs under `e2e/`

Treat those files and the current worktree as the source of truth. Preserve unrelated work, including navigation, ready-route, checker, generation, image-processing, and localization changes.

## Current state

After upload, FavForge has a functional single-column contextual editor: regular artwork controls appear first; Browser, Search Result, iOS, and Android cards contain their relevant previews and controls; output settings and a centered Generate action follow. It uses neutral white/zinc cards, restrained orange labeling, Tailwind styling, and a basic Motion entrance on the editor shell. Shared `RangeControl` instances for scale and padding span their container width, which feels visually heavy and disproportionate on wide cards.

The functional contract is already substantial: image selection/replacement, inheritance/dedicated variants, sliders, colors, manifest help, output settings, pending disabling, errors, object-URL lifecycle, generation, and route handoff all work. This task must improve the presentation and tactile feel without regressing any of it.

## Required behavior

### 1. Establish a refined visual direction for the generator

Redesign the generator’s post-upload presentation with creative judgment. Aim for a high-quality small product rather than a collection of generic cards:

- Make the hierarchy obvious at a glance: source artwork/regular settings first, then contextual preview sections, then output/generation.
- Use whitespace, border weight, surface contrast, type scale, small labels, and restrained accent color deliberately. A user should understand where to look next without a long instructional paragraph.
- Make preview contexts feel like the visual center of the product. Controls should support them rather than compete with them.
- Improve selected-file presentation, control grouping, role inheritance states, warnings/help, output options, and the final Generate area where doing so makes the flow more legible.
- Preserve FavForge’s light, minimal visual system. Do not add gradients everywhere, glassmorphism, decorative illustrations, heavy shadows, excessive rounded containers, loud colors, or a dashboard-like density.

Do not require a pixel-perfect visual target. Make well-reasoned aesthetic decisions based on the existing code and document the chosen visual system in the handoff.

### 2. Redesign Scale and Padding as compact controls

Rework the shared scale/padding control treatment so it no longer creates long, full-width horizontal tracks on wide cards. The result may use a compact control cluster, a constrained-width range, a responsive two-control layout, an adjacent numeric field/output, a stepper-like affordance alongside a shorter slider, or another accessible pattern—but it must meet all of these requirements:

- Keep the native range semantics or an equally accessible standard control: keyboard arrow/home/end operation, min/max boundaries, focus visibility, and a programmatic label.
- Keep the existing limits and values exactly: scale 50–150 and padding 0–30, integer steps. Do not change the server/client settings contract or silently reinterpret slider values.
- Present the current value clearly and continuously (including the `%` unit), close to its corresponding control.
- Constrain the visual track on medium/large screens so it reads as a precise adjustment rather than a page-width progress bar. On narrow mobile screens, it may grow as needed for usable touch interaction but must still feel intentional.
- Work for regular, dedicated dark, Apple, and manifest icon settings without duplicated IDs, labels, or inconsistent behavior.
- Maintain current tests’ accessible labels/IDs or update tests only where a semantically equivalent, better locator is necessary.

Use visual feedback to convey the relationship between adjustment and preview, but avoid animation that makes rapid keyboard/pointer changes lag or feels like a progress meter.

### 3. Use Motion purposefully

Use the already-installed `motion` package to add subtle, stateful transitions that make the generator feel responsive and polished. Suitable opportunities include:

- a staged/staggered entrance for the editor’s major sections after an image is selected;
- gentle layout/opacity transitions when dedicated icon controls appear, disappear, or return to inheritance;
- a restrained transition for validation/error/help surfaces and the generation pending state;
- preview-card state changes that clarify an updated icon role without continuously animating every input event.

Choose a small coherent motion language: short durations, modest distance/scale, and no constant or decorative motion. Use `MotionConfig reducedMotion="user"` and/or `useReducedMotion` so `prefers-reduced-motion` removes positional/transform animation while preserving clarity. Do not use Motion for trivial hover/focus color changes that CSS handles better, and do not animate layout in ways that disrupt slider dragging, text input, tab order, or scroll position.

### 4. Preserve UX, accessibility, and functional behavior

The redesign must retain all current behavior:

- Existing top-to-bottom flow, localized content, route policy, and persistent navigation.
- Image upload/replace/remove, role inheritance/dedicated-source controls, color pickers, sliders, manifest help disclosures, output settings, and Generate action.
- Current pending state: all relevant controls disabled, clear busy feedback, no duplicate generation request.
- Existing error announcements, invalidation semantics, temporary ready-route handoff, object URL cleanup, and API/image-processing contracts.
- Browser/Search/iOS/Android preview geometry and canvas clipping. Styling changes must not reintroduce the padding/scale overflow/disappearance regression.
- Semantic fieldsets/legends/labels, visible focus, keyboard operation, target sizes, adequate contrast, and non-color-only error/status communication.

Do not hard-code new user-facing copy. Prefer composing/reordering existing localized labels; add typed English/Spanish strings only when a new visual label is essential.

## Scope boundaries

In scope:

- Visual hierarchy, spacing, typography, surface styling, control styling, and responsive generator layout
- Compact accessible scale/padding control treatment across all icon roles
- Purposeful reduced-motion-safe Motion transitions for generator UI state
- Focused visual/accessibility regression tests and documentation only if current capability descriptions change

Out of scope:

- New generator capabilities, output files, image roles, validation rules, API contracts, routes, checker behavior, or ready-page behavior
- New dependencies, icon libraries, design systems, fonts, illustrations, dark theme, or a global rebrand
- Rewriting user-visible product copy, adding animations to unrelated pages, or turning the generator into a multi-step wizard
- Changing scale/padding numerical bounds, values, server rendering, or preview geometry semantics

## Implementation constraints

- Follow `AGENTS.md`, especially Tailwind-first styling, strict TypeScript, RSC/client boundaries, semantic accessibility, Motion/reduced-motion guidance, object-URL cleanup, and mobile review.
- Use Tailwind utilities for component styling; only add a small shared primitive to `globals.css` if a browser-range styling limitation genuinely requires it. Keep global CSS narrowly scoped.
- Reuse/refine shared controls such as `RangeControl` rather than creating divergent slider implementations for each role.
- Keep components maintainable. Extract a small presentational primitive only when it removes actual repetition; do not build an unused design-system layer.
- Do not use external images, generated bitmap assets, or a new visual dependency for this redesign.
- Preserve unrelated current worktree changes and avoid broad formatting churn.

## Acceptance criteria

- The uploaded generator has a visibly more cohesive, intentional minimal design at desktop and narrow mobile widths, with clear source → preview → export hierarchy.
- Scale and Padding are compact, polished, and not visually full-width on wide cards; their current values, min/max, keyboard behavior, pointer/touch behavior, and domain limits remain correct.
- Every role that exposes scale/padding uses the same improved treatment without layout overflow, duplicate labels, or loss of preview synchronization.
- Motion adds observable but restrained transitions for meaningful editor state changes; with reduced-motion enabled, those transitions avoid movement/transform animation and the UI remains fully clear and usable.
- Preview artwork remains centered/clipped correctly for the existing padding/scale boundary combinations.
- All existing upload, role-control, manifest-help, output-setting, generation-pending, error/retry, locale, navigation, ready-route, and responsive flows remain working.
- New/updated tests validate compact control semantics and reduced-motion-safe behavior without using brittle full-page screenshots as the only evidence.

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

- The generator before upload and after upload at approximately 320 px, 768 px, and wide desktop widths.
- Regular and dedicated dark/Apple/manifest scale and padding controls by mouse/touch-like interaction and keyboard arrows/Home/End.
- Padding/scale boundary combinations already covered by preview-geometry tests, including high scale and maximum padding.
- Appearance and interaction with `prefers-reduced-motion: reduce` enabled.
- Error, help/disclosure, pending generation, and return-to-inheritance transitions for visual clarity without focus loss or layout jumps.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize the visual direction chosen, the new compact control pattern, the Motion behaviors, changed files, and verification results. Call out any visual decision that intentionally trades density for readability. Do not claim checks that were not run.
