# Add Playwright coverage for the generation workflow

## Mission

Add a maintainable Playwright end-to-end harness that proves FavForge's primary browser journey works in Chromium, Firefox, and WebKit: open a localized route, upload artwork accessibly, customize it, call the real generation API, receive the automatic ZIP download, and use the download-again result. Run this suite in CI with useful failure artifacts.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 5, 7, 11, 12, and 13
- `README.md`
- `package.json`
- `.gitignore`
- `.github/workflows/ci.yml`
- `src/components/editor/EditorShell.tsx`
- `src/components/upload/ImageDropzone.tsx`
- `src/lib/api/generate-client.ts`
- `src/lib/i18n/dictionaries.ts`
- `src/app/api/v1/generate/route.ts`

Verify current Playwright behavior against its official documentation before implementing:

- [Installation](https://playwright.dev/docs/intro)
- [Configuration](https://playwright.dev/docs/test-configuration)
- [Web server](https://playwright.dev/docs/test-webserver)
- [Projects](https://playwright.dev/docs/test-projects)
- [File inputs](https://playwright.dev/docs/api/class-locator#locator-set-input-files)
- [Downloads](https://playwright.dev/docs/api/class-download)
- [Continuous integration](https://playwright.dev/docs/ci)
- [Best practices](https://playwright.dev/docs/best-practices)

Treat those sources and the current worktree as ground truth. Preserve unrelated and uncommitted feature work.

## Current state

FavForge's English and Spanish editor routes now complete the real upload → customize → `POST /api/v1/generate` → ZIP download flow. Vitest covers domain modules, route handlers, and the browser API helper, but there is no browser automation dependency, Playwright configuration, E2E script, E2E directory, or CI browser job. User-visible lifecycle, download events, keyboard upload, responsive layout, and localized retry behavior remain manually verified only.

## Harness requirements

1. Add `@playwright/test` as a development dependency and add scripts:
   - `test:e2e`: build the production application and run the Playwright suite;
   - `test:e2e:ui`: open Playwright UI mode for local iteration without redefining test behavior.
2. Add `playwright.config.ts` with:
   - `e2e` as the test directory;
   - a base URL on a dedicated non-default local port such as `http://127.0.0.1:3100`;
   - a managed `npm run start -- --hostname 127.0.0.1 --port 3100` web server, reusing an existing server only outside CI;
   - Chromium, Firefox, and WebKit desktop projects using Playwright's maintained device descriptors;
   - `forbidOnly` in CI;
   - retries only in CI and one worker in CI for native image-processing stability;
   - HTML reporting plus concise terminal output;
   - traces on the first retry, screenshots only on failure, and video retained only on failure;
   - explicit, reasonable test and web-server timeouts rather than arbitrary sleeps.
3. Keep the build step in `test:e2e` so both local and CI calls exercise a production build before Playwright starts `next start`. Avoid shell syntax or environment assumptions that make the npm script platform-specific beyond the project's existing Node/npm expectations.
4. Ignore Playwright-generated `playwright-report/`, `test-results/`, and blob/download artifacts in `.gitignore`; do not ignore the authored `e2e` tests.

Do not run `npm init playwright@latest` blindly over the repository. Add only the required dependency, config, tests, scripts, and documentation, without sample tests or a second workflow file.

## Test data and selectors

- Keep small deterministic test inputs in `e2e/fixtures` or construct them as in-memory `Buffer` payloads passed to Playwright's file chooser/input APIs.
- Prefer a safe, self-contained SVG string with explicit dimensions for most flows so no opaque binary fixture is required.
- Use a generated in-memory file larger than `4 * 1024 * 1024` bytes for the browser size-limit case; do not commit a large fixture.
- Use role, label, text, and visible-state locators that reflect the accessible interface. Add a stable test ID only when no meaningful semantic locator exists, and document why.
- Do not import production Sharp, archive builders, test-only server helpers, or application internals merely to manufacture expected UI state.
- Keep locale-specific expected copy centralized in a small test helper when both English and Spanish cases need it; do not duplicate entire application dictionaries in tests.

## Required browser scenarios

### 1. Localized route smoke coverage

For `/en` and `/es`, verify:

- the document language is correct;
- the localized hero and upload control are visible;
- switching language reaches the corresponding locale-prefixed route;
- `/api` routes are not involved in locale navigation.

Keep this focused on routing and key visible copy rather than snapshotting the whole page.

### 2. Keyboard upload and client validation

Verify that:

- the dropzone receives keyboard focus;
- Enter opens a file chooser, and a valid safe SVG selected through that chooser enters the editor;
- an unsupported in-memory file produces the localized type alert and does not enter the editor;
- a supported in-memory file one byte above the 4 MB limit produces the localized size alert and does not enter the editor;
- a subsequent valid upload clears the alert.

Use Playwright's file chooser or file-input APIs; do not depend on native operating-system dialogs.

### 3. Real generation and downloads

Using the English route and the real `/api/v1/generate` handler:

1. Upload a safe SVG.
2. Change scale, padding, background color, and transparency through their actual controls and assert the new form values.
3. Start waiting for the Playwright `download` event before activating Generate.
4. During a controlled pending window, assert:
   - the localized generating label and busy state;
   - Remove, Replace, range, color/transparency, and duplicate Generate interaction cannot change state;
   - focus remains on the Generate button.
5. Let the request continue to the real route and await the automatic download.
6. Assert the suggested filename is `favforge-nextjs.zip`, the download completes without failure, and its bytes are non-empty with a ZIP signature. Save it only to `testInfo.outputPath(...)`, never the repository.
7. Assert the package-ready panel, download-again link, all eight archive paths, and README guidance are visible.
8. Start waiting for a second download event before activating Download again, then confirm the same suggested filename and a successful non-empty download.
9. Change a setting and assert the old result panel/download-again link disappears.

To make the pending state deterministic, intercept the generation request only long enough to hold it behind a test-controlled promise, inspect UI state, and then continue it unmodified to the real server. Do not mock the successful ZIP response and do not use fixed delays.

### 4. Localized API failure and retry

On the Spanish route:

1. Upload valid artwork and change at least one setting.
2. Intercept exactly the first generation request and fulfill it with a valid FavForge JSON error body using a representative `500 INTERNAL_ERROR` response.
3. Assert the Spanish alert, restored controls, preserved filename, preserved setting, and absence of a success result.
4. Remove the interception, wait for a real download event, retry from the same editor state, and confirm generation succeeds without re-uploading.

Do not expose a production failure switch or alter the API to support this test.

### 5. Responsive and reduced-motion smoke coverage

At a narrow mobile viewport representative of a modern phone:

- verify the upload and editor flows remain usable without horizontal document overflow;
- confirm the Generate action and result panel are reachable and visible;
- run with `prefers-reduced-motion: reduce` and confirm upload/generation still completes.

Do not introduce screenshot baselines in this first E2E slice; failure screenshots are sufficient.

## CI integration

Add an `e2e` job to the existing `.github/workflows/ci.yml` rather than creating another workflow.

The job must:

- run on the repository's existing Ubuntu and Node 24 setup;
- depend on lint, typecheck, and unit tests;
- install npm dependencies with the existing lockfile;
- install only Chromium, Firefox, and WebKit plus their required Linux dependencies using the Playwright CLI;
- run `npm run test:e2e` with `CI=true` and telemetry disabled;
- have a deliberate job timeout;
- upload `playwright-report/` and `test-results/` when the job is not cancelled, using the current supported `actions/upload-artifact` major verified from official documentation;
- retain artifacts for seven days and avoid failing solely because an optional artifact directory is absent.

Do not cache Playwright browser binaries; current Playwright guidance notes that browser restore time is generally comparable to downloading them, while system dependencies are not cacheable.

## Scope boundaries

In scope:

- Playwright dependency, configuration, npm scripts, and ignored output directories
- Cross-browser tests for the implemented primary workflow
- Deterministic failure/pending interception around otherwise real application behavior
- Existing CI workflow integration and failure artifacts
- README instructions for installing browsers and running E2E tests locally
- Updating `AGENTS.md` verification guidance if it currently omits the now-available E2E command

Out of scope:

- Changing generation API behavior or archive contents to make tests easier
- Replacing Vitest or duplicating its detailed domain/API assertions in Playwright
- Visual-regression snapshots or broad browser screenshots
- Automated accessibility scanners or new dependencies beyond Playwright
- Mobile-device projects beyond the required narrow-viewport smoke scenario
- Testing Vercel preview deployments, production URLs, or external services
- Sharding, browser caching, Docker, or a separate E2E workflow
- Website checker features or additional export profiles

## Implementation constraints

- Keep tests isolated and independently runnable; do not depend on execution order or files left by prior tests.
- Use web-first assertions and event-based synchronization. Do not use `waitForTimeout`, shell sleeps, polling loops, or arbitrary retry logic.
- Await download events before the triggering action. Let Playwright manage and clean browser-context download storage.
- Route interceptions must be removed in the test that adds them and must not leak across cases.
- Do not assert fragile Tailwind class strings, incidental DOM nesting, exact animation timing, or internal React state.
- Keep the production bundle free of test-only branches, fixtures, and dependencies.
- Preserve existing CI action versions unless a changed action is required and verified.
- Update `README.md`, `AGENTS.md`, and `package-lock.json` consistently with the new commands and verification surface.
- Follow the permanent project rules in `AGENTS.md`; do not duplicate or weaken them.

## Acceptance criteria

- `npm run test:e2e` creates a production build, starts FavForge automatically, and runs without a separately managed server.
- Chromium, Firefox, and WebKit all cover the real happy-path API and ZIP download.
- Tests cover both locales, keyboard upload, invalid type, oversized input, editor customization, pending control locking, automatic download, download again, result invalidation, localized failure, retry, narrow layout, and reduced motion.
- Test downloads and reports never appear as untracked repository artifacts.
- Tests use semantic locators and deterministic event synchronization with no fixed sleeps.
- CI installs the three required browser engines, runs the suite, and retains useful failure artifacts for seven days.
- Existing Vitest, lint, typecheck, production build, API, and frontend behavior remain intact.
- README and AGENTS document the new local and pre-handoff commands accurately.

## Verification

Install the browsers locally if they are not present, then run:

```bash
npx playwright install chromium firefox webkit
npm test
npm run test:e2e
npm run lint
npm run typecheck
npm run build
git diff --check
```

Also inspect the Playwright HTML report from one local run and deliberately cause one temporary local assertion failure to confirm the configured trace, screenshot, video, and report paths are produced as expected. Revert the temporary failure and remove generated artifacts before handoff.

Review the CI YAML for valid indentation, dependency names, artifact paths, and the exact commands used locally. Do not claim CI execution unless a remote workflow actually ran.

## Handoff

Summarize the scenarios, browser projects, server strategy, scripts, CI job, and artifact behavior. List exact pass/fail results by browser and command, distinguish local evidence from remote CI evidence, and call out any remaining platform-specific download or native Sharp risk. Do not claim checks that were not run.
