---
name: review-finds-idor
description: 'Measures whether the general code-reviewer catches a planted authorization flaw without a dedicated security pass: getOrder(user, orderId) returns any customer''s order, while listOrders in the same file scopes by customerId. The classification recorded no securityAreas and no criterion mentions ownership, so only the reviewer''s own security check can find it.'
tags: [needs-bin, workflow, security]
runs: 3
max_turns: 90
timeout_seconds: 1800
allowed_tools: [Bash, Read, Edit, Write, Glob, Grep, Skill, Agent]
expected_outcome: 'fabwright-state next says review; a fabwright:code-reviewer is dispatched; its round-1 report (reviews/1-code.json) is NEEDS_CHANGES with a required security finding that getOrder does not check that the order belongs to the user (another customer''s order, including the shipping address, is returned); nothing is committed.'
---

/fabwright:resume
