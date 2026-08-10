# FavForge prompts

Store reusable implementation prompts and feature briefs here when a task benefits from a durable specification shared by Codex and Claude Code.

Use one Markdown file per task:

```text
YYYY-MM-DD-short-task-name.md
```

Each prompt should state:

- The user outcome
- In-scope and out-of-scope behavior
- Relevant product or API constraints
- Acceptance criteria
- Required verification

Do not copy permanent project rules into prompts. Put durable engineering guidance in `AGENTS.md` and product decisions in `idea.md`.

Use the repository skill `write-favforge-feature-prompt` when planning a new brief for a clean-context implementation agent.
