# Enforce the browser upload size limit

## Mission

Complete FavForge's initial browser-side upload validation by enforcing the documented 4 MB direct-upload limit everywhere a source image can be selected. Users must receive a clear localized error before an oversized file creates a preview or replaces valid artwork.

## Read first

- `AGENTS.md`
- `idea.md`, especially sections 3, 7, 10, and 11
- `README.md`
- `package.json`
- `src/lib/image/file-validation.ts`
- `src/components/upload/ImageDropzone.tsx`
- `src/components/editor/EditorShell.tsx`
- `src/lib/i18n/dictionaries.ts`

Treat those files and the current worktree as the source of truth. Preserve unrelated changes, including the recently added API health endpoint.

## Current state

The initial dropzone and the editor's replacement input accept PNG, JPEG, and SVG files and reject other browser-reported MIME types. Both paths use `src/lib/image/file-validation.ts`, but that module currently checks only MIME type. Files larger than FavForge's documented 4 MB direct-upload limit are accepted and turned into object URLs. The English and Spanish dictionaries have an invalid-type message but no oversized-file message, and the visible format hint does not mention the size limit.

## Required behavior

1. Define the 4 MB limit once in the image-validation module as `4 * 1024 * 1024` bytes and expose a single validation result that distinguishes at least:
   - accepted file;
   - unsupported MIME type;
   - file larger than the limit.
2. Apply the same validation behavior to both entry points:
   - the initial keyboard/file-picker and drag-and-drop upload;
   - the editor's Replace file input.
3. Continue accepting browser-reported MIME types `image/png`, `image/jpeg`, and `image/svg+xml`. Check type before size so an unsupported oversized file receives the unsupported-type message.
4. Accept a supported file whose size is exactly `4 * 1024 * 1024` bytes. Reject a supported file one byte larger.
5. Add clear English and Spanish oversized-file messages and update the localized format hint to mention the 4 MB maximum.
6. Keep validation failures accessible through the existing alert behavior. A valid selection after an error must clear that error.
7. When an attempted replacement is invalid, retain the current selected image, preview, and editor settings. Do not create an object URL for any rejected file.
8. Update `README.md` so the current upload feature explicitly documents client-side type and 4 MB size validation. Do not imply that equivalent API validation exists yet.

## Scope boundaries

In scope:

- Centralized browser file type and byte-size validation
- Consistent validation for initial upload and replacement
- English and Spanish validation copy
- Accessible error feedback and preservation of existing editor state
- Accurate README documentation

Out of scope:

- `POST /api/v1/generate` or any server-side upload handling
- File-signature inspection, image decoding, raster dimensions, pixel-count checks, or SVG sanitization
- Sharp, schema-validation packages, ZIP tooling, or any new dependency
- Changing the accepted file formats or the 4 MB product limit
- Adding a test framework solely for this slice
- Visual redesign of the dropzone or editor

## Implementation constraints

- Keep validation logic in `src/lib/image/file-validation.ts`; components should translate a typed validation outcome into localized copy rather than duplicate byte limits or validation rules.
- Do not put translated strings in the validation module. Add all user-facing copy to the typed dictionaries.
- Keep the browser check explicitly advisory: the future generation API must independently repeat all security-relevant validation.
- Preserve current keyboard interaction, drag behavior, focus treatment, input reset behavior, and object URL cleanup.
- Prefer a small discriminated result or error-code contract over multiple component-specific boolean checks. Avoid `any`, unsafe casts, and non-null assertions.
- Follow the permanent project rules in `AGENTS.md`; do not duplicate or weaken them.

## Acceptance criteria

- Initial selection and replacement accept supported files at or below 4 MB.
- Both entry points reject supported files above 4 MB with the correct localized size message.
- Unsupported types still produce the localized type message, including when also oversized.
- English and Spanish upload hints state the maximum size.
- Invalid initial uploads do not enter the editor.
- Invalid replacements leave the existing image and settings unchanged.
- Selecting a valid file after an error clears the message and proceeds normally.
- Rejected files never receive an object URL.
- No dependency is added, and the health endpoint plus `/en` and `/es` routes continue to build.

## Verification

Run:

```bash
npm run lint
npm run typecheck
npm run build
git diff --check
```

Manually verify in both `/en` and `/es`:

- A supported small image works through the file picker and drag-and-drop.
- A supported file of exactly `4 * 1024 * 1024` bytes is accepted.
- A supported file of `4 * 1024 * 1024 + 1` bytes shows the size error and is not previewed.
- An unsupported file shows the type error.
- After loading valid artwork and changing at least one editor setting, an invalid replacement preserves both the artwork and the changed setting.
- A subsequent valid replacement clears the prior error.

Use locally created fixture files or browser `File` objects for boundary checks; do not commit binary fixtures just for manual verification. Do not add or claim automated tests because the repository currently has no test tooling.

## Handoff

Summarize the implementation, list the checks and their exact results, and call out any remaining risk or unavailable verification. Do not claim checks that were not run.
