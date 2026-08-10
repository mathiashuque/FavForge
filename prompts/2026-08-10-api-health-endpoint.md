# Add the FavForge API health endpoint

## Mission

Implement the first public FavForge API route: `GET /api/v1/health`. It must provide a small, stable availability response that works locally and in a Vercel deployment, while establishing the versioned API namespace without starting the image-generation pipeline.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 2, 3, 8, 10, 11, and 12
- `README.md`
- `package.json`
- `src/proxy.ts`
- The current `src/app` tree

Treat those files and the current worktree as the source of truth. Preserve unrelated changes.

## Current state

FavForge has localized frontend routes at `/en` and `/es`, but it has no route handlers under `src/app/api` yet. The product contract in `idea.md` already defines a versioned health endpoint and its exact successful payload. The repository has lint, TypeScript, and production-build commands, but no automated test runner.

## Required behavior

1. Add `GET /api/v1/health` using a Next.js App Router route handler.
2. Return `200 OK` with a JSON body exactly equivalent to:

   ```json
   {
     "status": "ok",
     "version": "1"
   }
   ```

3. Return the correct JSON content type. Keep the endpoint outside locale routing; `/api/v1/health` must neither redirect to nor depend on `/en` or `/es`.
4. Keep the route stateless and independent of browser UI, dictionaries, image-processing code, environment secrets, and persistent storage.
5. Update `README.md` so its current features, project structure, and status accurately acknowledge the available health endpoint without implying that generation or uploads are implemented.

## Scope boundaries

In scope:

- The health route and only the smallest supporting code genuinely needed by it
- Documentation of the newly available endpoint
- Verification of the route through a production build and an HTTP request

Out of scope:

- `POST /api/v1/generate`
- Shared error helpers that have no caller yet
- Runtime schemas, image inspection, Sharp, ZIP creation, manifests, or export profiles
- API authentication, rate limiting, storage, queues, monitoring integrations, or deployment setup
- Adding a test framework solely for this endpoint
- Adding a localized frontend health page

## Implementation constraints

- Use the App Router location implied by the public contract: `src/app/api/v1/health/route.ts`.
- Use the platform and Next.js response APIs; add no dependency.
- Keep API values unlocalized and preserve the exact contract above.
- Confirm that `src/proxy.ts` continues to exclude `/api` routes from locale handling. Change the proxy only if inspection proves the endpoint would otherwise be intercepted.
- Follow the permanent project rules in `AGENTS.md`; do not duplicate or weaken them.

## Acceptance criteria

- A request to `/api/v1/health` returns HTTP 200 and the two required string fields with no additional fields.
- The response advertises a JSON content type.
- The route works without a locale prefix and does not redirect when `Accept-Language` is English or Spanish.
- Existing `/en` and `/es` pages still build successfully.
- No production dependency is added.
- `README.md` distinguishes the implemented health endpoint from the still-planned generation API.

## Verification

Run:

```bash
npm run lint
npm run typecheck
npm run build
git diff --check
```

Then start the production build on an available local port and make an HTTP request to `/api/v1/health`. Record the status, `Content-Type`, and response body. Also request the endpoint with an `Accept-Language: es` header to confirm that locale routing does not redirect it. Stop the local server after verification.

Do not add or claim automated tests because no test tooling currently exists.

## Handoff

Summarize the implementation, list the checks and their exact results, and call out any remaining risk or unavailable verification. Do not claim checks that were not run.
