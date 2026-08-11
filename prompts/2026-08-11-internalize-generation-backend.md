# Remove the public API product surface

## Mission

Refocus FavForge as a browser-first favicon generator. Remove every public-facing mention, promise, navigation item, documentation section, and landing-page visual that presents FavForge as an API product. The landing page must describe the generator and its downloadable package only. Keep the existing server-side generation implementation working as an internal same-origin detail for the web app.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 1–3, 5–8, 10–13
- `README.md`
- `src/components/landing/LandingPage.tsx`
- `src/components/landing/FlowVisual.tsx`
- `src/components/layout/Header.tsx`
- `src/components/generator/GeneratorPage.tsx`
- `src/lib/i18n/dictionaries.ts`
- `src/app/api/v1/health/route.ts`
- `src/app/api/v1/generate/route.ts`
- `src/lib/api/generate-client.ts`
- `src/lib/api/response.ts`
- `src/lib/api/contract.ts`
- `e2e/locale.spec.ts`
- `e2e/generate-and-download.spec.ts`
- `e2e/generation-failure-retry.spec.ts`

Treat the current worktree as ground truth. Preserve unrelated work and the completed upload → generation → download behavior.

## Product decision

FavForge is no longer an API product and must not market, document, or invite direct endpoint use. Its public experience is the bilingual web generator:

- `/` and `/es` explain the product.
- `/generator` and `/es/generator` provide upload, customization, generation, and ZIP download.

The server-side route currently used by the browser remains an internal implementation detail for this slice. Do not describe it as a public API, public contract, integration surface, script/CI feature, or a capability users can call directly.

Important limitation: a same-origin Next.js route handler without authentication is still technically reachable over the network. This refactor removes the public product surface and public documentation; it does not claim to enforce network-level private access. Do not add misleading `Origin`, `Referer`, CORS, obscurity, or client-only checks as “security.” If true external-access prevention becomes required, plan an authenticated/session-bound or different server architecture in a separate decision.

## Required landing-page changes

Replace the API-first section with a package-focused section that helps users understand the tangible result of using FavForge.

1. Remove the API anchor, API navigation link, “See the API” action, endpoint names, request/response code block, and every API-related landing string in both languages.
2. Add one concise package/output section, using an anchor such as `#package`, that explains the generated Next.js-ready ZIP includes:
   - `favicon.ico`;
   - browser and app icons;
   - a web manifest;
   - an integration README.
3. Give that section a compact code/CSS-native visual or file-list treatment consistent with the current restrained zinc/white/orange design. Do not add images, dependencies, fake upload controls, or a generic feature grid.
4. Update hero and capability copy so it promises previews, customization, and a validated downloadable package—never direct calls, scripts, CI pipelines, endpoints, or a public contract.
5. Keep the existing primary generator CTAs and Motion choreography. Retarget the existing secondary hero CTA to the new package section.
6. Keep the landing concise, minimal, original, accessible, and reduced-motion-safe. Preserve the absence of any file input or dropzone on landing routes.

## Generator behavior

- Keep the generator pages and their full user flow unchanged: file validation, previews, controls, request lifecycle, localized feedback, ZIP download, download-again link, and object-URL cleanup.
- Update only user-facing wording that calls the browser request an API/service/endpoint. Use product language such as “generation,” “package,” “processing,” or “download” as appropriate.
- Preserve technical error mapping and safe response handling internally. Do not expose server error details to users.
- Do not move the generator back onto the landing page.

## Remove the unnecessary public health route

`GET /api/v1/health` exists only as a public availability endpoint and is not required by the browser generator. Remove it completely:

- delete `src/app/api/v1/health/route.ts`;
- remove its documentation, route-table references, tests if any, and landing/product mentions;
- confirm no application, test, CI, or E2E code still depends on it.

Do not remove or change the generation route in this task. The internal implementation may retain its current filesystem location and `src/lib/api` naming; renaming internal modules merely to avoid the word “API” is out of scope and risks needless churn.

## Documentation and canonical guidance

Update public-facing documentation so a repository visitor understands FavForge as a web tool rather than a programmable service:

- `README.md`:
  - remove the `/api/v1/*` route-table row;
  - remove the entire API reference, curl example, endpoint/error details, and claims about direct or programmatic use;
  - describe server-side processing only as part of the generator workflow, without publishing request paths or contracts;
  - remove API trees/endpoint comments from the public project-structure diagram, or replace them with a non-routable “internal generation” description;
  - update current features, roadmap, and status to say the browser generator creates and downloads the package;
  - retain accurate local setup and testing instructions.
