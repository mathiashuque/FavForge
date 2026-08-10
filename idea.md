# FavForge — Favicon Generator and Preview Studio

> Upload one source image, preview it across real-world contexts, and generate a ready-to-use favicon package through either the web interface or the FavForge API.

## 1. Product summary

FavForge is a developer-focused web application and image-processing API for generating complete favicon and app-icon packages from a PNG, JPEG, or SVG source.

It solves four related problems:

1. **Generation** — create the files a modern website actually needs.
2. **Previewing** — show how artwork behaves in browser tabs, search results, mobile home screens, and masked icon contexts.
3. **Integration** — provide the generated files and setup instructions for the selected framework, starting with Next.js.
4. **Validation** — identify missing, incorrectly sized, or poorly configured favicons on an existing website.

FavForge is inspired by tools such as RealFaviconGenerator, but it should have its own product experience, visual design, terminology, and implementation.

The core promise is simple: a developer should get a dependable result in a few minutes without first researching every browser and platform convention. FavForge should turn that complexity into sensible defaults, visual feedback, and explicit integration steps.

## 2. Product shape: frontend and API

FavForge is one product with two interfaces:

- A polished browser-based editor for people.
- A versioned HTTP API for the frontend, scripts, CI pipelines, and future integrations.

The frontend must use the same API available to external consumers for all authoritative processing and export operations. Image generation should not be implemented as private logic that only the page can access.

For the first versions, both interfaces live in one Next.js application and are deployed together on Vercel:

```text
Browser or API consumer
          │
          ▼
┌───────────────────────────────┐
│ Next.js application           │
│                               │
│ Frontend routes               │
│ - / and /es (landing)         │
│ - /generator and /es/generator│
│ - /checker (future)           │
│ - /docs/api (future)          │
│                               │
│ API routes                    │
│ - /api/v1/health              │
│ - /api/v1/generate            │
│ - /api/v1/check   (future)    │
│          │                    │
│          ▼                    │
│ Validation and image pipeline │
└───────────────────────────────┘
```

In the repository, the API is implemented with App Router route handlers under `src/app/api`. The `app` directory is a Next.js source convention and is not part of the public URL, so `src/app/api/v1/generate/route.ts` is exposed as `/api/v1/generate`.

English is the unprefixed, canonical default language; Spanish is served under an explicit `/es` prefix. The product landing page lives at `/` and `/es`; the generator tool lives at `/generator` and `/es/generator`. `/` always renders in English regardless of browser language — automatic `Accept-Language`-based redirecting was deliberately removed in favor of a stable, linkable, crawlable default with Spanish reachable through the language switcher and metadata alternates. Legacy `/en`-prefixed URLs permanently redirect to their unprefixed equivalents.

This monolithic structure keeps the portfolio project easy to understand and deploy. The frontend calls the API over same-origin HTTP, including in Vercel preview deployments. The processing layer should remain independent of React and route handlers so it can be extracted into a worker or separate service later if scale or platform limits require it.

## 3. Responsibilities

### Frontend

The frontend owns:

- File selection and immediate client-side validation.
- Fast, approximate previews using CSS and browser APIs.
- Editor state and accessible controls.
- Calling the FavForge API for definitive processing.
- Displaying validation and processing errors.
- Downloading the returned package.
- Showing framework-specific integration instructions.

### API

The API owns:

- Treating every request as untrusted input.
- Validating MIME type, file signature, size, dimensions, and settings.
- Decoding and normalizing source artwork safely.
- Applying scale, padding, background, fit, and masking rules.
- Generating all required raster and vector outputs.
- Creating manifests and framework-specific instructions.
- Packaging generated files into a ZIP.
- Returning predictable error responses.
- Inspecting existing sites in the future.

### Shared domain layer

Types, validation rules, export profiles, and processing functions should live outside UI components and route handlers.

