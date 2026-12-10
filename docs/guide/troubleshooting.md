**English** · [Português (Brasil)](troubleshooting.pt-br.md)

# Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Claude Code prompts for every `fabwright-state …` call or every write under `.fabwright/` after workers finish | A skill's pre-approval ends once subagents return (ADR-0010) | Run `/fabwright:init` and approve the two allow rules, or add `Bash(fabwright-state *)` and `Edit(/.fabwright/**)` to `permissions.allow` yourself |
| `fabwright-state: command not found` | The plugin is not enabled in this session, or you are in a plain terminal | Check `claude plugin list`. In a terminal, use `<plugin dir>/bin/fabwright-state` |
| `fabwright-state` fails with a syntax or import error | Node.js older than 18 | Install Node ≥ 18 |
| A command is denied with "Fabwright andon: …" | A workflow is active and the command matches a guard rule | Run it yourself in your terminal. Policy switches in `.fabwright/config.json`: `security.allowGitPush` (plain pushes) and `hooks.commandGuard: false` (the whole command guard). `security.blockedCommands` only adds blocks; built-in rules cannot be relaxed one by one. If no workflow should be active, finish or fail it (`fabwright-state show`) |
| The guard blocks something harmless | The heuristic rule is too broad for your case | Turn the guard off for the repository (`hooks.commandGuard: false`), or report the case. Rules are listed in `docs/contracts/hooks.md` |
| A worker's file write through Bash (`cat > f <<EOF`) was denied because the content mentioned a dangerous command | Before kit 0.1.1 the guard read heredoc bodies as commands | Fixed in 0.1.1. Workers now write files with Write/Edit (worker contract rule 6) |
| A compound command (`cd x && …`, `VAR=1 cmd`) is denied by Claude Code, not by the guard | Claude Code checks each part of a compound command separately | The procedures already use one command per call; this happens only with ad-hoc commands |
| A Bash command containing JSON in a heredoc is denied | Claude Code's permission checker refuses JSON heredoc bodies | Fabwright passes JSON through `.fabwright/workflows/<id>/inbox/*.json` files (ADR-0009) |
| `/fabwright:start` text appears but nothing happens | The slash command was not at the start of the message | Start the message with `/fabwright:start` |
| "manifest invalid" in the session notice, or `fabwright-state` refuses a workflow | The manifest was edited by hand or corrupted | `fabwright-state validate <id>` shows the errors. Restore the file from git or a backup. Never edit manifests directly |
| "config is invalid … defaults in use" | `.fabwright/config.json` fails the schema | `fabwright-state config` lists the errors. Unknown keys and wrong types are rejected, and nothing is partially applied |
| FULL-SPEC is waiting for discovery | `/grill-with-docs` must be typed by you | Type `/grill-with-docs` (or `/mattpocock-skills:grill-with-docs`), answer until it ends, then `/fabwright:resume` |
| `/grill-with-docs` asks for permission to read its own files | It reads its format files from where it is installed | Approve the reads, or allow `Read(~/.claude/skills/**)` |
| Spec Kit is not detected | No `.specify/init-options.json`, a version other than 1.x, or missing `speckit-*` skills | `fabwright-state providers` shows the reason. Run `specify init --here --integration claude` |
| A workflow escalated after review | `review.maxIterations` rounds did not reach approval | Read the review reports in `.fabwright/workflows/<id>/reviews/`. Decide whether to accept the risk (`/fabwright:resume <id> accept …`), give guidance, or stop |
| A task failed twice and its dependants are blocked | `execution.maxTaskAttempts` failures | `fabwright-state show <id>` shows the failure. Resume with guidance; the orchestrator can replan |
| `fabwright-state tasks` rejects the plan: "security area X has no acceptance criterion" | The classification recorded area X, and no task has a `Security (X): …` criterion | Add one, saying how it is verified (a test, the `security` command or a file to check). If the change really does not touch X, reclassify without it |
| `fabwright-state tasks` rejects a criterion that "names security area Y, which the classification does not record" | A `Security (Y)` criterion for an area missing from `securityAreas`, often a typo | Use one of the rubric's area names, or reclassify with Y added |
| Reopening a task is refused: "has running dependants" | A task that depends on it is still running | Record that task's result first, then reopen |
| Tasks nobody sent back went to `pending` after a review | Rework reopens the completed dependants of the reworked tasks (ADR-0019) | Expected. They run again after the fixed task |
| The workflow cannot complete because the `security` validation failed | `validation.commands.security` found something (an advisory, a SAST finding, a secret) | Fix it. If it predates the workflow and you accept it, record an issue with status `accepted_risk` and complete with `--user-approved` |
| `/fabwright:init` says "the plan changed since it was shown" | A file changed between plan and apply | Expected protection. Review the new plan and approve again |
| `/fabwright:init` skips a file as `exists-unowned` or `user-modified` | The file exists and Fabwright did not create it, or you edited it | It is never overwritten. Merge by hand if you want the kit's version (`fabwright-install plan` shows the content) |
