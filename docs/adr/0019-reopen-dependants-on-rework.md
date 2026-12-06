---
status: accepted
---
# Reopening a completed task reopens its completed dependants

A review that needs changes sends back only the tasks its required findings name. A task that depends on one of them, often the integration task that tested it, stayed `completed`. Its work had been built on, or tested against, output that the rework was about to change. The next review round and the validation commands could still catch a mismatch, but tests written against the old behaviour often keep passing, and they do not cover the new behaviour.

## Decision

- When `factory-state task <id> <T> --status pending` reopens a `completed` task, `updateTask` also sets every `completed` transitive dependant (`dependantsOf`) to `pending`, with `reopenedBy: <T>`. The CLI prints `reopened dependants: …`.
- This applies to every completed → pending: review rework and the orchestrator's small fix to a completed task.
- Reopening is refused while a dependant is `running`. The orchestrator records that result first.
- A reopened dependant runs again as a new attempt of its own task, after the reopened task completes. Its brief says, in "Previous attempt feedback", what changed in `reopenedBy` and asks the worker to check its work against it, changing only what the change requires.
- `reopenedBy` is cleared when the dependant completes.
- Dependants that are `pending`, `failed` or `blocked` are left as they are: they have not produced output on top of the old version.

## Consequences

- A rework round costs more: each completed dependant runs again. A worker with nothing to change re-runs its checks and reports no files changed. The effort raise of ADR-0018 applies to it, because it has run before.
- The decision is deterministic and lives in the CLI, like failure propagation. It does not rely on the orchestrator noticing the dependency.
- Covered by the `rework-reopens-dependants` eval case.

## Considered Options

- Reopen only integration tasks (`qa-worker`). Rejected: a frontend task that depends on a reworked API task has the same problem.
- Flag dependants for the orchestrator to decide. Rejected: it moves a structural rule back into the prompt, where it is easy to skip.
- A code-level impact graph to reopen only the affected tasks. Rejected: it needs language-specific analysis, against ADR-0002. The task DAG is the dependency information the Factory already has.
