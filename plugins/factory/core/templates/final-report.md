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
<QUICK: list the task's acceptance criteria instead.>

## Validation (actually executed)
| Kind | Command | Result |
|---|---|---|
<Unconfigured or skipped checks are listed as "skipped: not configured", never as passed.>

## Review
<Rounds, reviewers, outcomes. State explicitly whether the review was independent. If no review ran, say so and why.>

## Providers
- Discovery: <provider used / not applicable / unavailable, with fallback>
- Specification: <provider used / not applicable>

## Not verified / assumptions
- <when design notes exist> Visual check pending: compare the running app with `design/D<n>.md` (states: …). No agent ran the app.
- …

## Open issues and follow-ups
- `I<n>` (<severity>, <source>): <description> — one line per open issue from `factory-state show`. Then list out-of-scope problems that were noticed but not fixed.
- If any are listed, end with the follow-up request the user can paste, because a completed workflow cannot be reopened:
  `/factory:start Corrigir as issues I<n>, I<m> do workflow <id>: <one clause per issue>`