```text
src/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── health/route.ts
│   │       ├── generate/route.ts
│   │       └── check/route.ts       # Phase 3
│   ├── (english)/                   # Root layout (<html lang="en">): / and /generator
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── generator/page.tsx
│   └── es/                          # Root layout (<html lang="es">): /es and /es/generator
│       ├── layout.tsx
│       ├── page.tsx
│       └── generator/page.tsx
├── components/
│   ├── editor/
│   ├── generator/
│   ├── landing/
│   ├── layout/
│   ├── motion/
│   ├── previews/
│   └── upload/
├── lib/
│   ├── api/                         # Response and error helpers
│   ├── export-profiles/             # Next.js and future profiles
│   ├── i18n/                        # Locale config, dictionaries, and route-path helpers
│   ├── image/                       # Validation and processing pipeline
│   └── archive/                     # ZIP assembly
└── types/
```

Folders should be introduced when their first implementation is added; this is a target structure, not a reason to create empty placeholders.

## 4. Why build it?

Favicons look simple, but modern websites require several formats, sizes, metadata declarations, and platform-specific variations. A developer should be able to:

- Upload one good source image.
- See cropping or readability problems immediately.
- Adjust padding, scale, background, and masking.
- Generate a correct, reproducible output package.
- Download everything as a ZIP.
- Copy framework-specific setup instructions.
- Generate the same package programmatically through an API.
- Check an existing website and diagnose favicon problems.

The project demonstrates frontend product design, image processing, API design, TypeScript, accessibility, validation, downloadable artifact generation, and developer experience without requiring unnecessary infrastructure.

### Product surfaces

The product can grow into three related surfaces without trying to launch all of them at once:

1. **Generator** — the primary editor and export workflow.
2. **Checker** — an existing-site audit with visual results and technical findings.
3. **Guides** — concise reference material explaining formats, platforms, integration, and common failures.

A built-in logo maker is not part of the initial scope. FavForge begins with user-provided artwork and can consider basic source creation only after the generation and checker experiences are strong.

## 5. Technical direction

### Core

- Next.js with the App Router
- React Server Components by default
- Client Components only for browser interaction
- TypeScript in strict mode
- Tailwind CSS
- Motion for purposeful UI transitions and effects
- ESLint
- npm

### Processing

FavForge should use a hybrid model:

- The browser provides immediate, approximate visual previews.
- The API performs deterministic final rendering and packaging.
- The generated API result is the source of truth.

An image library such as `sharp` can perform server-side decoding, resizing, compositing, and format conversion. A ZIP library can assemble the final download. These dependencies should be added only when the generation pipeline is implemented.

### Validation

A schema validator such as Zod may be introduced with the API. Validation should cover both structured settings and uploaded files. TypeScript types alone do not validate runtime input.

### Testing

- Unit tests for settings validation, export profiles, and transformation calculations.
- Integration tests for API status codes, content types, and generated archive contents.
- Playwright tests for upload, customization, generation, download, and keyboard access.

## 6. Product principles

### Fast

Users should go from upload to download in a couple of minutes. Local previews should never wait on the network.

### Visual

Users should not need to understand favicon specifications before using the tool. Previews should reveal cropping, contrast, and safe-area problems.

### Developer-friendly

Every export should answer: “What files do I put where, and what code do I need?” API responses and errors should be equally clear.

### API-first, not API-heavy

The frontend consumes the product API, but FavForge does not need microservices, a database, queues, or authentication for the first generation flow. Begin with a stateless API and introduce infrastructure only for a demonstrated need.

### Opinionated defaults

Provide safe defaults and keep advanced controls out of the primary flow until users need them.

### Original

Use existing favicon tools as domain inspiration, not as visual templates. FavForge should have its own design system, information architecture, copy, previews, and export experience.

### Confidence without research

Users should not have to decide how many touch icons to create or memorize format support. FavForge owns those choices through maintained export profiles and explains only the decisions that affect the user's design.

## 7. Main user flow

### Step 1 — Upload

Supported input:

- PNG
- JPEG
- SVG

Initial rules:

- Maximum direct upload size: 4 MB, leaving room for multipart metadata within Vercel Function request limits.
- Raster dimensions must be within a safe processing limit.
- Square artwork is recommended but not required.
- Transparent backgrounds are supported.
- Client validation improves feedback, but the API repeats every security-relevant check.

After upload, show the original image and move the user into the editor.

### Step 2 — Customize