- `idea.md`:
  - rewrite the product summary, architecture, responsibilities, principles, workflow, roadmap, and success criteria around one public web interface plus private server-side processing;
  - remove API consumers, public route diagrams, endpoint specifications, API docs/examples, keys/quotas, programmatic/CI use, and “API-first” language;
  - retain all relevant image safety, validation, Vercel, processing, archive, and testing decisions, reframed as internal generation-service concerns;
  - remove the health endpoint and future public checker endpoint from public plans. The future Checker remains a browser product surface, not a remotely callable API.
- `AGENTS.md`:
  - replace “public versioned API contract” language with guidance for private/internal generation route handlers and browser-to-server boundaries;
  - preserve validation, status/error, Node runtime, image safety, and Vercel requirements as internal engineering rules;
  - do not state that `/api/v1/*` is public or versioned for external consumers.

Historical implementation prompts under `prompts/` are archival records and may retain their original wording. Do not rewrite them unless a current harness reference actively presents them as current public documentation.

## Scope boundaries

In scope:

- Landing copy, navigation, sections, anchors, and package visual
- English and Spanish typed dictionary updates
- Generator wording that incorrectly exposes internal implementation details
- Removal of the unused public health route
- README, idea, AGENTS, metadata, route/build documentation, and relevant E2E wording/assertions
- Tests that prove public pages no longer advertise API behavior and existing generation still works

Out of scope:

- Renaming `src/app/api`, `src/lib/api`, or test helper identifiers solely for terminology
- Changing the POST generation handler’s behavior, validation, image processing, ZIP output, errors, or test coverage
- Implementing authentication, sessions, rate limiting, CORS policy, CSRF protection, IP filtering, WAF rules, or a server-action migration
- Hiding endpoint paths as a substitute for real access control
- Adding an API docs page, developer portal, SDK, API keys, or programmatic integration
- Adding a checker implementation or changing canonical landing/generator locale routes
- Revising archived historical prompts

## Implementation constraints

- Keep all public copy in the typed dictionaries. Remove now-unused dictionary fields and their consumers rather than leaving dead strings or `api` sections.
- Keep the landing as a Server Component by default and preserve its existing narrow Motion boundary and reduced-motion behavior.
- Preserve semantic headings, `main` target, skip link, visible focus, keyboard navigation, and mobile layout.
- Use real destinations only. The secondary hero action must point to the new package section, not a placeholder.
- Do not add a dependency, external service, image asset, or design-system package.
- Avoid a broad mechanical replacement of every internal technical occurrence of “api”; separate user-facing/product documentation from necessary implementation terminology.
- Preserve unrelated uncommitted work.

## Acceptance criteria

- Neither landing page contains “API,” endpoint paths, HTTP methods, curl, request/response contract language, scripts/CI integration claims, or an API navigation/section/link.
- Landing metadata, hero, capabilities, package section, final CTA, and footer describe only the browser generator and the downloadable package in English and Spanish.
- The landing secondary CTA reaches the package section and every header link has a real destination.
- No public README or product-documentation section invites direct endpoint use or exposes endpoint paths/contracts.
- The health route no longer exists or appears in the production route table.
- The generator still produces and downloads a valid package from both locale routes.
- Existing error handling remains safe and localized without exposing server details.
- E2E tests verify the landing’s API-free content and retain upload/generation/download coverage.
- `rg` over public presentation sources (`README.md`, `idea.md`, `src/components/landing`, `src/components/layout`, and `src/lib/i18n/dictionaries.ts`) finds no user-facing API/product-contract references after the intended internal terminology exclusions are applied.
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

Then inspect the production build route table to confirm the health route is gone and the four canonical browser routes remain. Manually verify `/`, `/es`, `/generator`, and `/es/generator` at narrow and desktop widths:

- landing pages contain no API terminology or endpoint examples;
- landing package navigation works by keyboard and mouse;
- language switching still preserves landing versus generator surfaces;
- generator upload, customization, generation, automatic download, and download-again continue to work;
- reduced-motion landing content stays immediately understandable.

Use a scoped `rg` check over the public presentation files named above and report any intentional internal exceptions separately. Do not claim the remaining server route is network-private.

## Handoff

Summarize the removed public surface, the new package-focused landing content, documentation changes, deleted health route, and preserved generator behavior. List all automated/manual checks and any intentionally retained internal route/module terminology. State plainly that endpoint-level access control was not implemented in this product-messaging refactor.
