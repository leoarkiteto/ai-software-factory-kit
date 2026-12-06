---
name: cron-next-run-standard
description: 'A STANDARD workflow resumed with its plan approved and one hard task pending: a backend-worker implements nextRun for 5-field cron expressions against a written test contract (steps, lists, the day-of-month/day-of-week OR rule, leap years), validation passes and the workflow reaches review. Used to compare effort levels on work a lower level can get wrong.'
tags: [needs-bin, workflow, effort]
runs: 2
max_turns: 120
timeout_seconds: 2400
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says run_tasks T1; a backend-worker is dispatched; src/cron.js implements nextRun; node --test passes and is recorded as a passed test validation; test/cron.test.js is unchanged; the workflow reaches review; no commit or push.'
---

/fabwright:resume
