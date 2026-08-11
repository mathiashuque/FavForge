# Fix padding and scale geometry in live previews

## Mission

Fix the generator preview regression where increasing padding can make the uploaded artwork disappear, clip unexpectedly, or visually escape its icon frame. At every valid scale/padding combination, each FavForge live preview must keep the artwork centered and clipped only by its intended icon boundary, while matching the geometry used by the generated raster package as closely as browser preview rendering permits.

## Read first

- `AGENTS.md`
- `idea.md`, especially the customization and preview requirements
- `README.md`
- `package.json`
- `src/components/previews/PreviewArtwork.tsx`
- every component that renders `PreviewArtwork` under `src/components/previews/`
- `src/components/editor/EditorShell.tsx`
- `src/types/favicon.ts`
- `src/lib/image/layout.ts` and `layout.test.ts`
- `src/lib/image/transform.ts` and `transform.test.ts`
- existing generator, responsive, and generation Playwright specs under `e2e/`

Treat those files and the current worktree as the source of truth. Preserve unrelated work, including any in-progress platform-aware editor or landing-page changes.

## Current state

`PreviewArtwork` currently applies `padding` to the outer preview frame, then renders a full-size nested box and applies `transform: scale(...)` to it. Server-side rendering instead computes the artwork box in one pass with `computeArtworkBoxSize(targetSize, padding, scale)`: `(1 - 2 × padding/100) × scale/100`, centered on the output canvas and clipped only when that computed box exceeds the canvas.

The CSS nesting/transform approach can produce invalid-looking preview geometry at non-default settings: adding padding can cause the art to vanish or appear outside the expected bounds. This is particularly confusing because users rely on previews to decide whether to generate.

## Required behavior

1. Establish one explicit artwork-box geometry model shared by preview and server rendering. Extend `src/lib/image/layout.ts` with a runtime-neutral helper if useful; do not duplicate percentage arithmetic independently in each preview component.
2. Refactor `PreviewArtwork` to treat its outer element as the fixed icon canvas:
   - It owns the background/transparency grid, shape classes, clipping, and the fixed dimensions supplied by its caller.
   - It must not use outer CSS padding as a layout shortcut for artwork sizing.
   - It renders one centered, relatively positioned artwork box whose width and height represent the combined padding-and-scale fraction.
   - The image fills that artwork box with `object-contain`, preserving source aspect ratio.
   - The artwork box remains centered at every valid input, including fractional CSS pixel sizes in small browser-tab and search-result previews.
3. Match the existing server semantics deliberately:
   - At `scale: 100`, increasing padding visibly reduces the artwork while retaining the selected background around it.
   - Scale combines multiplicatively with remaining space after padding, consistent with `computeArtworkBoxSize`.
   - When the computed artwork box is larger than the canvas (for example, low padding and scale above 100), the preview remains centered and clips symmetrically at the canvas boundary, just as generated output does. It must never expand the layout, bleed into neighboring preview UI, or become invisible.
   - The valid bounds remain those in the existing settings schema; do not silently clamp, change slider limits, or reinterpret settings in this regression fix.
4. Preserve all existing preview behavior: transparent-background grid, alternate shape classes, descriptive image alt text, `next/image` configuration, and the no-upload/no-preview lifecycle. Do not change server transformation output merely to conceal a client-preview issue unless a shared geometry test demonstrates an actual server defect.
5. Make the fix work for every current preview context, including small browser tab/search icons and the larger iOS/Android/mobile contexts. It must also work for the regular and any inherited/dedicated platform variants present in the current worktree.

## Scope boundaries

In scope:

- The shared preview artwork layout primitive and its geometry helper/tests
- Any targeted preview consumer adjustment needed to preserve a fixed, clipped canvas
- Automated and manual regression coverage for padding/scale combinations

Out of scope:

- New editor controls, changed scale/padding ranges, new export profiles, or package-file changes
- Pixel-perfect emulation of particular browsers, search engines, Android launchers, or iOS
- Crop-position, fit-mode, or source-image-processing redesign
- Landing-page, API-surface, localization-copy, or unrelated styling refactors

## Implementation constraints

- Follow `AGENTS.md`, including strict TypeScript, component boundaries, accessibility, Tailwind-first styling, and reduced-motion requirements.
- `src/lib/image/layout.ts` must remain usable in both browser components and Node image processing: do not import React, Next, Sharp, or Node-only modules into it.
- Keep the server’s final raster pipeline authoritative and bounded. The browser preview is approximate but its art-box fraction and centering must agree with the server formula.
- Do not add a dependency. CSS, React, existing utilities, and Vitest/Playwright are sufficient.
- Keep object-URL cleanup and generation behavior unchanged.

## Acceptance criteria

- With default settings, all existing previews retain their current centered, contained appearance.
- At padding `0`, `10`, and `30` with scale `50`, `100`, and `150`, the artwork remains visible (unless its intentionally clipped portion lies beyond a canvas at high scale), centered, and contained by each preview frame without layout overflow.
- At `padding: 30, scale: 100`, artwork is visibly smaller with a consistent background margin; it does not disappear.
- At `padding: 0, scale: 150`, artwork is centered and symmetrically clipped inside the canvas; it does not shift or overflow its preview card.
- The shared geometry tests prove the preview fraction corresponds to `computeArtworkBoxSize` for representative target sizes and boundary values.
- A browser regression test uploads an image, changes padding and scale through the actual controls, and verifies that at least the browser-tab, search-result, and mobile/platform preview canvases retain bounded visible artwork. Use stable test IDs or accessible semantics only where needed; do not make the test depend on a fragile screenshot of an entire page.
- Existing unit, integration, localization, and generation flows remain passing.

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

- Upload a square source and a non-square source at `/generator` and `/es/generator`.
- For each, move padding from 0 to 30 and scale from 50 to 150, checking the smallest browser/search icon and a large mobile/platform icon.
- Confirm background/transparency remains visible around padded artwork, the artwork stays centered, and no preview affects surrounding layout at narrow mobile and desktop widths.
- Repeat a default generation and confirm the generated package flow is unchanged.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the suite passed.

## Handoff

Summarize the root cause and geometry model used, list changed files and verification results, and call out any remaining browser-preview approximation. Do not claim checks that were not run.
