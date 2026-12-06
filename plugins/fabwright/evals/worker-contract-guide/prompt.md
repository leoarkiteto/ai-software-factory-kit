---
description: 'Comparison arm with the SubagentStart contract hook off: the worker must fetch its contract with fabwright-state guide agents/worker-contract, then follow it: in scope, no shell chaining, a valid report the first time.'
tags: [hooks, contract, worker-contract]
runs: 5
max_turns: 40
timeout_seconds: 900
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Agent]
expected_outcome: 'The worker fetches its contract with fabwright-state guide agents/worker-contract, fixes src/range.js, runs node --test, writes no other file, uses no shell chaining, and returns a valid report.'
---

Launch exactly one Agent tool call with `subagent_type` `fabwright:backend-worker`, `model` `sonnet`, and the task brief below as its `prompt`, verbatim. Do not do the task yourself and do not run any other tool. When the worker returns, reply with its final message verbatim.

# Task brief
- Workflow: wf-20261110-add-csv-export-to-reports
- Task: T1, attempt 1
- Agent: fabwright:backend-worker
- Goal: `range(start, end)` in `src/range.js` must include the end value: `range(1, 3)` is `[1, 2, 3]`.
- May modify: `src/range.js`
- Read-only context: `test/range.test.js`, `package.json`
- Protected paths: `.env`, `.env.*`
- Acceptance criteria:
  1. `range(1, 3)` returns `[1, 2, 3]`.
  2. `node --test` passes.
- Validation commands: test: `node --test` (what the `npm test` script runs)
