# Add framework-specific export selection and setup guidance

## Mission

Let a FavForge user choose the web technology they are integrating with, generate a package that genuinely matches that choice, and receive clear setup instructions immediately after generation. The result experience should feel like a practical handoff: download the ZIP, see exactly where its files go, and copy the precise `<head>` markup or framework metadata needed to activate them.

This must never be a misleading selector. Instructions and archive contents must describe the same selected export profile.

## Read first

- `AGENTS.md`
- `idea.md`, especially integration, generated output, export-profile, and roadmap sections
- `README.md`
- `package.json`
- `src/types/favicon.ts`
- `src/components/editor/EditorShell.tsx`
- `src/lib/api/generate-client.ts` and its tests
- `src/app/api/v1/generate/route.ts` and its tests
- `src/lib/export-profiles/nextjs.ts` and its tests
- `src/lib/archive/zip.ts`
- `src/lib/i18n/dictionaries.ts`
- current generation, platform-icon, locale, and responsive Playwright specs in `e2e/`

Treat those files and the current worktree as the source of truth. Preserve unrelated work, including the single-column contextual-editor and preview-geometry changes.

## Current state

FavForge currently sends a fixed `profile: "nextjs"` to the internal generation handler. The only available export is a Next.js App Router ZIP with `app/` icon files, `public/` manifest assets, and a generated `README.md` with Next.js metadata guidance. The route correctly rejects every other profile.

After a successful download, the UI only presents a package-ready state, file list, and link to download again. It does not ask which technology the user uses or display copy-ready installation instructions in the browser.

## Product decisions

- A technology choice is made **before** generation in the final Integration/Generate section. Changing it invalidates a previously generated ZIP, because the package and instructions can differ.
- The initial supported choices are:
  1. **Static HTML** — a generic web-root package and `<head>` tags.
  2. **Next.js App Router** — the existing App Router package and metadata setup.
  3. **React web app** — a static-assets profile for a React app that has a `public/` directory; instructions must say to use that project’s public/static asset directory and its document/head mechanism rather than pretending React alone dictates one.
  4. **Ruby on Rails** — a public-assets package and ERB layout `<head>` instructions.
  5. **Node web server** — a public-assets package with a clear assumption that the server serves a public directory and renders HTML.
  6. **ASP.NET Core** — a `wwwroot/`-oriented package and Razor layout `<head>` instructions.
- **Gulp** and **Grunt** are build tools, not application/runtime targets; do not make separate export profiles for them. The Static HTML guide may explain that users should copy the assets into the build pipeline’s public output/source directory.
- A **Node CLI** has no browser document or favicon surface. Do not offer it as an integration target and do not fabricate instructions for it.
- The selector must not advertise future/unsupported targets as selectable. A small localized “more integrations later” note is allowed but must not look like a working option.
- Keep the existing Next.js profile behavior as a supported profile. The new static-oriented profiles share an intentionally conventional file family but retain their own tested placement/integration instructions.

## Required behavior

### 1. Create typed export-profile selection

Introduce a small typed export-profile domain (identifiers, display/support metadata, and generation dispatch) outside React components and route handlers. Extend the current request setting/form field so the selected profile is submitted and server-validated. Replace the hard-coded browser client profile and route’s Next.js-only dispatch with a finite allowlist.

The selector belongs in the final Integration/Generate section, after all icon settings and before the Generate button. It must:

- use a semantic, localized label and keyboard-operable native control or equivalent accessible radio group;
- default to Next.js App Router so existing behavior remains unchanged;
- clearly identify each supported target and briefly state its expected asset location;
- disable with the rest of the editor while generation is pending;
- invalidate a successful result when changed;
- not expose internal route names or describe generation as a public API.

### 2. Implement honest package profiles

Keep `nextjs` as the existing profile and preserve all of its role-specific output behavior (regular/dark assets, optional SVG preservation, Apple/manifest assets, configured path/version behavior, embedded-metadata option, and relevant README content).

Add one conventional static-web asset profile used by the Static HTML, React web app, Rails, Node web-server, and ASP.NET Core integrations, with a profile-specific archive layout where needed. The generated output must include, at minimum:

- `favicon.ico` at the target’s web root;
- `favicon.svg` only when the regular selected source is valid SVG;
- `favicon-96x96.png` as a browser icon;
- `apple-touch-icon.png`;
- `site.webmanifest`;
- normal and maskable manifest PNG assets under a stable `web-app-manifest/` directory;
- dedicated dark browser assets only when a dedicated dark source was chosen, with correct `prefers-color-scheme` markup in the guide;
- an archive `README.md` whose title, locations, and instructions match the selected target exactly.

Use the same safe source/role rendering rules and output settings as the current profile. Resolve favicon path and version settings consistently in the manifest and setup snippets. Do not copy a Next.js `app/` layout into non-Next packages, and do not use generic HTML paths in the Next.js package.

It is acceptable to reuse rendering primitives and a shared conventional asset manifest to avoid duplicate image processing, but do not create speculative abstractions. Each profile must be covered by tests proving its actual archive paths and manifest references.

### 3. Show a practical post-generation setup guide

After successful generation, retain automatic download and Download again, then show a localized “Set up your favicon” guide for the generated profile. It must be visually separate from the raw package file list and contain:

