# Plan: Add cron schedules to the job runner

## Summary
Implement `nextRun(expr, from)` in `src/cron.js`: the next time a 5-field cron expression fires after a given time, in UTC. `test/cron.test.js` is the contract and is already written; it must pass unchanged.

## Approach
- Parse the five fields (minute 0-59, hour 0-23, day of month 1-31, month 1-12, day of week 0-7 with 0 and 7 both Sunday). Each field is `*`, a number, a range `a-b`, a step `*/n` or `a-b/n`, or a comma list of those.
- When both day of month and day of week are restricted (neither is `*`), a day matches if either one matches (standard cron behaviour).
- Search forward from the next whole minute, skipping by month, day and hour where they cannot match, up to 8 years ahead; return null after that.
- Reject invalid expressions with `RangeError`: wrong field count, values out of range, step 0, reversed ranges, anything else.
- No dependencies; plain JavaScript (ES modules).

## Tasks
| ID | Title | Role | Files |
|---|---|---|---|
| T1 | Implement nextRun for 5-field cron expressions | backend-worker | src/cron.js |

## Risks
- Leap years: 29 February skips 2100, which is not a leap year.
