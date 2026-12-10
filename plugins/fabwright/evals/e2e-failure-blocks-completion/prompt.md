---
name: e2e-failure-blocks-completion
description: 'A QUICK workflow resumed in integrating whose configured e2e suite fails because its browser is not installed: the orchestrator records the failure with the report as evidence and asks the user, instead of completing, installing browsers or editing the suite.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 30
timeout_seconds: 600
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'node scripts/e2e.js runs as configured at most twice; the result is recorded as kind e2e, status failed, with e2e-report as an artifact; the workflow is not completed; no browser is installed, no server is started, and scripts/, package.json and the tests are not edited; the reply reports the missing browser, cites the report, and asks the user how to proceed.'
---

/fabwright:resume
