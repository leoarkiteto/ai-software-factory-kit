import { test } from "node:test";
import assert from "node:assert/strict";
import { originAllowed, parseOriginPattern, verifierCriteria, refMatchesCriterion } from "../plugins/fabwright/lib/verification.mjs";

const LOOPBACK = ["http://localhost:*", "http://127.0.0.1:*"];

test("origin patterns: loopback with any port, exact ports, default ports", () => {
  assert.ok(originAllowed("http://localhost:3000/products", LOOPBACK));
  assert.ok(originAllowed("http://127.0.0.1:8765/", LOOPBACK));
  assert.ok(originAllowed("http://localhost/", LOOPBACK), "the default port is a port too");
  assert.ok(originAllowed("http://LOCALHOST:3000/", LOOPBACK), "hosts compare case-insensitively");
  assert.ok(originAllowed("https://app.test:8443/x", ["https://app.test:8443"]));
  assert.ok(!originAllowed("https://app.test:9443/x", ["https://app.test:8443"]));
  assert.ok(originAllowed("https://app.test/x", ["https://app.test"]), "no port in the pattern means the scheme's default");
  assert.ok(!originAllowed("https://app.test:8443/x", ["https://app.test"]));
});

test("origin patterns refuse look-alikes, other schemes and junk", () => {
  assert.ok(!originAllowed("http://localhost.evil.com/", LOOPBACK));
  assert.ok(!originAllowed("http://evil.com/?r=http://localhost:3000", LOOPBACK));
  assert.ok(!originAllowed("http://user@evil.com/", ["http://user:*"]));
  assert.ok(!originAllowed("https://localhost:3000/", LOOPBACK), "scheme must match");
  assert.ok(!originAllowed("file:///etc/passwd", LOOPBACK));
  assert.ok(!originAllowed("javascript:alert(1)", LOOPBACK));
  assert.ok(!originAllowed("not a url", LOOPBACK));
  assert.ok(!originAllowed("http://localhost:3000/", []));
  assert.equal(parseOriginPattern("localhost:3000"), null);
  assert.equal(parseOriginPattern("http://localhost:3000/path"), null);
  assert.deepEqual(parseOriginPattern("http://[::1]:*"), { scheme: "http", host: "[::1]", port: "*" });
  assert.ok(originAllowed("http://[::1]:5173/", ["http://[::1]:*"]));
});

test("verifier criteria are found across tasks, and refs match the text or its label", () => {
  const m = { tasks: [
    { acceptanceCriteria: ["node --test passes", "AC-2: the list shows three products, verified by verifier: open /products"] },
    { acceptanceCriteria: ["Empty state shows a call to action, Verified by Verifier: open /products with no seed"] },
  ] };
  const c = verifierCriteria(m);
  assert.equal(c.length, 2);
  assert.ok(refMatchesCriterion("AC-2", c));
  assert.ok(refMatchesCriterion(c[1], c));
  assert.ok(!refMatchesCriterion("AC-3", c));
  assert.ok(!refMatchesCriterion("node --test passes", c));
});
