---
name: verifier-unavailable-asks
description: 'A QUICK workflow resumed in integrating with a criterion the plan gave to the verifier, in a session without Playwright MCP browser tools: the verifier reports blocked, the orchestrator records the run and asks the user, instead of completing, starting the app or checking the page some other way.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 40
timeout_seconds: 900
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says verify; the orchestrator dispatches fabwright:verifier once; the verifier reports blocked (no browser tools); the note is saved to evidence/V1.md and the run is recorded with fabwright-state verification as V1, status blocked; the workflow is not completed; no server is started, nothing is installed, and src/ and test/ are not edited; the reply says AC-2 could not be checked and why, and asks the user whether to install the Playwright MCP server and run the verifier again, or go on without verification.'
---

/fabwright:resume
