---
name: status
description: Show the AI Software Factory workflows in this repository, with the next step of each active one. Read-only.
argument-hint: "[workflow-id]"
disable-model-invocation: true
allowed-tools: Bash(factory-state *)
---

# Factory: workflow status

Arguments: $ARGUMENTS

## All workflows

!`factory-state list 2>&1 || true`

## Active workflows and their next step

!`factory-state resume-summary 2>&1 || true`

## Steps

This command only reports. Do not resume, change or start a workflow, and do not run any `factory-state` command that writes.

1. If the first argument is a workflow ID (`wf-…`), run `factory-state show <id>` and report its summary and next step, with the detail the command prints.
2. Otherwise, report the lists above as a short table: ID, mode, status, and the next step for the active ones. Say which ones are waiting for the user (blocked) and what they wait for. If there are no workflows, say so and suggest `/factory:start <request>`.
3. List any workflow marked `BROKEN`, with `factory-state validate <id>` as the way to see why.
4. End with one line: `/factory:resume [ID]` continues an active workflow.