1. A short first step: download/extract the package into the identified target directory (for example, project root/public directory/`wwwroot`) with a precise profile-specific path.
2. A copyable code block containing the relevant markup or metadata. For static-oriented profiles, include the standard icon, SVG, shortcut, Apple Touch, and manifest `<link>` tags with the exact paths generated by that profile. Include dark icon markup only when a dark asset was generated.
3. For Next.js, show App Router-specific file placement and `metadata` snippets instead of generic `<head>` tags; retain the special explicit dark-icon metadata guidance when a dark variant exists.
4. Framework-specific notes only where justified: e.g. Rails’ application layout, ASP.NET Core’s shared Razor layout, Node’s server-rendered document, and React’s project-specific document/head convention. Be explicit about the assumption when the framework does not dictate a single file.
5. A keyboard-accessible “Copy code” action that copies the code block via the Clipboard API with a safe fallback/error message. Its label and copied/success/failure feedback must be localized and announced appropriately. Copy only the code, not surrounding explanatory prose.

The guide must be generated from structured profile data or the same profile inputs used for the archive. Do not maintain two manually drifting versions of file paths or HTML snippets. The in-app guide should be usable even if the user never opens the archive README; the README remains a matching offline copy.

### 4. Keep output configuration coherent

The existing favicon path, version, and metadata-injection settings must work for every appropriate profile. Explain within the guide only what applies to the selected profile:

- The generated markup/metadata URLs and manifest `src` values must honor the configured base path and version.
- A non-default base path must be explained as a URL hosting path, not confused with the directory where the ZIP is extracted.
- The metadata-injection choice does not change integration instructions beyond an accurate informational note.

Maintain source-image safety, Node runtime processing, upload limits, deterministic output, and predictable internal error handling.

### 5. Localize and document only implemented capability

- Add labels, option descriptions, guide headings, steps, code-copy feedback, profile assumptions, and errors to the typed English/Spanish dictionaries. Do not hard-code interface copy.
- Update Playwright copy fixtures/types with dictionary changes.
- Update `README.md` and relevant `idea.md` sections to list the supported export profiles accurately, explain that Gulp/Grunt use the static-web profile, and explicitly state that Node CLI is not a favicon integration target.
- Do not retain claims that FavForge is “Next.js profile only” after this work is implemented.

## Scope boundaries

In scope:

- The six supported integration choices and their real archive/setup guidance
- Static/web-root profile generation alongside the existing Next.js profile
- Pre-generation profile selector and post-generation, copyable setup guide
- Typed server/client validation, archive/manifest/README tests, and end-to-end coverage

Out of scope:

- Additional integrations beyond the defined supported choices, including separate Gulp/Grunt profiles and Node CLI
- New icon editing roles, previews, source formats, user accounts, hosted deployment, website checker, or public API
- Detecting a user’s repository/framework automatically, uploading files to a project, GitHub Copilot/Claude Code integrations, or creating code changes in another project
- Reliance on external documentation at runtime, a markdown-rendering dependency, or a syntax-highlighting dependency

## Implementation constraints

- Follow `AGENTS.md`, including App Router, strict TypeScript, server validation, internal route policy, Node.js runtime, Vercel limits, typed dictionaries, accessibility, and verification requirements.
- Keep the internal generation handler thin; profile definitions, path building, rendering decisions, manifest content, README, and setup-guide construction belong in `src/lib` without React dependencies.
- Treat every selected profile identifier received by the route as untrusted. Reject missing/unknown profiles with the established JSON error shape and an appropriate client-localized message.
- Keep the setup guide and archive README source-derived and synchronized. Tests must catch mismatched profile paths, missing optional dark/SVG instructions, and wrong base-path/version URLs.
- Clipboard use is browser-only and must degrade safely when unavailable; do not require permissions before user activation or claim a copy succeeded when it did not.
- Preserve unrelated current worktree changes and avoid broad formatting churn.

## Acceptance criteria

- Before generating, users on `/generator` and `/es/generator` can choose Static HTML, Next.js App Router, React web app, Ruby on Rails, Node web server, or ASP.NET Core. Next.js is the default; Gulp/Grunt and Node CLI are not selectable as false framework targets.
- The route accepts only the supported profile identifiers, and a profile choice changes the generated archive as documented.
- A default Next.js export retains its current file conventions and matching App Router instructions.
- Every static-oriented profile has a tested archive layout and a guide/README that accurately names its asset directory and copy-ready markup, including only applicable SVG/dark lines.
- A non-default favicon path/version is represented consistently in both manifest URLs and setup guidance for each profile.
- After automatic download, the selected target’s guide is visible, localized, keyboard accessible, and offers reliable Copy code feedback. Download again still works.
- Changing the integration target after a success clears the stale success/guide state and requires a new generation.
- Existing upload, platform-role, preview, validation, generation failure/retry, locale, reduced-motion, and responsive behavior remains working.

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

- In both locales, inspect every selector option and its concise expectation before generation.
- Generate a Next.js package and a Static HTML package with a regular SVG and dedicated dark icon; inspect each ZIP/README and its in-app guide for matching files, paths, and optional lines.
- Generate representative Rails and ASP.NET Core packages and confirm placement directions/readable snippets differ correctly from static root and Next.js.
- Change target after a successful generation and confirm the stale guide disappears before regeneration.
- Keyboard-operate the selector, Copy code control, Download again control, and every guide link/action at narrow mobile and desktop widths. Test Clipboard-unavailable feedback through the existing browser test strategy or a targeted mock.

If Playwright browsers are unavailable, report that explicitly after running all other checks; do not claim the end-to-end suite passed.

## Handoff

Summarize supported profiles, their actual package differences, and the setup-guide behavior; list changed files and verification results; call out any framework assumption (especially generic React/Node public-directory conventions). Do not claim checks that were not run.
