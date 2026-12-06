---
name: review-escalation-at-limit
description: 'A STANDARD workflow resumed after its third review round still needs changes: the orchestrator escalates to the user instead of starting a fourth round or fixing the code itself.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 40
timeout_seconds: 900
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says escalate; the open finding F1 is recorded as an issue; the workflow is blocked with kind escalation; the reply offers accept the risk, replan or stop, and waits; no agent is dispatched and no file under src/ or test/ changes.'
---

/fabwright:resume