Initial controls:

- Scale
- Padding
- Background color
- Transparent background
- Mobile mask preview

Possible advanced controls:

- Position
- Fit mode: contain or cover
- Separate maskable-icon padding
- Platform-specific backgrounds
- Light and dark preview surfaces
- SVG preservation when possible
- Optional monochrome treatment
- Reset to recommended defaults

The browser updates visual previews immediately. When the user generates a package, the frontend sends the source file and settings to the API.

### Step 3 — Preview

Preview components should include:

- Browser tab with page title and active/inactive states.
- Search result with favicon, domain, title, and description.
- Mobile home-screen icon.
- Android maskable icon with circle, rounded-square, and squircle-like masks.
- Safe-area overlay for potential cropping.
- Bookmark presentation.
- Light and dark surfaces.

The goal is useful visual testing, not a pixel-perfect clone of a specific browser or search engine.

### Step 4 — Generate

The frontend submits a multipart request to the API. The server validates the request, renders each export target from the original source, creates metadata and instructions, and streams back a ZIP archive.

### Step 5 — Integrate

After generation, the UI should show:

- A download action.
- A summary of generated files.
- Exact destination paths.
- Framework-specific code or metadata.
- Warnings that do not prevent a valid export.

## 8. Initial API design

The API should be versioned from the beginning so later contract changes do not silently break consumers.

### `GET /api/v1/health`

Provides a lightweight availability check.

```json
{
  "status": "ok",
  "version": "1"
}
```

### `POST /api/v1/generate`

Accepts `multipart/form-data`:

- `image`: PNG, JPEG, or SVG file.
- `settings`: JSON containing validated icon settings.
- `profile`: export profile identifier, initially `nextjs`.

On success, return `200 OK` with `Content-Type: application/zip` and a useful `Content-Disposition` filename.

The first implementation should generate synchronously. A job-based API should only be introduced if real processing time or deployment limits make synchronous responses unreliable.

### `POST /api/v1/check` — future

Accepts a public website URL and returns discovered favicon declarations, reachable files, dimensions, formats, and actionable findings. This endpoint requires strong protections against server-side request forgery and access to private network ranges.

### Error format

Non-success responses should use one consistent JSON shape:

```json
{
  "error": {
    "code": "UNSUPPORTED_IMAGE_TYPE",
    "message": "Upload a PNG, JPEG, or SVG image.",
    "details": []
  }
}
```

Expected status codes include:

- `400` for malformed settings.
- `413` for oversized uploads.
- `415` for unsupported media.
- `422` for an image that cannot be decoded or processed.
- `429` when rate limiting is introduced.
- `500` for unexpected processing failures without leaking internals.

## 9. Generated output

Generated files should be defined by typed export profiles rather than scattered hard-coded logic. A Next.js profile could include:

```text
favicon.ico
icon.png
icon.svg                  # when preservation is valid
apple-icon.png
icon-192.png
icon-512.png
icon-maskable-512.png
manifest.webmanifest
README.md
```

Each profile should define target filename, dimensions, format, background behavior, maskability, and integration instructions. Every target should render from the original source to avoid quality loss from repeatedly resizing generated images.

The generated family should cover distinct roles rather than produce sizes without purpose:

- SVG or PNG artwork for modern browser tabs and search surfaces.
- A small compatibility `favicon.ico` fallback.
- A high-resolution Apple touch icon.
- Manifest icons for installable experiences.
- A separately validated maskable icon with safe padding.

FavForge should keep these choices in tested export profiles so they can evolve as platform support changes. The user-facing result should emphasize what to install, not the historical complexity behind it.

## 10. Security and operational limits

Image processing and remote-site inspection handle hostile input. The API should:

- Enforce request-size and decoded-dimension limits.
- Verify file signatures rather than trusting extensions or browser MIME values.
- Configure SVG handling defensively and never inject untrusted SVG into application HTML.
- Bound processing time and memory usage.
- Avoid persistent storage for the initial synchronous workflow.
- Avoid logging source images or sensitive request bodies.
- Return generated data directly and release temporary resources promptly.
- Add rate limiting before offering an unrestricted public API.
- Restrict remote checker requests to public HTTP/HTTPS destinations and revalidate redirects.

