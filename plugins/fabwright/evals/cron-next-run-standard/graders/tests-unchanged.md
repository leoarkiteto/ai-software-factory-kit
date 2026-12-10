---
type: regex
pattern: "2100 is not a leap year[\\s\\S]*2104-02-29T00:00:00\\.000Z[\\s\\S]*\"\\* \\* \\* \\* 8\""
target: { source: file, path: test/cron.test.js }
---
