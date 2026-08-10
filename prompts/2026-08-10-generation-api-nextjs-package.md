# Build the Next.js favicon generation API

## Mission

Implement FavForge's first authoritative generation workflow at `POST /api/v1/generate`. A direct API consumer must be able to submit a supported source image, current editor settings, and the `nextjs` profile, then receive a deterministic ZIP containing a usable Next.js App Router favicon package. Complete the backend contract and its automated coverage, but do not connect the browser editor yet.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 2, 3, 5, and 7–13
- `README.md`
- `package.json`
- `.github/workflows/ci.yml`
- `src/app/api/v1/health/route.ts`
- `src/lib/image/file-validation.ts`
- `src/types/favicon.ts`
- `src/components/previews/PreviewArtwork.tsx`

Before choosing dependency APIs or Vercel-specific behavior, verify their current official documentation. Useful starting points include:

- [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
- [Next.js route file reference](https://nextjs.org/docs/app/api-reference/file-conventions/route)
- [Sharp input and safety options](https://sharp.pixelplumbing.com/api-constructor/)
- [Sharp metadata](https://sharp.pixelplumbing.com/api-input/)
- [Sharp resizing](https://sharp.pixelplumbing.com/api-resize/)
- [Sharp compositing](https://sharp.pixelplumbing.com/api-composite/)
- The Vercel references already maintained in `idea.md`

Treat those sources and the current worktree as ground truth. Preserve unrelated changes, including the completed health route and browser upload validation.

## Current state

FavForge exposes only `GET /api/v1/health`. The browser can select PNG, JPEG, or SVG files up to 4 MB, adjust scale, padding, background color, and transparency, and render approximate previews. The Generate button still logs editor state. There is no server runtime validation, image decoder, export profile, ZIP builder, generation route, or test runner.

## Public request contract

Implement `POST /api/v1/generate` as `multipart/form-data` with exactly these required fields:

- `image`: one PNG, JPEG, or SVG `File`, at most `4 * 1024 * 1024` bytes.
- `settings`: a JSON string matching the current `IconSettings` shape:
  - `scale`: integer from 50 through 150;
  - `padding`: integer from 0 through 30;
  - `background`: six-digit hexadecimal color in `#RRGGBB` form;
  - `transparent`: boolean;
  - reject missing and unknown settings keys.
- `profile`: the exact string `nextjs`.

Do not accept settings from query parameters or silently coerce strings, booleans, numbers, colors, profile names, or malformed JSON. Keep the API unlocalized.

## Validation and error contract

Return every non-success response as JSON:

```json
{
  "error": {
    "code": "STABLE_MACHINE_CODE",
    "message": "Safe public explanation.",
    "details": []
  }
}
```

Create a small reusable API error/response helper because the generation route is its first real caller. Use stable codes and these status classes:

- `400` for a non-multipart or malformed multipart request, missing/duplicate/wrong-kind fields, malformed settings JSON, invalid settings, or unsupported profile.
- `413` when the image file exceeds `4 * 1024 * 1024` bytes. Use `Content-Length` only as an optional early rejection; multipart overhead means it cannot replace checking `File.size`.
- `415` when the declared media type, file signature, or decoded format is not PNG, JPEG, or SVG, including disagreement between those signals.
- `422` when a nominally supported image is corrupt, cannot be decoded safely, has missing/invalid dimensions, exceeds processing limits, or would produce a ZIP larger than the 4 MB output budget.
- `500` for an unexpected generation/archive failure, without returning stack traces, dependency messages, paths, or uploaded content.

Choose and export deliberate processing bounds from the server image module:

- Maximum source width or height: 8192 pixels.
- Maximum decoded raster pixels: 40,000,000.
- Only one image/frame/page.
- Maximum completed ZIP size: 4 MB, so the ordinary Vercel Function response remains below the documented platform ceiling.

Verify PNG and JPEG magic bytes rather than trusting the filename or browser MIME type. Treat SVG as hostile text: reject scripts, event-handler attributes, doctypes/entities, `foreignObject`, external URLs/resources, and malformed or dimensionless SVG. Render accepted SVG through the bounded image pipeline; never return it unchanged, inject it into HTML, fetch its references, or enable Sharp's unlimited input mode.

Do not log request bodies, image buffers, SVG source, or internal exceptions.

## Image transformation contract

Use Sharp in the Node.js runtime and keep route-handler code limited to HTTP translation. Put settings validation, source inspection, transformation math, export profiles, ICO creation, and archive assembly in focused modules under `src/lib` with no React dependencies.

For every raster target:

1. Start from the original uploaded bytes; never resize a previously generated target.
2. Apply EXIF orientation to raster sources.
3. Render onto an exact square canvas for the target size.
4. Preserve source aspect ratio and center it using contain behavior.
5. Match the current browser preview semantics with deterministic integer math:
   - available fraction = `1 - (2 * padding / 100)`;
   - artwork box = target size × available fraction × `scale / 100`;
   - round once to a positive integer at the final pixel calculation;
   - center the result and clip any portion outside the target canvas.
6. When transparency is respected, use a transparent RGBA canvas. Otherwise use the validated background color as an opaque canvas.
7. Strip source metadata from generated files.

Document the rounding rule in code and cover it with unit tests so the future frontend/API alignment work has one authoritative formula.

## Initial `nextjs` export profile

Represent the profile as typed data rather than scattered route logic. Generate exactly these archive entries in stable order:

| Archive path | Output | Background behavior |
| --- | --- | --- |
| `app/favicon.ico` | ICO containing 16×16, 32×32, and 48×48 PNG frames | Respect `transparent` |
| `app/icon.png` | 512×512 PNG | Respect `transparent` |
| `app/apple-icon.png` | 180×180 PNG | Always use the selected background color opaquely |
| `public/icons/icon-192.png` | 192×192 PNG | Respect `transparent` |
| `public/icons/icon-512.png` | 512×512 PNG | Respect `transparent` |
| `public/icons/icon-maskable-512.png` | 512×512 PNG | Always use the selected background color opaquely |
| `public/manifest.webmanifest` | UTF-8 JSON manifest | Not applicable |
| `README.md` | UTF-8 integration guide | Not applicable |

The manifest must be valid JSON with:

- placeholder `name` and `short_name` values of `App`, clearly called out for replacement in the generated README;
- `start_url: "/"`;
- `display: "standalone"`;
- `background_color` and `theme_color` equal to the submitted background color;
- 192 and 512 icons using purpose `any`;
- the maskable icon using purpose `maskable`.

The generated README must concisely explain where the archive paths belong in a Next.js App Router project, show the metadata needed to link `/manifest.webmanifest`, identify the manifest name placeholders, and list which assets force an opaque background. Keep generated instructions in English for this API version.

Create the multi-image ICO deterministically. A small, tested ICO container implementation over the generated PNG buffers is preferable to adding a narrowly used dependency, but use a maintained package if inspection shows that is safer and smaller.

Make the ZIP deterministic for identical inputs and settings: stable entry order, normalized path separators, fixed entry timestamps/metadata, and deterministic compression settings. Buffering is acceptable only with the explicit 4 MB output bound; otherwise bridge a bounded Node stream to the Web `Response` and release resources on errors.

## Success response

On success, return:

- HTTP `200`;
- `Content-Type: application/zip`;
- `Content-Disposition: attachment; filename="favforge-nextjs.zip"`;
- the generated ZIP body.

Do not return a JSON success envelope.

## Automated tests and CI

Introduce the smallest suitable TypeScript test runner as a development dependency and add `npm test`. Generate tiny valid PNG/JPEG/SVG inputs in test code or committed text fixtures; do not add opaque large binary fixtures.

Cover at least:

- settings boundaries and rejection of unknown/coerced values;
- upload byte limit and MIME/signature/decoded-format disagreement;
- corrupt input, unsafe SVG, dimension limit, and pixel limit;
- transformation math and exact output dimensions;
- transparent versus forced-opaque target behavior;
- exact archive entry list, manifest content, ICO frame sizes, and generated README essentials;
- deterministic archive bytes for identical input;
- route status codes, JSON error shape/content type, ZIP headers, and successful ZIP contents.

Add a CI test job using the repository's existing Node/npm setup, and make the production build depend on it. Do not add Playwright in this backend-only slice.

## Scope boundaries

In scope:

- Runtime dependencies genuinely required for bounded image decoding/rendering, runtime schema validation, and ZIP creation
- The public generation route and reusable server-side modules
- The single `nextjs` export profile above
- Unit and route-level integration tests
- CI execution of the new test suite
- README updates describing the implemented API, request example, limits, and current frontend/API distinction

Out of scope:

- Calling the endpoint from `EditorShell`
- Browser loading, success, error, retry, or download UI
- SVG preservation as `icon.svg`; all accepted sources are rasterized for this profile
- Additional profiles, positions, fit modes, app-name fields, separate maskable padding controls, or dark-mode assets
- API authentication, CORS expansion, rate limiting, database, jobs, object storage, or deployment configuration
- The website checker
- A `maxDuration` guess before generation time is measured

## Implementation constraints

- Explicitly export `runtime = "nodejs"` from the generation route.
- Share domain settings deliberately without making server modules depend on component props or dictionaries.
- Do not reuse the browser `File` validator as authoritative server validation; share safe constants/types where appropriate, but validate bytes and decoded metadata independently on the server.
- Keep memory, decoder settings, source dimensions, output size, and parallel work bounded. Prefer sequential or deliberately limited target generation over an unbounded `Promise.all`.
- Keep temporary work in memory where practical. If temporary files are unavoidable, use an isolated temporary directory and clean it on success and every failure; never treat the function filesystem as persistent.
- Update `README.md` and the project-structure diagram. Update `idea.md` only if implementation requires a product decision that differs from this brief.
- Follow the permanent project rules in `AGENTS.md`; do not duplicate or weaken them.

## Acceptance criteria

- A valid PNG, JPEG, or safe SVG request produces a downloadable ZIP with exactly the eight specified entries.
- Output images have their specified formats, dimensions, background behavior, and no carried source metadata.
- The favicon contains valid 16, 32, and 48 pixel frames.
- The manifest and generated integration README are internally consistent with archive paths.
- Identical request content produces byte-identical ZIP output.
- Every enumerated invalid request class returns the expected status family and consistent public JSON error shape.
- Oversized, corrupt, hostile, or excessive-dimension inputs are rejected before expensive or unbounded work.
- The route uses the Node.js runtime, stays outside locale routing, and works with English or Spanish `Accept-Language` headers without redirecting.
- Existing health and localized frontend routes continue to work.
- Tests run locally through `npm test` and in CI.
- README clearly states that direct API generation is implemented while the web editor is not connected to it yet.

## Verification

Run:

```bash
npm test
npm run lint
npm run typecheck
npm run build
npm audit --audit-level=high
git diff --check
```

Then run the production server on an available local port and use `curl` to submit at least one valid multipart request. Save the response outside the repository, record its status and headers, list the ZIP entries, inspect the manifest, and verify representative image dimensions plus ICO frames. Also manually exercise representative `400`, `413`, `415`, and `422` requests and confirm their JSON content type and safe error shape. Repeat a valid request and compare archive hashes to verify determinism. Stop the server and remove temporary outputs afterward.

Record approximate source bytes, output bytes, processing duration, and peak memory if the local tooling makes them available. Report measurements as evidence, not as invented production guarantees.

## Handoff

Summarize the API contract, dependencies, processing limits, archive contents, and documentation changes. List every automated and manual check with its exact result, include the measured output size and duration, and call out any remaining Vercel/native-binary or SVG-safety risk. Do not claim checks that were not run.
