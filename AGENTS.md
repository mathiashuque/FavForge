# FavForge agent guide

This file is the canonical project instruction set for coding agents. Keep it concise, current, and tool-neutral.

## Sources of truth

- Read `idea.md` for product intent, architecture, the internal generation route, Vercel constraints, and roadmap.
- Read `README.md` for the currently implemented feature set and local setup.
- Read `package.json` for available commands. Do not assume a test command or tool exists.
- Treat current code and tests as the implementation truth. If they conflict with product intent, call out the discrepancy instead of silently choosing one.

## Working approach

- Inspect the relevant code before proposing or making changes.
- Preserve unrelated user changes and keep each change focused on the request.
- Implement the smallest complete product slice; avoid speculative layers, empty placeholder files, and unused dependencies.
- Do not add a production dependency unless the requested feature needs it. Prefer platform and browser APIs when they are adequate.
- Update `README.md` or `idea.md` when a change alters current capabilities, generation-route behavior, architecture, limits, or roadmap decisions.

## Architecture

- Use Next.js App Router under `src/app`; do not introduce the Pages Router.
- Follow the canonical route policy: English is unprefixed (`/`, `/generator`) and Spanish is prefixed (`/es`, `/es/generator`); legacy `/en`-prefixed URLs redirect permanently via `next.config.ts`. `/` always renders English regardless of browser language. Preserve surface-aware language switching (landing ↔ landing, generator ↔ generator) via the helpers in `src/lib/i18n/routes.ts`. Place translated copy in the typed dictionaries under `src/lib/i18n`; do not hard-code interface copy in components.
- Prefer React Server Components. Add `"use client"` only at the narrowest boundary that needs state, effects, event handlers, or browser APIs.
- Keep route handlers under `src/app/api/v1` thin. Put validation, image processing, export profiles, and archive logic in `src/lib` without React dependencies.
- The frontend may use local browser transformations for instant previews, but the internal generation route owns authoritative generation and export output.
- `/api/v1/*` is a private, same-origin implementation detail for the browser app, not a public or versioned contract for external consumers — do not document, market, or invite direct/programmatic use of it. Still use consistent JSON errors and correct HTTP status and content types, since the frontend depends on that contract internally.
- Run image processing in the Node.js runtime for Vercel compatibility with native tooling such as `sharp`; do not move it to the Edge runtime.
- Keep generation synchronous (no queues/workers) until measured limits prove a need for them. Generation itself computes nothing statefully, but a successful request now uploads the rendered package to a private Vercel Blob store and returns short-lived (one-hour) signed GET URLs instead of the raw ZIP; that object storage is retention-only infrastructure for result handoff, not a job queue or database, and it stores no user-uploaded source material.
- Keep direct uploads at or below the documented 4 MB product limit. Validate limits in both the browser and the generation route.

## TypeScript and React

- Keep TypeScript strict and avoid `any`, unsafe casts, and non-null assertions unless the invariant is proven locally.
- Share domain types deliberately; do not couple the generation route or image-processing modules to component props.
- Keep state close to the interaction that owns it. Do not add a state library without a demonstrated cross-tree need.
- Clean up object URLs, timers, subscriptions, streams, and other resources.
- Avoid effects for values that can be derived during render.

## UI and accessibility

- Keep the interface minimal, responsive, and focused on the tool.
- Use semantic HTML, explicit labels, keyboard-operable controls, visible focus states, and useful error messages.
- Drag-and-drop must always have a keyboard-accessible file picker alternative.
- Check layouts at narrow mobile and desktop widths after meaningful UI changes.
- Use Tailwind utilities for component styling; reserve `globals.css` for truly global rules and shared primitives that utilities cannot express cleanly.
- Use Motion for stateful transitions and effects that benefit from orchestration; keep simple hover/color effects in CSS and respect reduced-motion preferences.

## Generation-route and image safety

- Treat filenames, MIME types, settings, URLs, SVG content, and image bytes as untrusted input.
- Validate file signatures, decoded dimensions, pixel count, request size, and processing bounds on the server.
- Never inject an uploaded SVG into application HTML.
- Do not log uploaded image content or expose internal processing errors to clients.
- For the future website checker, allow only public HTTP/HTTPS destinations and revalidate every redirect to prevent SSRF.

## Verification

Choose checks in proportion to the change, and fix failures before handing off:

- Documentation-only: `git diff --check`
- TypeScript or UI code: `npm run lint` and `npm run typecheck`
- Routes, dependencies, configuration, or production behavior: also run `npm run build`
- Tests: run the relevant suite when test tooling exists; do not invent or skip a claimed command
- Browser-visible flows (upload, editor controls, generation, downloads, locale routing): also run `npm run test:e2e` (Playwright; installs its own production build and server) when browsers are available; disclose explicitly if they are not

Manually review changed UI for keyboard access, object URL cleanup, client-component boundaries, and mobile layout. Review generation-route changes for validation, status codes, response types, resource cleanup, and Vercel constraints.

## Project skills

- Use `write-favforge-feature-prompt` to turn a product request or roadmap item into a clean-context implementation brief under `prompts/`.
- Use `implement-favforge-feature` for editor, preview, generation-route, processing, export, checker, or integration work.
- Use `verify-favforge-change` for pre-handoff validation, CI failures, or review of a local change.
