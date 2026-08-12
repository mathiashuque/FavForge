# Polish the FavForge landing page with minimal Motion design

## Mission

Transform FavForge’s public landing page into a more memorable, polished portfolio front page while preserving its calm, minimal, developer-oriented character. Give the implementation agent creative freedom over visual hierarchy, layout, composition, component treatment, and animation choreography, using the installed `motion` package intentionally.

The landing should communicate one idea within seconds: FavForge turns one piece of artwork into a complete, trustworthy favicon package, with previews and installation support. It must feel designed and expressive without becoming noisy, generic SaaS marketing, or a clone of another favicon generator.

## Read first

- `AGENTS.md`
- `idea.md`, especially the product summary, principles, user flow, and public-product/API boundary.
- `README.md`, current feature list and canonical route policy.
- `package.json`
- `src/components/landing/LandingPage.tsx`
- `src/components/landing/FlowVisual.tsx`
- `src/components/motion/Reveal.tsx`
- `src/components/layout/Header.tsx`, `src/components/layout/SiteFooter.tsx`, and `src/components/layout/Container.tsx`
- `src/app/globals.css`
- `src/lib/i18n/dictionaries.ts` and `src/lib/i18n/routes.ts`
- `src/app/[lang]/page.tsx` plus the existing landing SEO/JSON-LD work, if present.
- `e2e/locale.spec.ts`, `e2e/landing-responsive-reduced-motion.spec.ts`, `e2e/seo-metadata.spec.ts`, and other current landing E2E coverage.

Before editing, inspect `git status` and preserve unrelated work. In particular, do not overwrite concurrent shared-footer, SEO, checker-polish, or generated-result changes.

## Current state

The landing is a localized server-rendered composition with:

- a persistent shared header and footer;
- hero eyebrow, title, description, primary generator CTA, and in-page package CTA;
- `FlowVisual`, a simple source → previews → ZIP diagram;
- a three-card capabilities section;
- a package section with a dark terminal-like file list;
- a final CTA;
- basic `Reveal` entrances for hero and in-view sections.

Its UX and content are correct, but it reads as a clean first pass: large areas are visually flat, the hero illustration is modest, section rhythm can be more deliberate, and the animation system has little orchestration beyond repeated upward reveals.

## Creative direction

The executor has latitude to make strong design decisions within these guardrails:

- Keep FavForge light, editorial, precise, and approachable for developers. Use zinc/near-white surfaces with FavForge’s restrained orange accent; use dense contrast only where it sharpens hierarchy.
- Preserve the existing localized content and information architecture as the baseline, but improve its presentation. Small copy additions are allowed only when necessary for accessible UI context and must be typed/localized.
- Make the hero feel like a product introduction, not a generic headline beside random decoration. Evolve `FlowVisual` or replace it with a repository-native, code-built visual that meaningfully expresses artwork → contexts → favicon package.
- Use visual depth through spacing, borders, tonal panels, typography, subtle texture/patterns, or component composition — not decorative gradients, stock imagery, remote assets, or heavy shadows.
- Improve section-to-section pacing. Capability cards, the package/file presentation, and the final CTA should feel like parts of one coherent story rather than separate bordered blocks.
- Retain the minimal page’s readability and scannability. Do not introduce dense dashboards, carousels, testimonials, fake customer logos, pricing, statistics, social proof, blog content, or feature claims the product does not support.

Creative freedom applies to exact geometry, card styles, art direction, and hierarchy; it does not authorize a new product scope or visual dependency.

## Motion requirements

Use `motion/react` to establish a coherent, restrained motion language. Build on or carefully evolve `Reveal`; avoid scattering isolated animations across components.

Implement purposeful movement such as:

- a short, staged hero entrance with distinct timing for eyebrow/title/body/actions and the visual;
- a small orchestrated transformation or progress relationship inside the hero flow visual (source, previews, package), only if it clarifies the product story;
- staggered card/section arrivals when they enter the viewport;
- subtle layout/state transitions that reinforce hover/focus or CTA emphasis when appropriate.

