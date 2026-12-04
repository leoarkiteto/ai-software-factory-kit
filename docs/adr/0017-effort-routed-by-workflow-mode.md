---
status: accepted
---
# Route subagent effort by workflow mode

The Factory used to set no effort level. When a subagent has no `effort` field and the call passes none, Claude Code uses the session's level only if the subagent runs on the session's model. On any other model, the documentation does not say which level applies. Sonnet and Haiku workers under an Opus session therefore ran at a level the Factory neither chose nor recorded.

How much work a task needs depends mostly on the workflow mode. The classification already captures that, so effort is routed the same way as the model (ADR-0004):

- **Config.** `effort.<kind>.<mode>` gives a level per role kind (`worker`, `researcher`, `reviewer`) and mode. A role's own `effort` map overrides its kind's mode by mode. `effort: null` on a role omits the parameter. Levels are `low`, `medium`, `high`, `xhigh` and `max`. A model that lacks a level runs at the highest level it supports below it.
- **Per call.** `factory-state route <role> <id>` reads the workflow's mode and returns the level. The orchestrator passes it as the Agent tool's `effort` parameter, which overrides the agent's frontmatter. The plugin requires Claude Code ≥ 2.1.323, which accepts that parameter.
- **Fallback.** Every agent file sets `effort` (`medium` for workers and researchers, `high` for reviewers). It applies when `route` is called without a workflow, or when a role's effort is `null`.
- **Recorded.** `task --effort` stores the requested level in `assignment.effort`, next to `assignment.model`.

## Consequences

- `CLAUDE_CODE_EFFORT_LEVEL` and an organization's effort cap take precedence over every level set here. As with the model, the manifest records the *requested* level.
- The orchestrator runs in the main session (ADR-0003). Its effort is the session's. The Factory cannot change it after classification, because a skill's `effort` frontmatter is fixed before the mode is known.
- A workflow is created in mode `quick` and keeps that mode until classification. No subagent is dispatched before classification, so this does not affect routing.

Runtime check (2026-12-04, Claude Code 2.1.337, headless, Opus 5.5 orchestrator):
- On `/factory:resume` of the `task-retry-with-feedback` scenario (STANDARD), the orchestrator ran `route code-reviewer <id>` and launched `factory:code-reviewer` with `effort: high`. It made the two-line retry itself and recorded `--effort null`.
- In the `design-repo-image-note` scenario (QUICK), it ran `route design-worker <id>` and launched `factory:design-worker` with `effort: low`.
- Not yet observed: an implementation worker dispatched through `route`, and the level the subagent actually ran at, as opposed to the parameter passed.

## Considered Options

- Set effort only in agent frontmatter. Rejected: a QUICK fix and a FULL-SPEC feature would run at the same level.
- Let the orchestrator choose a level per task. Rejected: the choice would not be deterministic or testable. A repository that wants finer control can override per role.
