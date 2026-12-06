# Verifier brief: <runId>: <topic>

- Workflow: `<workflowId>` · Run: `<runId>` · Your agent name: `<agent>`
- Base URL: <verification.baseUrl> · Allowed origins: <verification.allowedOrigins>
- Evidence folder: `.fabwright/workflows/<workflowId>/evidence/<runId>/` · Note path: `.fabwright/workflows/<workflowId>/evidence/<runId>.md`
- Browser call budget: <verification.callBudget>
- Protected paths (never read): <security.protectedPaths>

## What changed
<1–3 sentences: what the workflow built, which pages it touched. No code, no internal names beyond page paths.>

## Session
<"The app starts signed out." or "The browser session starts signed in as a test user (storage state configured on the server)." Never put credentials here.>

## Criteria
<one block per criterion marked "verified by verifier", in plan order>

### <ref, exactly as in the plan, e.g. AC-4> · evidence slug `<slug>`
- Criterion: <the criterion text, verbatim>
- Start: <path or URL>
- Steps: <numbered, concrete: click "Add", type "Mouse" in "Name", press Enter, wait for "Saved">
- Expect: <the state to observe>
- Design: <design/D<n>.md and its images, for a design state; otherwise omit>

## Data the steps may change
<what the steps create or change in the app, e.g. "one product named Probe item". Anything else is out of bounds.>
