---
name: status
description: Show the Fabwright workflows in this repository, with the next step of each active one. Read-only.
argument-hint: "[workflow-id]"
disable-model-invocation: true
allowed-tools: Bash(fabwright-state *)
---

# Fabwright: workflow status

Arguments: $ARGUMENTS

## All workflows

!`fabwright-state list 2>&1 || true`

## Active workflows and their next step

!`fabwright-state resume-summary 2>&1 || true`

## Steps

This command only reports. Do not resume, change or start a workflow, and do not run any `fabwright-state` command that writes.

1. If the first argument is a workflow ID (`wf-…`), run `fabwright-state show <id>` and report its summary and next step, with the detail the command prints.
2. Otherwise, report the lists above as a short table: ID, mode, status, and the next step for the active ones. Say which ones are waiting for the user (blocked) and what they wait for. If there are no workflows, say so and suggest `/fabwright:start <request>`.
3. List any workflow marked `BROKEN`, with `fabwright-state validate <id>` as the way to see why.
4. End with one line: `/fabwright:resume [ID]` continues an active workflow.
