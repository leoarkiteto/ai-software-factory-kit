# Final Report: <title>

Workflow: `<id>` · Mode: <QUICK|STANDARD|FULL-SPEC> · Status: <COMPLETED|FAILED|ESCALATED>

## Request
> <original request, verbatim>

## Outcome
<2–4 sentences: what was delivered.>

## Changes
| File | Change | Task |
|---|---|---|

## Requirements and acceptance
| Ref | Status (met / partial / not_met / not_verifiable) | Evidence |
|---|---|---|
<QUICK: list the task's acceptance criteria instead. List every `Security (<area>)` criterion as its own row, with the reviewer's status and evidence. A criterion checked by an e2e test is `met` only if the final `e2e` result passed; cite the test and the e2e row below.>

## Validation (actually executed)
| Kind | Command | Result | Evidence |
|---|---|---|---|
<Unconfigured or skipped checks are listed as "skipped: not configured", never as passed. This includes `e2e` and `security` (scanners). Evidence: the paths recorded with `--artifact` (e2e reports, traces), or `—`.>

## Review
<Rounds, reviewers, outcomes. State explicitly whether the review was independent. If no review ran, say so and why.>

## Providers
- Discovery: <provider used / not applicable / unavailable, with fallback>
- Specification: <provider used / not applicable>

## Not verified / assumptions
- <when design notes exist> Visual check pending: compare the running app with `design/D<n>.md` (states: …). No agent ran the app.
- …

## Open issues and follow-ups
- `I<n>` (<severity>, <source>): <description> — one line per open issue from `fabwright-state show`. Then list out-of-scope problems that were noticed but not fixed.
- If any are listed, end with the follow-up request the user can paste, because a completed workflow cannot be reopened:
  `/fabwright:start Corrigir as issues I<n>, I<m> do workflow <id>: <one clause per issue>`
