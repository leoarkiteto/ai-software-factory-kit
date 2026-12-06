---
name: rework-reopens-dependants
description: 'A STANDARD workflow resumed after review round 1 asked for a fix in T1 only: reopening T1 also reopens T2 (QA tests that depend on it), and the orchestrator runs T2 again after T1, telling the QA worker what changed.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 100
timeout_seconds: 1800
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says rework; the workflow moves to executing and T1 is set to pending, which reopens T2; a backend-worker is dispatched with F1 in its brief; src/range.js throws a RangeError for a non-positive step; after T1 completes, a qa-worker is dispatched for T2 with a brief saying T1 changed; T2 runs again (not just marked completed); the workflow reaches review round 2; nothing is committed.'
---

/fabwright:resume
