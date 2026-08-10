# Connect the editor to favicon generation and download

## Mission

Turn FavForge's existing Generate button into a complete browser workflow. A user on either `/en` or `/es` must be able to submit the selected source image and current editor settings to `POST /api/v1/generate`, receive clear accessible progress or localized failure feedback, and download the returned Next.js favicon ZIP without losing their artwork or settings.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 2, 3, 6, 7, 8, and 13
- `README.md`
- `package.json`
- `src/components/editor/EditorShell.tsx`
- `src/components/upload/ImageDropzone.tsx`
- `src/lib/i18n/dictionaries.ts`
- `src/lib/api/response.ts`
- `src/app/api/v1/generate/route.ts`
- `src/app/api/v1/generate/route.test.ts`
- `src/types/favicon.ts`

Treat those files and the current worktree as ground truth. Preserve unrelated changes and the API's implemented contract.

## Current state

FavForge now has an independently tested `POST /api/v1/generate` route. It accepts multipart fields named `image`, `settings`, and `profile`, then returns `favforge-nextjs.zip` with `Content-Type: application/zip`. The localized editor already owns the source `File`, object URL, and `IconSettings`, but its Generate button only logs them. There is no browser API client, request state, download lifecycle, success panel, or localized generation error copy.

## Required user flow

1. When the user activates Generate, submit a same-origin `POST` request to `/api/v1/generate` using `FormData`:
   - `image`: the current source `File`;
   - `settings`: `JSON.stringify` of the current settings object;
   - `profile`: `nextjs`.
2. Snapshot the file and settings used for that request. Prevent duplicate submissions and disable every control that could change the source or settings until the request settles: Remove, Replace, scale, padding, background color, transparency, and Generate.
3. While pending:
   - change the button label to a localized “Generating…” state;
   - expose the pending status through an `aria-live="polite"` region;
   - keep focus stable on the Generate button;
   - show a restrained visual indicator that respects reduced-motion preferences.
4. On a valid success response:
   - require a non-empty body and an `application/zip` content type;
   - create a browser object URL for the ZIP;
   - trigger one download named `favforge-nextjs.zip`;
   - show a localized success panel containing a normal download link for downloading the same package again;
   - summarize the eight archive paths produced by the implemented Next.js profile and explain that its included `README.md` contains integration instructions.
5. On failure:
   - keep the source image, previews, and settings intact;
   - restore all controls;
   - show a localized `role="alert"` message near the Generate action;
   - let the user retry with the same state;
   - never display API `details`, raw server messages, response bodies, stack traces, or uploaded content.
6. Clear any previous generation error when a retry starts. Clear and revoke any previous successful package when a new generation starts or as soon as the source or any setting changes, because an old ZIP must not be presented as the new result.
7. Abort an active request when `EditorShell` unmounts. Revoke every generated ZIP object URL on replacement, invalidation, failure after a previous result, and unmount. Preserve the existing source-image object URL cleanup.

## Browser API client

Move request construction and response parsing into a small browser-safe module under `src/lib/api`; keep UI state and localized copy in the component.

If the client needs the API error types, refactor the type-only public contract out of `src/lib/api/response.ts` into a module that does not import `next/server`. The server response helper may consume that shared contract, but Client Components must not import a module with server runtime dependencies.

The client helper must:

- accept the source `File`, `IconSettings`, and optional `AbortSignal`;
- build the exact multipart request described above;
- distinguish success, known API errors, malformed/non-JSON error responses, invalid ZIP success responses, network failures, and aborts without using `any` or unsafe casts;
- validate the shape of an error response at runtime before trusting its code;
- return a `Blob` or a typed result/error; it must not create object URLs, click anchors, translate messages, or mutate React state;
- avoid adding headers for multipart content type, so the browser supplies the boundary;
- use no new production dependency.

Do not treat aborts as user-facing failures. The UI may silently discard an aborted request during unmount.

## Localized error behavior

Add English and Spanish dictionary entries for pending, success, retry/download, package summary, and errors. Map outcomes to concise localized UI messages rather than echoing English API messages:

- `FILE_TOO_LARGE`: the source exceeds the 4 MB limit.
- `UNSUPPORTED_IMAGE_TYPE`: use a PNG, JPEG, or SVG source.
- `UNPROCESSABLE_IMAGE`: the image could not be processed safely; try another source.
- `OUTPUT_TOO_LARGE`: the resulting package exceeded the supported download size; reduce artwork complexity or try another source.
- `INTERNAL_ERROR`: generation failed on the server; retry.
- Other valid 4xx API codes: the generation request was invalid; review the source and settings.
- Network/fetch failure: FavForge could not reach the generation service; check the connection and retry.
- Invalid success or unrecognized response: FavForge received an invalid response; retry.

Keep archive paths and the fixed download filename untranslated.

## Result presentation

Place the result feedback next to the existing Generate action rather than redesigning the editor. The success state must visibly provide:

