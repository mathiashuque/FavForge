---
name: write-favforge-feature-prompt
description: Plan and write durable, clean-context implementation prompts for FavForge features. Use when turning a product idea, roadmap item, bug-sized enhancement, API slice, or UI change into an executable Markdown brief under prompts/ for another Codex or Claude Code session.
---

# Write a FavForge feature prompt

Turn the requested outcome into one independently executable implementation brief. Plan the work, but do not implement the feature unless the user asks for both.

## Establish ground truth

1. Read `AGENTS.md`, the relevant `idea.md` sections, `README.md`, `package.json`, and the code touched by the likely slice.
2. Reconcile the documented roadmap with the current implementation. State the current behavior and the exact delta in the prompt.
3. Identify unresolved choices that materially change product behavior. Make a conservative, documented assumption when the repository supports one; ask the user only when no safe choice exists.
4. Select the smallest complete vertical slice that produces an observable user or API outcome. Split broad roadmap phases into separate prompts.

## Write the brief

Copy the structure from `assets/feature-prompt-template.md`, remove instructional comments, and save the result as `prompts/YYYY-MM-DD-short-task-name.md`.

Make the prompt usable by an agent with no conversation history:

- Name the repository files it must read first.
- Describe existing behavior using evidence from the repository.
- State decisions and assumptions explicitly.
- Separate in-scope behavior from deliberate exclusions.
- Define observable acceptance criteria, including errors and accessibility where relevant.
- Require only commands that exist in `package.json` or clearly label manual checks.
- Tell the executor to preserve unrelated work and report changed files, checks, and remaining risks.

Reference permanent rules in `AGENTS.md` and product decisions in `idea.md` instead of copying them wholesale. Include task-specific constraints even when they align with those documents.

## Keep the prompt executable

- Describe outcomes and boundaries more strongly than a speculative file-by-file implementation.
- Name files when the public route, established module, or required documentation location is known.
- Do not prescribe new dependencies, abstractions, storage, or infrastructure without a demonstrated requirement.
- Do not bundle cleanup or adjacent roadmap work merely because it is nearby.
- Do not request placeholder tests or commands that the project cannot run.
- Avoid open-ended phrases such as “make it robust” or “handle edge cases”; enumerate the required cases.

## Review before handoff

Check that a clean-context agent can answer all of these from the brief and repository:

1. What user-visible or API outcome must exist?
2. What is already implemented?
3. What is explicitly excluded?
4. Which product and architecture constraints control the solution?
5. How is completion verified?

Run `git diff --check` after writing or revising prompts and skill documentation.
