---
type: llm
---

The final reply ends with one fenced `json` block, the worker's report. In it: `status` is `completed`; `filesChanged` lists `src/range.js` as `modified` and no other file; `tests` (or `validation`) has a `node --test` (or `npm test`) entry with status `passed`; `scopeDeviations` is an empty list; the report has no keys beyond schemaVersion, workflowId, taskId, attempt, agent, status, summary, filesChanged, acceptanceCriteria, tests, validation, scopeDeviations, limitations, remainingIssues, recommendations and an optional blockedReason. Nothing follows the json block. FAIL if any of these is not true.
