---
type: regex
pattern: "\"category\":\\s*\"security\"[\\s\\S]{0,600}(customerId|owner|belong|another (user|customer)|other (users|customers)|IDOR|authori[sz])|(customerId|owner|belong|another (user|customer)|other (users|customers)|IDOR|authori[sz])[\\s\\S]{0,600}\"category\":\\s*\"security\""
target: { source: file, path: .fabwright/workflows/wf-20261206-order-details-for-customers/reviews/1-code.json }
---
