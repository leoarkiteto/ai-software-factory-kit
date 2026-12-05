---
status: accepted
---
# Raise a task's effort one level when it runs again

ADR-0017 routes effort by role kind and workflow mode. A task that fails, or that a review sends back, ran again at the same level. Its second attempt had more information (the failure, the review findings), but no more effort than the first.

Running every task at a lower level and retrying only the failures at a higher one costs less than running every task at the higher level. The first attempt is cheap, and only the tasks that need more effort get it. The Factory already has the retry loop for this (`execution.maxTaskAttempts`, review rework), so the level of a task's second attempt is the only thing to change.

## Decision

- `resolveEffort(config, role, mode, { priorAttempts })` raises the mode's level one step when `priorAttempts > 0`: `low` → `medium` → `high` → `xhigh` → `max`.
- **Once.** Later attempts stay one step above the mode's level. With up to five attempts, a step per attempt would reach `max` on routine tasks.
- **Only tasks.** `factory-state route <role> <id> --task <T>` reads `priorAttempts` from the task's `attempts`. Researchers and reviewers have no tasks, so they keep the mode's level. Retries after a failure and rework after a review both count, because both start the task again (`pending` → `running`).
- `null` stays `null` (the agent's frontmatter applies); `max` stays `max`.
- `execution.raiseEffortOnRetry: false` turns it off. The default is `true`.
- `route` returns `baseEffort` (the mode's level) next to `effort`, and the manifest records the level passed in `assignment.effort`, so a raised attempt can be told apart.

## Consequences

- A retried task costs more than its first attempt. It is still cheaper than running every first attempt at the higher level, as long as most tasks pass the first time.
- This makes lower per-mode levels safer to choose: a task that the lower level cannot finish gets the higher one on its next attempt. Whether a lower default holds is measured with `scripts/effort-sweep.mjs`, not assumed.
- `CLAUDE_CODE_EFFORT_LEVEL` and an organization's effort cap still take precedence (ADR-0017).

## Considered Options

- Raise one level per attempt. Rejected: it reaches `max` on routine tasks when `maxTaskAttempts` is high.
- Raise reviewers on a second review round. Rejected for now: a second round reviews a smaller change, and a reviewer raised to find more issues can keep a workflow in rework.
