# STANDARD Workflow

For moderate features and multi-file or multi-component changes. Lightweight planning, delegation where it helps, and independent review.

Stages: `classifying → planning → executing ⇄ reviewing → integrating → completed`

## 1. Enter planning

`factory-state transition <id> planning --reason "classified standard: <short rationale>"`

## 2. Brief clarification

- List only the questions that change behaviour or scope and that the repository cannot answer. Ask them in **one** numbered round, each with your recommended answer (`block --kind user_input` while waiting). Ask nothing if there are no such questions.
- Restate the agreed scope in 2–4 bullets: in scope, and explicitly out of scope.

## 3. Technical plan

If the approach depends on an external framework or library whose current documentation matters (for example a version-specific caching or routing API), research it first: `factory-state guide workflows/research`. If the request cites a Figma link or an image of the UI, read it first: `factory-state guide workflows/design`.

Write `.factory/workflows/<id>/plan.md` from `factory-state guide templates/plan`. In STANDARD the spec lives inside the plan, in its reduced form (Summary, Scope, FR, AC, Validation). Then record it with `factory-state artifact <id> plan .factory/workflows/<id>/plan.md`.

Decompose the work into tasks (`factory-state guide workflows/decomposition`) and write them to `.factory/workflows/<id>/inbox/tasks.json` and record them with `factory-state tasks <id> --file .factory/workflows/<id>/inbox/tasks.json`.

## 4. Approval

Show the user the plan summary, the task table and the plan's `## Diagrams` section, if it has one, then `block --kind user_approval`. When they approve: `factory-state transition <id> executing --reason "plan approved by user"`. If they request changes, revise and ask again.

## 5. Execute

Follow `factory-state guide workflows/execution`.

## 6. Review

When `factory-state next <id>` says `review`: `factory-state transition <id> reviewing --reason "all tasks completed"`. Then follow `factory-state guide workflows/review`. Code review is always required in STANDARD. Architecture review is required when the classification flagged risk.

## 7. Integrate and finish

Same as QUICK step 6. In addition, check every acceptance criterion in the plan against the final state of the code, and record any criterion that is not met as an issue (`factory-state issue`). Unmet criteria block completion unless the user explicitly accepts them. If the plan has diagrams, fill the final report's "As built" section by comparing them with the final code.