All motion must:

- respect `prefers-reduced-motion` via Motion’s user reduced-motion support and/or Tailwind `motion-reduce` utilities;
- avoid continuous decorative loops, scroll-jacking, parallax, large translations, delays that hide important content, or animation that becomes the sole communication method;
- preserve immediate keyboard/pointer interaction, layout stability, and performance on a narrow mobile device;
- avoid timers, listeners, or resource lifecycles that can leak.

CSS remains preferred for simple color/border hover states; reserve Motion for choreographed entrances and meaningful stateful visual relationships.

## Functional and accessibility constraints

- Preserve localized routes and all current navigation behavior: primary CTAs go to the locale-matched generator; the secondary CTA targets `#package`; header language switching stays surface-aware.
- Preserve heading levels, semantic sections, `#main`, `#features`, and `#package` anchors, skip-link behavior, visible focus styles, and keyboard-operable CTAs.
- Preserve the landing’s strict public-product messaging. Do not mention `/api`, internal endpoints, `curl`, Blob storage, or implementation details in visible landing copy or decoration.
- Do not remove or weaken existing landing metadata, canonical/hreflang behavior, JSON-LD, root site icon/manifest conventions, or SEO tests.
- Do not render user-uploaded assets, generated-result links, or dynamic external content on the landing.
- Keep text contrast and tap targets accessible. Any decorative visual is `aria-hidden`; meaningful images need accurate localized alt text.
- Ensure no horizontal overflow at approximately 320–375 px, and that all CTA labels remain visible/usable at narrow widths.

## Scope boundaries

In scope:

- Landing component composition, Tailwind styling, repository-native visual treatment, Motion choreography, focused component utilities, and narrow landing-specific test adjustments.

Out of scope:

- Changes to generator, checker, ready workspace, footer/header behavior, route structure, SEO behavior, dictionaries’ substantive product claims, API/image-processing behavior, or global design-system redesign.
- New dependencies, icon libraries, image-generation services, stock assets, external images/fonts, dark-mode implementation, analytics, or marketing integrations.
- Content expansion into additional pages/sections, testimonials, blog posts, pricing, or unimplemented product promises.

## Acceptance criteria

- `/` and `/es` present a visibly more intentional, polished, minimal landing experience while retaining the current product story and localized text.
- Hero, flow visual, capabilities, package, and final CTA form a cohesive visual narrative that clearly leads to the locale-matched generator CTA.
- Motion enhances entrance and flow understanding without creating distraction; all meaningful content is fully clear with reduced motion enabled.
- The existing section anchors, CTA destinations, language switcher, shared footer, semantic structure, and keyboard access remain correct.
- The landing contains no public API/internal-storage wording, external imagery, stock/decorative clutter, invented claims, or extra runtime dependencies.
- At mobile, tablet, and desktop widths the layout has no horizontal overflow, readable type, usable controls, and appropriately scaled visual decoration.
- Existing locale, navigation, responsive/reduced-motion, metadata, and JSON-LD coverage continues to pass; unrelated worktree changes are untouched.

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

Keep existing landing behavior tests and add/update focused browser coverage only when needed to protect the improved visual structure or Motion/reduced-motion behavior. Do not assert brittle pixel measurements or implementation-only class names.

Manually verify:

- English and Spanish landing pages at approximately 320 px, tablet, and wide desktop widths.
- Primary CTA, secondary `#package` CTA, header navigation/language switching, footer, keyboard focus order, and skip link.
- Normal-motion and reduced-motion settings: hero and in-view content remain visible/understandable immediately, animations are restrained, and there is no horizontal overflow or clipped visual content.
- Page source/head still contains the existing localized SEO metadata, alternates, JSON-LD, and FavForge site-icon/manifest metadata after the UI refinement.

## Handoff

Summarize the visual direction and Motion decisions, list changed files and verification results, and clearly note any unavailable browser or reduced-motion checks. Preserve unrelated work and do not claim changes to SEO, routing, API behavior, or favicon generation.
