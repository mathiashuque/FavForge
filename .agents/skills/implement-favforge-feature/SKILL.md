---
name: implement-favforge-feature
description: Implement complete FavForge product features across the Next.js frontend, versioned API, image-processing domain, previews, exports, or favicon checker. Use for building or changing editor controls, upload behavior, preview components, API routes, runtime validation, image generation, ZIP or manifest output, framework profiles, and existing-site checks.
---

# Implement a FavForge feature

Build the requested behavior as the smallest complete vertical slice while preserving the frontend/API boundary.

## Establish the slice

1. Read the relevant sections of `idea.md`, then inspect the current code and `package.json`.
2. State which behavior already exists and what the requested change adds.
3. Identify the affected boundaries:
   - Browser-only interaction or approximate preview
   - Public `/api/v1` contract
   - Shared validation or domain types
   - Node.js image/export pipeline
4. Reuse the current patterns unless the task exposes a concrete limitation.

Do not implement roadmap items that are not required by the request.

## Preserve the architecture

- Keep Server Components as the default and make the smallest interactive subtree a Client Component.
- Keep API route handlers responsible for HTTP translation only. Put reusable behavior in `src/lib`.
- Make the API result authoritative for generated assets. Browser previews may remain immediate and approximate.
- Keep public error responses consistent and avoid leaking implementation details.
- Avoid databases, queues, object storage, authentication, and state libraries until the feature demonstrates the need.

## Handle input safely

- Validate in the client for feedback and repeat every security-relevant validation on the server.
- Treat MIME types, names, extensions, SVG markup, remote URLs, and settings as untrusted.
- Bound upload bytes, decoded dimensions, pixel count, processing work, and output size.
- Keep the Vercel direct-upload product limit at 4 MB unless the architecture is intentionally changed to direct object-storage uploads.
- Use the Node.js runtime for native image processing.

## Finish the user experience

- Provide loading, success, recoverable error, and retry behavior for API interactions.
- Preserve keyboard access, visible focus, labels, useful announcements, and mobile layout.
- Clean up object URLs, streams, timers, and temporary resources on replacement, removal, failure, and unmount.
- Update product documentation when capabilities or contracts change.

## Verify

Inspect the final diff for unrelated changes and run the checks required by `AGENTS.md`. For generation or API work, also verify invalid input and returned status/content types. Report any check that cannot run because its tooling does not yet exist.
