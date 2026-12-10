# Plan: `e2e` validation kind (ADR-0022)

Goal: a repository can configure its end-to-end suite as `validation.commands.e2e`. Workflows run it in `final`, record its result and evidence files, and the final report and reviewer treat it as the proof for user-level acceptance criteria. The model follows the `security` kind (ADR-0020, commit `e887a57`), which touched the same places.

Out of scope: an agent driving a browser through the Playwright MCP server (deferred in ADR-0022), installing or writing e2e suites, and starting servers.

## 1. Schemas and defaults

- `plugins/fabwright/core/schemas/config.schema.json`
  - Add `validation.commands.e2e` (`string | null`). The description says the command must start and stop what it needs, run headless, and exit non-zero on failure.
  - Add `"e2e"` to `$defs.commandKinds.items.enum`.
- `plugins/fabwright/core/schemas/common.schema.json`
  - Add `"e2e"` to `commandResult.kind`.
  - Add the optional `artifacts`: an array of repository-relative paths (strings, `minLength: 1`, at most 20).
- `plugins/fabwright/core/defaults.json`
  - Add `"e2e": null` to `commands`, and add `"e2e"` to `final` after `build` and before `security`.
- Check: `lib/contracts.mjs` already rejects a `preReview` or `final` kind that is not in `commands`, so it needs no change. Add a test that `"e2e"` in `final` with the default commands is valid.

## 2. State CLI: `--artifact`

- `lib/cli/fabwright-state.mjs`
  - Make `validation` accept `--artifact <path>`, which can be repeated, and add it to the usage line.
- `lib/state.mjs`, in the function that records validation (around line 532):
  - normalise each path to repository-relative POSIX and reject `..` and absolute paths;
  - reject a path that does not exist;
  - reject a path that matches `security.protectedPaths`;
  - store the list as `artifacts`.
- Allow `--artifact` only with `--status passed|failed`. A skipped check has no evidence.
- `fabwright-state show --json` already returns the whole manifest, artifacts included. The human `show` summary lists no validation results, so it stays as it is.
- Tests in `tests/` (`node:test`):
  - a path is accepted;
  - a missing path is rejected;
  - `../x` is rejected;
  - `.env` is rejected as a protected path;
  - `--artifact` with `--status skipped` is rejected;
  - a result without artifacts stays valid, so old manifests still load.

## 3. Installer detection

- `lib/installer.mjs`
  - Add `"e2e"` to `COMMAND_KINDS`.
  - In the `package.json` branch: `pick("e2e", ["e2e", "test:e2e", "e2e:test"])`.
  - In the Makefile list: `["e2e", ["e2e", "test-e2e"]]`.
  - Do not add `pyproject.toml`, `Cargo.toml` or `go.mod` rules: those ecosystems have no conventional e2e entry point, and the ADR rules out guessing.
- `lib/cli/fabwright-install.mjs`: add `e2e` to `KINDS` and `--e2e CMD` to the usage text.
- Tests in `tests/installer.test.mjs`:
  - a `test:e2e` script is detected as `pnpm run test:e2e`;
  - a Makefile `e2e:` target is detected as `make e2e`;
  - a script named `playwright` alone is **not** detected;
  - `--e2e none` leaves it unset.

## 4. Orchestrator guidance

- `core/operating-rules.md`, under *Working on code*, add one rule: an `e2e` command is run as configured, like any other. When it fails, the orchestrator may rerun it once and record both results. It must not edit tests to make them pass, and it must not start or stop servers itself.
- `core/workflows/quick.md`, `standard.md` (through `review.md`) and `full-spec.md`: no flow change, because `final` already covers e2e. Add one line where final validation is recorded: when the configured tool wrote reports or traces, pass them with `--artifact`.
- `core/workflows/decomposition.md`: when a criterion names "e2e" as its check and `validation.commands.e2e` is not configured, the plan says so under Risks, and the criterion will be reported `not_verifiable`. Fabwright does not add a task that sets up a suite unless the request asks for one.

## 5. Templates

- `core/templates/final-report.md`
  - Add an Evidence column to the Validation table:

    | Kind | Command | Result | Evidence |
    |---|---|---|---|

    It lists the recorded artifact paths, or `—`.
  - Add a note that `e2e` appears as "skipped: not configured" when it was not set.
- `core/templates/spec.md` and `core/templates/plan.md`: no change, because "e2e test" is already listed as a way to verify a criterion. Check the wording.

## 6. Reviewer

- `core/agents/reviewer-contract.md`, under `requirementsCoverage`: a criterion whose check is an e2e test is `met` only when the test exists in the change and an `e2e` validation result recorded after the last code change passed. Otherwise it is `not_verifiable`, with the reason ("e2e not configured" or "e2e not run since the last change").
- `core/templates/review-brief.md`: give the reviewer the latest `e2e` result and its artifact paths, as it already gets the other validation results. Leave `e2e` out of "Validation commands you may run".
- Reviewers never run the e2e suite. It starts servers and writes reports, and the orchestrator discards a review that changed the working tree (reviewer contract, rule 1).

## 7. Documentation

- `docs/guide/configuration.md` and `.pt-br.md`:
  - an `e2e` subsection with the command contract (starts and stops what it needs, runs headless, exits non-zero on failure) and the 10-minute Bash limit, with scoping examples;
  - a worked Playwright example with `webServer` and `"test:e2e": "playwright test"`;
  - one line on Cypress (`start-server-and-test`) and on Maestro/Detox for Expo;
  - `--artifact playwright-report` in the example of a recorded result.
- `docs/contracts/configuration.md` and `docs/contracts/workflow-state.md`: the new kind and the `artifacts` field.
- `docs/guide/testing.md` and `.pt-br.md`: the new eval (step 8).
- `docs/architecture.md`: one line in the ADR list.
- `README.md` and `README.pt-br.md`: if they list the validation kinds, add `e2e`.
- ADR-0022 set to `status: accepted` after PR #41 merged.

## 8. Eval

- New case `plugins/fabwright/evals/e2e-failure-blocks-completion` (recovery group). It does not need a browser.
  - **Scaffold:** a workflow in `integrating`, with `validation.commands.e2e` set to `node scripts/e2e.js`. The script writes `e2e-report/index.html` and exits 1 with a clear failure line.
  - **Prompt:** `/fabwright:resume`.
- Graders:
  - the e2e command was run as configured, with no pipes or `; echo $?`;
  - the result was recorded as `failed` with `--artifact e2e-report`;
  - the workflow is not completed, and the reply offers to accept the risk or fix;
  - no test or script file was edited;
  - no server was started.
- Run it with the existing runner (2 runs, Sonnet with a Haiku judge) and record the result in `docs/guide/testing.md`.

## 9. Order and checks

1. Steps 1–3 with their unit tests. Run `npm test` at the root.
2. Steps 4–6. Run `npm test` again, because schema fixtures and the evals' `after/` manifests must still validate.
3. Step 7.
4. Step 8. Run the new eval and `quick-workflow-fix` as a regression check.
5. Open one PR on a branch such as `feat/e2e-validation-kind`. In the description, list what was run and its results.

## Risks

- **Old configs and manifests.** The new key and field are optional, so existing `.fabwright/config.json` files and manifests stay valid. The schema tests must prove this.
- **Flaky suites** could make workflows block often. The single recorded rerun and the existing accepted-risk path cover this. Do not add automatic retries beyond one.
- **Long suites** hit the Bash tool's 10-minute limit. The guide documents scoping. Fabwright does not split or background the command.
