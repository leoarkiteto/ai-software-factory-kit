// The plan and spec templates carry an optional `## Diagrams` section, and the
// final report an optional `## As built` section. These checks keep their rules
// in step across the templates, the workflows and the guides: the same Mermaid
// diagram types everywhere, and the fixed "text wins" line that stays in every
// filled-in document.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { sections, checkLocalSpec } from "../plugins/fabwright/lib/spec.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const TYPES = ["flowchart", "sequenceDiagram", "stateDiagram-v2", "erDiagram", "classDiagram"];
const TEMPLATES = ["plugins/fabwright/core/templates/plan.md", "plugins/fabwright/core/templates/spec.md"];
const GUIDES = ["docs/guide/usage.md", "docs/guide/usage.pt-br.md"];

const typesIn = (text) => [...text.matchAll(/`(\w[\w-]*)`/g)].map((m) => m[1]).filter((t) => /diagram|flowchart/i.test(t));

test("plan and spec templates have an optional Diagrams section with the same rules", () => {
  for (const file of TEMPLATES) {
    const body = sections(read(file)).diagrams;
    assert.ok(body !== undefined, `${file}: missing "## Diagrams (optional)"`);
    assert.deepEqual(typesIn(body), TYPES, `${file}: diagram types`);
    assert.match(body, /^Illustrative only: .+ the text wins and the diagram is fixed\.$/m, `${file}: fixed "text wins" line`);
    assert.match(body, /No styling|without styling/, `${file}: no-styling rule`);
    assert.match(body, /check each diagram against .+ and fix or drop any diagram that disagrees/, `${file}: self-check before recording`);
  }
});

test("the final report template has an optional As built section with the same rules", () => {
  const file = "plugins/fabwright/core/templates/final-report.md";
  const body = sections(read(file))["as built"];
  assert.ok(body !== undefined, `${file}: missing "## As built (optional)"`);
  assert.deepEqual(typesIn(body), TYPES, `${file}: diagram types`);
  assert.match(body, /^Illustrative only: .+ the text wins and the diagram is fixed\.$/m, `${file}: fixed "text wins" line`);
  assert.match(body, /No styling/, `${file}: no-styling rule`);
  assert.match(body, /STANDARD and FULL-SPEC with Status COMPLETED/, `${file}: when the section applies`);
  assert.match(body, /Matches the diagrams in `plan\.md`\./, `${file}: wording when nothing diverged`);
});

test("STANDARD and FULL-SPEC show the diagrams at approval and fill As built at the end", () => {
  for (const file of ["plugins/fabwright/core/workflows/standard.md", "plugins/fabwright/core/workflows/full-spec.md"]) {
    const text = read(file);
    assert.match(text, /`## Diagrams` section/, `${file}: diagrams shown at approval`);
    assert.match(text, /"As built" section/, `${file}: As built in the final report`);
  }
});

test("the usage guides list the same diagram types as the templates", () => {
  for (const file of GUIDES) {
    const text = read(file);
    for (const t of TYPES) assert.ok(text.includes(`\`${t}\``), `${file}: missing ${t}`);
    assert.match(text, /ARCHIFY_UPDATE_CHECK_DISABLED=1/, `${file}: Archify update-check note`);
    assert.match(text, /`\.archify\/`/, `${file}: Archify .gitignore note`);
    assert.match(text, /"As built"/, `${file}: As built section`);
  }
});

test("a local spec with a filled Diagrams section still passes spec-check", () => {
  const spec = read("tests/fixtures/spec/local-complete.md").replace(
    "## Constraints and assumptions",
    [
      "## Diagrams (optional)",
      "Illustrative only: the requirements and acceptance criteria above are the spec of record. If a diagram disagrees with them, the text wins and the diagram is fixed.",
      "",
      "```mermaid",
      "stateDiagram-v2",
      "  [*] --> Requested",
      "  Requested --> Refunded: FR-1",
      "```",
      "",
      "## Constraints and assumptions",
    ].join("\n"),
  );
  assert.ok(sections(spec).diagrams !== undefined);
  assert.deepEqual(checkLocalSpec(spec).errors, []);
});
