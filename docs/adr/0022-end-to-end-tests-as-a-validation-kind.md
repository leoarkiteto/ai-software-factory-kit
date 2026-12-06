---
status: accepted
---
# End-to-end tests run as a configured validation kind, not as an agent driving a browser

A workflow proves its result with the validation commands it ran (`format`, `lint`, `typecheck`, `test`, `build`, `security`), the evidence each worker gives per acceptance criterion, and an independent review. None of these runs the application. Criteria about what a user sees and does ("after saving, the list shows the new item") end up `not_verifiable`, or `met` on the strength of unit tests that never touch the UI. The phase validations confirmed results in a real browser, but a person did that outside the workflow (`docs/final-report.md`).

There are two ways to bring a browser into the workflow:
- **The project's end-to-end suite** (Playwright, Cypress, Detox, Maestro…), run as a command. The suite is deterministic and repeatable, and its exit code is a fact.
- **An agent driving a browser** through the Playwright MCP server, taking screenshots and judging them. This is flexible, but the result is a model's judgment, not a check. It also needs a running app and adds cost.

This ADR adopts the first. The second is left for a later decision (see Considered Options).

## Decision

- **A new kind, `validation.commands.e2e`.** It holds the repository's end-to-end command, for example `npm run test:e2e`. It is a separate kind rather than part of `test`:
  - it is slower, and is often run less often;
  - it needs browsers or a simulator, which some machines lack;
  - the final report must show on its own row whether user-level behaviour was checked, so that a missing suite reads "e2e: not configured" and not "test: passed".
- **In `final`, not in `preReview`, by default.** A slow suite before every review round would cost each round several minutes. Repositories with a fast suite can add it to `preReview`. As with `security`, an unconfigured `e2e` is recorded as skipped and does not block anything.
- **The command owns the application's lifecycle.** Fabwright never starts or stops servers, databases or simulators. The command must start what it needs, run the suite headless, stop everything, and exit non-zero on any failure. Playwright's `webServer` option and Cypress's `start-server-and-test` do this. A command that leaves a server running, or needs one already running, is a configuration error, and the guide says so.
- **Tool-agnostic.** The kind is named `e2e`, not `playwright`. The same contract fits Cypress on the web and Maestro or Detox for React Native/Expo, when the machine can run them.
- **`init` proposes it only from an existing entry point:** a `package.json` script (`e2e`, `test:e2e`, `e2e:test`) or a Makefile target (`e2e`, `test-e2e`). It never installs a tool, writes a suite, or picks a framework.
- **Evidence files are recorded with the result.** `fabwright-state validation` accepts `--artifact <path>`, which can be repeated. Each path is a repository-relative file or folder that the command produced, such as `playwright-report/` or `test-results/`. The CLI checks that each path exists and is not under `security.protectedPaths`, then stores the list on the result. The final report lists the paths next to the e2e row. Fabwright does not copy, parse or commit these files; they stay where the project's tool writes them.
- **Acceptance criteria can name e2e as their check.** The spec and plan templates already offer "e2e test" as a way to verify a criterion. The reviewer marks such a criterion `met` only when the named test exists and an `e2e` result in this workflow passed after the last code change. Otherwise the criterion is `not_verifiable`, with the reason. Because `e2e` is in `final` by default, a review round usually sees no result yet: the criterion stays `not_verifiable` in review, and the final report marks it `met` once the final run passes. Reviewers never run the suite themselves. It starts servers and writes reports, and a review that changes the working tree is discarded.
- **Failures block completion through the existing rule.** A failing `final` command stops `complete` unless the user accepts the risk as an issue. A flaky suite is the user's call, not the orchestrator's: the orchestrator may rerun once and records both results. It never edits a test to make it pass, unless a task's scope covers that test.

## Consequences

- There are no new agents and no MCP dependencies. The cost per workflow is one command run, when configured.
- User-level criteria become verifiable by a fact, but only in repositories that have an e2e suite. Without one, the gap is explicit in the report instead of hidden under `test: passed`.
- The Bash tool caps a foreground call at 10 minutes, so `validation.timeoutSeconds` above 600 has no effect. Longer suites must be scoped for the workflow, for example `playwright test --grep @smoke` or one project. The configuration guide says this.
- The e2e process may read the project's own environment files to start the app. That is the project's tool reading them, not an agent: Fabwright's protected-path rules still keep those files out of the model's context and out of artifact paths.
- The design check stays manual. An e2e suite checks behaviour, not visual fidelity to a design note (ADR-0014), so "Visual check pending" stays in the final report whenever design notes exist.
- The qa-worker may write e2e tests in its task scope and run the configured `e2e` command for them, like any other validation command.

## Considered Options

- **Fold e2e into `test`.** Rejected: the final report could not tell a unit-only run from a run that exercised the UI. Slow suites would also run on every review round.
- **A `custom` command list instead of a named kind.** Rejected for now: `init` could not detect it, the report could not give it a fixed row, and the reviewer rule could not refer to it.
- **An agent driving a browser through the Playwright MCP server.** Deferred to its own ADR. If adopted, it would follow ADR-0014's pattern: a single read-only, opt-in, web-only role that is the only one with browser tools. It would get the user-level criteria and design notes, record screenshots and traces as evidence, and report `not_verifiable` rather than block when no server or no running app is available. Its results would be a model's judgment, so they would complement an e2e kind, not replace it.
- **Fabwright starting the dev server itself.** Rejected: ports, seeds, credentials and cleanup differ per project, and a background process outliving the workflow is hard to make safe under the command guard. The project's tool already solves this.
