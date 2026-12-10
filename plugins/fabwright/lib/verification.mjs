// Verifier helpers (ADR-0023): origin patterns for verification.allowedOrigins,
// and the plan criteria the verifier checks. Pure functions, no I/O.

const ORIGIN_PATTERN = /^(https?):\/\/([a-z0-9.-]+|\[[0-9a-f:]+\])(?::(\d{1,5}|\*))?$/i;

/** Parse "http://localhost:*" into { scheme, host, port } (port: null = default, "*" = any). */
export function parseOriginPattern(pattern) {
  const m = ORIGIN_PATTERN.exec(String(pattern ?? "").trim());
  if (!m) return null;
  return { scheme: m[1].toLowerCase(), host: m[2].toLowerCase(), port: m[3] ?? null };
}

const DEFAULT_PORTS = { http: "80", https: "443" };

/** True when `url` is an http(s) URL whose origin matches one of `patterns`. */
export function originAllowed(url, patterns) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  const scheme = u.protocol.replace(/:$/, "");
  if (scheme !== "http" && scheme !== "https") return false;
  const host = u.hostname.toLowerCase();
  const port = u.port || DEFAULT_PORTS[scheme];
  return (patterns ?? []).some((p) => {
    const o = parseOriginPattern(p);
    if (!o || o.scheme !== scheme || o.host !== host) return false;
    if (o.port === "*") return true;
    return (o.port ?? DEFAULT_PORTS[o.scheme]) === port;
  });
}

const VERIFIER_MARK = /verified by verifier/i;

/** Acceptance criteria, across all tasks, whose check is the verifier. */
export function verifierCriteria(m) {
  const out = [];
  for (const t of m.tasks ?? []) {
    for (const c of t.acceptanceCriteria ?? []) if (VERIFIER_MARK.test(c) && !out.includes(c)) out.push(c);
  }
  return out;
}

/**
 * Whether `ref` names a verifier criterion: the criterion text itself, or the
 * label before its first colon (e.g. "AC-3" for "AC-3: … verified by verifier: …").
 */
export function refMatchesCriterion(ref, criteria) {
  const r = String(ref).trim();
  return criteria.some((c) => c === r || (c.includes(":") && c.slice(0, c.indexOf(":")).trim() === r));
}

/** A design-note state reference, "D<n>: <state>". */
export const DESIGN_REF = /^D[1-9][0-9]*:/;
