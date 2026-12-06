---
status: accepted
---
# Security comes from required criteria and configured scanners, not a security agent

A proposal suggested a Security Reviewer agent that would run twice: before the code, to write security requirements, and after it, to verify them and run security tools. Most of that already existed:
- the spec's NFRs and the plan's risks;
- the code reviewer's security category and its `requirementsCoverage`, which records each requirement as met, partial, not met or not verifiable, with evidence;
- independent review, and re-review before a finding is resolved.

Two things were missing:
- **Nothing made security requirements mandatory.** A change to authentication could be planned with no security criterion at all.
- **Scanners had nowhere to run.** `validation.commands` accepted only `format`, `lint`, `typecheck`, `test` and `build`.

## Decision

- **Security areas.** The classification records `securityAreas`, the areas the change touches: injection, authentication, authorization, data, API input, web output, code (secrets, errors, files), dependencies, and AI. The rubric gives each area typical criteria.
- **Required criteria.** `factory-state tasks` refuses a plan unless each area has at least one task acceptance criterion `Security (<area>): …`. Each criterion names how it is verified. A `Security (…)` criterion for an area the classification does not record is refused, so the classification and the plan cannot drift apart.
- **Review and report.** The code reviewer reports each of those criteria in `requirementsCoverage`, and marks it met only with a test or code that proves it. The final report lists them one per row.
- **Scanners.** `validation.commands.security` is a new kind, in `final` by default. Failures block completion through the existing rule, unless the user accepts the risk. `init` proposes it only from an existing `security` script or Makefile target, and never picks a tool.

## Consequences

- No extra agent and no extra round: the cost is a few criteria per security-sensitive plan.
- Security requirements go through the same path as every other requirement: brief, worker, independent review, final report.
- The areas are chosen by the orchestrator. A missed area means no required criterion, and only the code reviewer's general security check remains.
- Whether the general code reviewer finds security defects well enough without a dedicated pass is measured by an eval, not assumed. A conditional `security` review kind is added only if it does not.

## Considered Options

- A Security Reviewer agent before and after the code. Rejected for now: it would split requirements across a second document, cost a subagent per workflow, and its tool step would let a model decide whether scanners run.
- Separate `security_requirements` and `security_review` objects in the state. Rejected: they duplicate NFRs, `requirementsCoverage` and issues.
- DAST. Out of scope: no agent runs the application.
