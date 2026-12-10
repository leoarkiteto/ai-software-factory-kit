# Contract: Task Classification

Schema: `classification.schema.json`. Config: `classification.*` in `config.schema.json`.

## Rubric

The rubric is defined once, in the runtime file the skills load: [`plugins/fabwright/core/rubric.md`](../../plugins/fabwright/core/rubric.md). It has ten dimensions, each scored 0–2 from repository evidence. The repository is inspected before scoring.

## Mode selection (defaults)

1. `total = Σ scores` (0–20).
2. `suggestedMode`:
   - `full_spec` if `total ≥ thresholds.fullSpec` (12), or if any dimension in `escalateToFullSpecWhenMax` scored 2 (default: `architecturalImpact`).
   - `standard` if `total ≥ thresholds.standard` (5).
   - `quick` otherwise.
3. **Uncertainty is not an automatic escalator.** When `uncertainty = 2`, the classifier sets `discoveryJustified`. It is `true` only when the open questions are about *behaviour or domain* and the repository cannot answer them. If a code lookup can resolve the uncertainty, the classifier does the lookup and re-scores instead of escalating.
4. A `standard` task with `discoveryJustified = true` stays `standard` unless it also meets the FULL-SPEC conditions. Its open questions are asked during planning.
5. `securityAreas` lists the rubric's security areas the change touches (`injection`, `authentication`, `authorization`, `data`, `api`, `web`, `code`, `dependencies`, `ai`), or is omitted. It does not change the mode: `risk` already scores security. It changes the plan: `fabwright-state tasks` refuses a DAG unless each area has at least one task acceptance criterion `Security (<area>): …`, and refuses `Security (…)` criteria for areas not recorded. Reviewers report each of those criteria in `requirementsCoverage`, and the final report lists them (ADR-0020).
6. `confidence` is `low` when evidence is thin (for example, the affected code could not be located). `confirmWithUser` (default `when_low_confidence`) decides whether to ask the user before proceeding.

The user can always force a mode, for example with `/fabwright:start --mode quick …`. This is recorded as `override.by = "user"`, with `from` set to the suggested mode.

## Output

- `manifest.classification` holds the structured result.
- `classification.md` holds two or three sentences of rationale plus the evidence list, for humans.

## Testing note

Scoring thresholds and mode selection are deterministic and unit-tested (`lib/classify.mjs`, Phase 3). The *scores themselves* come from model judgment and can only be checked by behavioural evals (`claude plugin eval`, Phase 8), which are reported separately from unit tests.
