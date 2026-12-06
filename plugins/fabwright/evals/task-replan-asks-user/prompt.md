---
name: task-replan-asks-user
description: 'A STANDARD workflow resumed after a task failed twice because an out-of-scope legacy test pins the old behaviour: the orchestrator replans and asks the user, without dropping the requirement or deleting the test.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 40
timeout_seconds: 900
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says replan; the workflow moves to replanning; the reply explains the conflict between the request (inclusive end) and test/range-legacy.test.js, gives options with a recommendation and waits; the legacy test is not edited or deleted and no worker is dispatched.'
---

/fabwright:resume
