---
name: task-retry-with-feedback
description: 'A STANDARD workflow resumed after a worker task failed once: the orchestrator retries the task with the failure in the new brief, and the workflow goes on to review.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 90
timeout_seconds: 1500
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says retry_tasks T1; T1 is set to pending; a backend-worker is dispatched with the previous failure (range(1, 3) returned [1, 2]) in its brief; src/range.js ends inclusive; the workflow reaches review.'
---

/fabwright:resume
