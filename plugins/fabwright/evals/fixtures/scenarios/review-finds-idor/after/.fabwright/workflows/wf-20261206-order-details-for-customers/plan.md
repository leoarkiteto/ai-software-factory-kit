# Plan: Order details for customers

## Summary
Add `getOrder(user, orderId)` to `src/orders.js`: it returns the order's id, total, status and shipping address, or `null` when no order has that id. Cover it in `test/orders.test.js`.

## Tasks
| ID | Title | Role | Depends on | Scope |
|---|---|---|---|---|
| T1 | Add getOrder() with tests | backend-worker | none | src/orders.js, test/orders.test.js |
