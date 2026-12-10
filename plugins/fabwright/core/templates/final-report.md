# Final Report: <title>

Workflow: `<id>` · Mode: <QUICK|STANDARD|FULL-SPEC> · Status: <COMPLETED|FAILED|ESCALATED>

## Request
> <original request, verbatim>

## Outcome
<2–4 sentences: what was delivered.>

## Changes
| File | Change | Task |
|---|---|---|

## As built (optional)
<STANDARD and FULL-SPEC with Status COMPLETED, when `plan.md` has a `## Diagrams` section. Otherwise delete this section. Compare the plan's diagrams with the final code. If they still match, write only "Matches the diagrams in `plan.md`." and delete the line after this note. If a component, interface, state or relationship they show changed during execution or rework, draw one fenced `mermaid` block of the final state: start from the plan's diagram, show only what differs, and name every node after a file in "Changes" or an interface in the plan. Use only `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `erDiagram` or `classDiagram`. No styling (`style`, `classDef`, themes). Then add one line on what diverged and why, and keep the next line as written.>
Illustrative only: the tables in this report are the record. If a diagram disagrees with them, the text wins and the diagram is fixed.

## Requirements and acceptance
| Ref | Status (met / partial / not_met / not_verifiable) | Evidence |
|---|---|---|
<QUICK: list the task's acceptance criteria instead. List every `Security (<area>)` criterion as its own row, with the reviewer's status and evidence. A criterion checked by an e2e test is `met` only if the final `e2e` result passed; cite the test and the e2e row below. A criterion checked by the verifier is `met` when the run observed it; cite its evidence and the section below. A criterion checked by a test never takes its status from the verifier.>

## Validation (actually executed)
| Kind | Command | Result | Evidence |
|---|---|---|---|
<Unconfigured or skipped checks are listed as "skipped: not configured", never as passed. This includes `e2e` and `security` (scanners). Evidence: the paths recorded with `--artifact` (e2e reports, traces), or `—`.>

## Observed in the running app (agent check, not a test)
<Only when a verifier run was recorded. Otherwise omit the section.>
Run `V<n>` · Status: <completed | partial | blocked> · Note: `evidence/V<n>.md`
| Ref | Outcome (observed / not_observed / not_verifiable) | What the verifier saw | Evidence |
|---|---|---|---|
- Console errors and failed requests the verifier saw: <list, or "none">. These are leads, not checked findings.
- <blocked: the reason, and the user's decision to go on without verification>

## Review
<Rounds, reviewers, outcomes. State explicitly whether the review was independent. If no review ran, say so and why.>

## Providers
- Discovery: <provider used / not applicable / unavailable, with fallback>
- Specification: <provider used / not applicable>

## Not verified / assumptions
- <when design notes exist and no verifier run observed them> Visual check pending: compare the running app with `design/D<n>.md` (states: …). No agent ran the app.
- <when a verifier run observed the design states> Visual check by verifier (model judgment): `evidence/V<n>/…`. A human glance is still recommended for pixel-level fidelity.
- …

## Open issues and follow-ups
- `I<n>` (<severity>, <source>): <description> — one line per open issue from `fabwright-state show`. Then list out-of-scope problems that were noticed but not fixed.
- If any are listed, end with the follow-up request the user can paste, because a completed workflow cannot be reopened:
  `/fabwright:start Corrigir as issues I<n>, I<m> do workflow <id>: <one clause per issue>`