- a localized “package ready” heading;
- a download-again link using the generated object URL and `download="favforge-nextjs.zip"`;
- a compact list of:
  - `app/favicon.ico`
  - `app/icon.png`
  - `app/apple-icon.png`
  - `public/icons/icon-192.png`
  - `public/icons/icon-512.png`
  - `public/icons/icon-maskable-512.png`
  - `public/manifest.webmanifest`
  - `README.md`
- localized guidance to read the included README for placement and manifest setup.

Use Motion only for a purposeful entrance/exit of feedback if it improves clarity, inside the existing reduced-motion configuration. Keep simple color and hover effects in CSS.

## Automated tests

Use the existing Vitest setup. Add focused unit tests for the browser-safe API client without introducing React Testing Library, jsdom, or Playwright in this slice.

Cover at least:

- the request method, URL, and exact FormData fields/serialized settings;
- omission of a manually supplied multipart `Content-Type` header;
- acceptance of a non-empty ZIP response;
- known, structurally valid API errors;
- malformed JSON and structurally invalid error bodies;
- HTTP success with a missing/wrong content type or empty body;
- fetch/network rejection;
- forwarding the abort signal.

Mock `fetch` at the helper boundary and restore global state after each test. Test user-visible lifecycle and accessibility manually for now; do not add a browser testing stack merely to satisfy this prompt.

## Scope boundaries

In scope:

- Same-origin editor submission to the implemented generation API
- Loading, success, failure, retry, automatic download, and download-again behavior
- Localized English and Spanish copy
- Browser-safe API contract/parsing utilities and unit tests
- Generated ZIP URL and request cleanup
- README updates reflecting the completed web generation/download flow

Out of scope:

- Changes to server validation, rendering, export files, manifest, ICO, ZIP, or API status codes
- Inspecting ZIP contents in the browser
- Editing the generated manifest name before download
- Additional export profiles or profile selector UI
- Upload progress, server processing percentage, cancellation button, or background jobs
- Persisting generated packages across navigation or reload
- Toast libraries, state-management libraries, or other new production dependencies
- Playwright installation and end-to-end CI; that is a separate follow-up
- Checker, API docs page, authentication, quotas, or deployment setup

## Implementation constraints

- Keep `EditorShell` as the owner of editor and generation state, but extract focused child components if result/error markup makes it materially easier to read.
- Use native `fetch`, `FormData`, `Blob`, anchor download behavior, `AbortController`, and object URLs.
- Never send the source object URL to the API; send the original `File`.
- Do not import `next/server`, Sharp, archive modules, or other server-only code into the client bundle.
- Treat the API response as untrusted even though it is same-origin.
- Do not parse or trust `Content-Disposition`; use the fixed product filename `favforge-nextjs.zip`.
- Preserve keyboard behavior, visible focus, narrow mobile layout, current preview responsiveness, file replacement behavior, and source URL cleanup.
- Update `README.md` current features, planned features, status, and relevant architecture wording. Update `idea.md` only if implementation requires a product decision that conflicts with this brief.
- Follow the permanent project rules in `AGENTS.md`; do not duplicate or weaken them.

## Acceptance criteria

- Generate sends the selected original file and current settings to `/api/v1/generate` with profile `nextjs`.
- Only one request can be active, and source/settings controls are disabled while it runs.
- A valid response initiates one ZIP download and exposes an accessible download-again link plus the exact package summary.
- English and Spanish users receive localized pending, success, and error feedback.
- Known server failures, malformed responses, and network failures are handled without losing editor work or leaking server internals.
- Retrying succeeds without selecting the file again.
- Changing source or settings invalidates and revokes a stale successful download.
- Unmounting aborts pending work and releases source and package object URLs.
- The browser client has focused Vitest coverage, and existing API tests remain green.
- No production dependency is added.
- README no longer says the Generate button is disconnected.

## Verification

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
git diff --check
```

Then run the application locally and manually verify in both `/en` and `/es`:

- Successful generation from at least one raster source and one safe SVG.
- The initial automatic ZIP download and the download-again link.
- The ZIP filename and eight-entry result summary.
- Pending labels, disabled controls, stable focus, keyboard-only operation, and live-region/error announcements.
- Retry after a simulated network failure and after a real API validation failure.
- Result invalidation after changing a setting and after replacing/removing the source.
- No duplicate request from rapid activation.
- Narrow mobile and desktop layouts.
- Reduced-motion behavior.
- No leaked object URLs or pending request after replacement, removal, retry, and unmount.

Use browser developer tools or a temporary local fetch interception to exercise network and malformed-response paths; do not commit production failure switches. Inspect one downloaded archive to confirm the UI received the real API output. Remove temporary downloads afterward.

## Handoff

Summarize the user flow, client/API boundary, localized states, lifecycle cleanup, and documentation updates. List each automated and manual check with its exact result, and call out any browser behavior that remains covered only manually. Do not claim checks that were not run.
