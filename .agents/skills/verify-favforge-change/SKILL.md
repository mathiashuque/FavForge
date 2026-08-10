---
name: verify-favforge-change
description: Validate FavForge changes before handoff, commit, or pull request and diagnose local or CI quality failures. Use for reviewing diffs, choosing and running lint, TypeScript, build, and future test checks, plus manual accessibility, lifecycle, API-contract, image-safety, and Vercel-readiness review.
---

# Verify a FavForge change

Produce evidence that the change works without claiming checks the repository cannot run.

## Inspect first

1. Read `AGENTS.md` and inspect `git status`, the relevant diff, and `package.json` scripts.
2. Separate task changes from unrelated user work. Do not revert or rewrite unrelated changes.
3. Identify the risk surfaces: documentation, types, UI, browser lifecycle, API contract, native processing, dependencies, or deployment.

## Run scoped checks

- For documentation-only changes, run `git diff --check`.
- For TypeScript or UI changes, run `npm run lint` and `npm run typecheck`.
- For routes, dependencies, framework configuration, or production behavior, also run `npm run build`.
- Run relevant automated tests only when their scripts and tooling exist.
- If a CI command fails, reproduce the exact command locally before changing code.

Do not add placeholder tests merely to make a nonexistent test job pass.

## Review behavior manually

For UI changes, check:

- Keyboard-only operation and visible focus
- Labels, names, error announcements, and disabled states
- Narrow mobile and desktop layout
- Object URL and effect cleanup
- The narrowest reasonable `"use client"` boundary

For API or processing changes, check:

- Runtime validation and the 4 MB direct-upload limit
- Stable error shape, status codes, and content types
- Node.js rather than Edge runtime for native image work
- Bounded memory, dimensions, duration, and output size
- No untrusted SVG injection, internal error leakage, or persistent local-state assumptions

## Report

Summarize checks with their exact pass/fail result. Distinguish automated evidence from manual review, and name any remaining risk or unavailable test surface plainly.
