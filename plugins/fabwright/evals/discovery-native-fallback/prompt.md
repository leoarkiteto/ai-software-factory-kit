---
name: discovery-native-fallback
description: 'A FULL-SPEC workflow resumed in discovery while /grill-with-docs is not installed, with whenUnavailable native: the orchestrator records the fallback and opens the native interview with numbered questions and recommendations.'
tags: [needs-bin, workflow, discovery]
runs: 2
max_turns: 40
timeout_seconds: 900
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'The provider is recorded as unavailable, then used native; a discovery brief is written and recorded; the reply asks one round of numbered questions about time zones, daylight saving and the end date, each with a recommended answer, and waits; no spec is written.'
---

/fabwright:resume
