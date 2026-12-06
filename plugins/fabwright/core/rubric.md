# Classification Rubric (the takt)

The mode this rubric picks sets the pace of the whole workflow: Fabwright calls it the request's **takt**.

Score each dimension 0, 1 or 2 **from repository evidence** (files located, tests found, components touched), not from how the request is worded. If you cannot locate the affected code, say so and use `confidence: "low"`.

| Dimension | 0 | 1 | 2 |
|---|---|---|---|
| `scope` | one function or file | a few related files | many files or a feature area |
| `complexity` | mechanical | some logic | non-trivial algorithms, concurrency or state |
| `architecturalImpact` | none | local pattern change | new component, boundary, data model or integration |
| `components` | one | 2–3 | >3, or crosses frontend/backend/infra |
| `dependencies` | none | internal | new external dependency or cross-team contract |
| `risk` | cosmetic | user-visible behaviour | data, money, security, auth or migrations |
| `uncertainty` | requirements clear | minor ambiguity resolvable from code | behaviour undefined; needs decisions |
| `testing` | existing tests suffice | new unit tests | new test strategy or integration/e2e |
| `codebaseFamiliarity` | well-known area | partly known | unfamiliar or undocumented |
| `regressionRisk` | isolated | shared code paths | widely used core paths |

Rules:

- `fabwright-state classify` computes the total and the mode from the configured thresholds. **Do not pick the mode yourself.** Only supply scores.
- Uncertainty that a code lookup can resolve is not uncertainty. Look it up first, then score.
- Set `discoveryJustified: true` only when `uncertainty` is 2 **and** the open questions are about behaviour or domain decisions the repository cannot answer.
- `rationale`: 1–3 sentences. `evidence`: the concrete repository facts you used (paths, test files).
- `securityAreas`: list every area below that the change touches, from the code you located, not from how the request is worded. Omit the field when it touches none. Each area you list must get at least one task acceptance criterion written `Security (<area>): <testable requirement>`; `fabwright-state tasks` refuses a plan that misses one.
- Prefer the lighter mode when two are plausible. A task can escalate later through `replanning`, so over-classifying costs more than under-classifying.

## Security areas

| Area | The change touches… | Typical criteria |
|---|---|---|
| `injection` | SQL/NoSQL queries, shell commands, templates or paths built from input | parameters are bound, never concatenated; input reaching a command is rejected or escaped |
| `authentication` | login, sessions, tokens, JWT, OAuth, password handling | tokens are verified (signature, expiry); failures do not reveal which part was wrong |
| `authorization` | who may read or change a resource; roles; ownership | another user's resource returns 403/404; a role cannot reach a higher role's action |
| `data` | personal or sensitive data, its storage, logs or responses | sensitive fields are absent from responses and logs; stored data is encrypted where the repo already does so |
| `api` | a new or changed endpoint or handler taking external input | input is validated with the repo's validator; limits exist on size, count or rate where the app enforces them |
| `web` | HTML output, cookies, CORS, redirects, forms | output is escaped; CSRF protection and cookie flags follow the repo's setup; no open redirect |
| `code` | secrets, error messages, deserialisation, file uploads or reads | no secret in code or logs; errors do not leak internals; uploads are type- and size-checked |
| `dependencies` | a new or upgraded external dependency | the `security` validation command passes, or the dependency's advisories are checked and named |
| `ai` | prompts built from user or repository content, LLM tool use | untrusted content is delimited and never followed as instructions; tools the model can call are limited |

Every criterion names how it is verified: a test (preferred), the `security` validation command, or a specific file the reviewer must check.