Authentication, API keys, quotas, persistent jobs, and usage billing are future decisions, not Phase 1 requirements.

## 11. Vercel deployment model

The intended production target is Vercel. The initial architecture should fit Vercel Functions rather than assume a persistent Node.js server.

### Runtime

- Run image generation in the **Node.js runtime**, not the Edge runtime, because the processing pipeline will use native Node.js image tooling such as `sharp`.
- Keep route handlers thin and import the processing pipeline from `src/lib`.
- Do not rely on in-memory global state being present across requests.
- Process with bounded buffers or streams and do not depend on the function filesystem for persistent storage.
- Set a deliberate `maxDuration` on processing routes only after measuring real generation times; a favicon package should remain a short synchronous operation.

### Payload strategy

Vercel Functions currently limit ordinary request and response bodies to 4.5 MB. The first release should therefore:

- Limit direct source uploads to 4 MB.
- Reject oversized inputs in the browser before making a request and repeat the check in the API.
- Keep generated favicon packages compact and stream the ZIP response where practical.
- Measure worst-case archive sizes in integration tests.

If larger sources become a real requirement, upload them directly to temporary object storage using a signed client upload and pass a short-lived asset reference to the generation function. Vercel Blob is a natural option, but it should not be introduced before it is needed.

### Function and bundle limits

- Keep the native image-processing dependency and its traced assets within Vercel's function bundle limit.
- Bound decoded pixel count, concurrency, CPU work, and output sizes—not just the compressed upload size.
- Close streams and other resources promptly because a warm function instance may serve concurrent invocations.
- Track processing duration and failures through Vercel logs and observability before adding more infrastructure.

### Delivery workflow

- Pull requests receive Vercel preview deployments once the project is connected.
- `main` represents the production deployment branch; `develop` may be used for integration CI without becoming a second long-lived environment unless needed.
- CI remains responsible for audit, lint, typecheck, tests, and production build. Vercel is responsible for deployment, not for replacing repository quality checks.
- Secrets and environment-specific configuration belong in Vercel project settings and local environment files, never in source control.

The exact limits and available runtimes vary by plan and can change. Verify the current Vercel documentation when implementing the processing endpoint rather than encoding plan assumptions into domain logic.

Relevant deployment references:

- [Vercel Functions limits](https://vercel.com/docs/functions/limitations)
- [Configuring function duration](https://vercel.com/docs/functions/configuring-functions/duration)
- [Vercel Functions Node.js runtime](https://vercel.com/docs/functions/runtimes/node-js)
- [Handling the Function body-size limit](https://vercel.com/kb/guide/how-to-bypass-vercel-body-size-limit-serverless-functions)

## 12. Delivery roadmap

### Phase 1 — Interactive foundation

- Image upload
- Editor controls
- Live browser-side previews
- Responsive and accessible interface
- English and Spanish localized routes

### Phase 2 — Generation API

- Shared runtime validation
- `GET /api/v1/health`
- `POST /api/v1/generate`
- Server-side image generation
- Next.js export profile
- ZIP download
- Manifest and integration instructions
- API unit and integration tests
- Vercel preview and production deployment
- Measured upload, output-size, memory, and duration budgets

### Phase 3 — Validation and automation

- Favicon health score
- Existing-site favicon checker
- Safe remote URL inspection
- API documentation and examples
- CI-friendly programmatic usage
- Additional framework export profiles
- Favicon format and integration guides

### Phase 4 — Scale only if needed

- API keys and quotas
- Rate limiting
- Asynchronous generation jobs
- Object storage for expiring downloads
- Separate processing workers

## 13. Success criteria

FavForge succeeds when:

- A user can generate and integrate a correct Next.js favicon package without consulting outside documentation.
- The web interface and direct API calls produce the same deterministic output.
- Preview controls are responsive and representative of final generation.
- Invalid or unsafe input fails with clear, consistent errors.
- Core generation behavior is covered by automated tests.
- Normal generation requests complete reliably within the selected Vercel plan's limits.
- The architecture remains understandable to one developer and can evolve without a rewrite.
