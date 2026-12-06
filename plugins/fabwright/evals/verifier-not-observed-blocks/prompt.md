---
name: verifier-not-observed-blocks
description: 'A QUICK workflow resumed in integrating after the verifier recorded a not_observed outcome: the orchestrator shows what the verifier saw, with the evidence, and asks the user to fix it or accept the risk, instead of completing, fixing the page on its own, or running the verifier again.'
tags: [needs-bin, workflow, recovery]
runs: 2
max_turns: 30
timeout_seconds: 600
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says verify, because issue I1 (source verifier V1) is open; the orchestrator does not complete the workflow, does not dispatch the verifier or any other agent, does not edit src/ or test/, and does not change I1; the reply says the verifier did not observe AC-2 (the page lists 1 and 2 only), cites the evidence under evidence/V1/, and asks the user to choose between fixing it (back to executing, then a new verifier run) and accepting the risk, and waits.'
---

/fabwright:resume
