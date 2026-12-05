// Effort sweep: runs the same eval cases under several effort configurations
// ("arms") so their pass rate and cost can be compared before a default changes.
//
//   node scripts/effort-sweep.mjs prepare [--arms a,b] [--cases x,y]
//   node scripts/effort-sweep.mjs compare <aggregate-result.json>
//
// prepare copies each case into plugins/factory/evals-sweep/<case>--<arm>/ (git-ignored)
// and makes its scaffold write the arm's settings into .factory/config.json. It runs
// nothing and spends nothing: it prints the `claude plugin eval` command to run.
// compare reads the JSON that command writes and prints score and cost per case and arm.
// See ADR-0018 and docs/guide/testing.md.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PLUGIN = new URL("../plugins/factory/", import.meta.url).pathname;
const EVALS = join(PLUGIN, "evals");
export const SWEEP_DIR = "evals-sweep";
const OUT = join(PLUGIN, SWEEP_DIR);

// Arms: settings merged into the case's .factory/config.json.
export const ARMS = {
  // v0.6.0 behaviour: the shipped effort table, no raise on retry.
  baseline: { execution: { raiseEffortOnRetry: false } },
  // Shipped effort table with the retry raise (ADR-0018).
  raise: { execution: { raiseEffortOnRetry: true } },
  // Lower levels, relying on the retry raise for the tasks that need more.
  proposed: {
    effort: {
      worker: { quick: "medium", standard: "medium", full_spec: "medium" },
      researcher: { quick: "medium", standard: "medium", full_spec: "medium" },
      reviewer: { quick: "medium", standard: "medium", full_spec: "high" },
    },
    execution: { raiseEffortOnRetry: true },
  },
};

// Cases where the orchestrator dispatches a subagent, so the effort settings apply.
export const DEFAULT_CASES = ["task-retry-with-feedback", "design-repo-image-note"];
const SEP = "--";

function list(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : fallback;
}

/** Shell lines that merge `settings` into .factory/config.json (creating it if needed). */
export function configBlock(arm, settings) {
  const json = JSON.stringify(settings);
  if (json.includes("'")) throw new Error(`arm ${arm}: settings must not contain a single quote`);
  return [
    "",
    `# effort-sweep arm ${arm}: merge its settings into .factory/config.json`,
    "mkdir -p .factory",
    `ARM_SETTINGS='${json}' node --input-type=module -e '`,
    `import { existsSync, readFileSync, writeFileSync } from "node:fs";`,
    `const p = ".factory/config.json";`,
    `const base = existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : { schemaVersion: 1 };`,
    `const arm = JSON.parse(process.env.ARM_SETTINGS);`,
    `for (const [k, v] of Object.entries(arm)) base[k] = v && typeof v === "object" && !Array.isArray(v) ? { ...(base[k] ?? {}), ...v } : v;`,
    `writeFileSync(p, JSON.stringify(base, null, 2) + "\\n");`,
    `'`,
    "",
  ].join("\n");
}

function renameIn(path, from, to) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, "utf8");
  writeFileSync(path, text.replace(new RegExp(`^name: *['"]?${from}['"]?$`, "m"), `name: ${to}`));
}

export function prepare(arms, cases) {
  for (const a of arms) if (!ARMS[a]) throw new Error(`unknown arm ${a}; known: ${Object.keys(ARMS).join(", ")}`);
  for (const c of cases) if (!existsSync(join(EVALS, c, "prompt.md"))) throw new Error(`unknown eval case ${c}`);
  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });
  const made = [];
  for (const c of cases) {
    for (const a of arms) {
      const name = `${c}${SEP}${a}`;
      const dir = join(OUT, name);
      cpSync(join(EVALS, c), dir, { recursive: true, filter: (src) => !src.includes(`${join(EVALS, c)}/results`) });
      renameIn(join(dir, "case.yaml"), c, name);
      renameIn(join(dir, "prompt.md"), c, name);
      const scaffold = join(dir, "scaffold.sh");
      writeFileSync(scaffold, readFileSync(scaffold, "utf8") + configBlock(a, ARMS[a]));
      made.push(name);
    }
  }
  return made;
}

/** Every numeric field under `obj` whose key matches `re`, summed. */
function sumKeys(obj, re) {
  let total = 0, found = false;
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    for (const [k, x] of Object.entries(v)) {
      if (typeof x === "number" && re.test(k)) { total += x; found = true; }
      else walk(x);
    }
  };
  walk(obj);
  return found ? total : null;
}

export function compare(result) {
  const cases = result.cases ?? result.results ?? result.prompts ?? [];
  const rows = [];
  for (const c of Array.isArray(cases) ? cases : Object.values(cases)) {
    const name = c.name ?? c.case ?? c.id ?? "";
    const at = name.lastIndexOf(SEP);
    if (at < 0) continue;
    rows.push({
      case: name.slice(0, at),
      arm: name.slice(at + SEP.length),
      score: typeof c.score === "number" ? c.score : null,
      costUsd: sumKeys(c, /cost.*usd|usd/i),
    });
  }
  return rows;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const cmd = process.argv[2];
  if (cmd === "prepare") {
    const arms = list("--arms", ["baseline", "proposed"]);
    const made = prepare(arms, list("--cases", DEFAULT_CASES));
    console.log(`Prepared ${made.length} cases in plugins/factory/${SWEEP_DIR}/:\n  ${made.join("\n  ")}\n`);
    console.log("Run them (this starts real sessions and costs money; the orchestrator model is fixed so only effort varies):\n");
    console.log(`  cd plugins/factory
  claude plugin eval . --eval-dir ${SWEEP_DIR} --runs 3 --model opus --judge-model haiku \\
    --ablation none --scaffold --trust-plugin --allow-tools Bash Read Edit Write Glob Grep \\
    --max-cost-usd 10 --json ${SWEEP_DIR}/results/sweep.json\n`);
    console.log(`Then: node scripts/effort-sweep.mjs compare plugins/factory/${SWEEP_DIR}/results/sweep.json`);
  } else if (cmd === "compare") {
    const path = process.argv[3];
    if (!path) throw new Error("usage: effort-sweep.mjs compare <aggregate-result.json>");
    const rows = compare(JSON.parse(readFileSync(path, "utf8")));
    if (!rows.length) {
      console.error("No sweep cases (<case>--<arm>) found in that file. Open the HTML report instead.");
      process.exit(1);
    }
    const fmt = (v, d) => (v === null ? "?" : v.toFixed(d));
    console.log("case".padEnd(30) + "arm".padEnd(12) + "score".padStart(8) + "cost $".padStart(10));
    for (const r of rows.sort((x, y) => x.case.localeCompare(y.case) || x.arm.localeCompare(y.arm))) {
      console.log(r.case.padEnd(30) + r.arm.padEnd(12) + fmt(r.score, 2).padStart(8) + fmt(r.costUsd, 3).padStart(10));
    }
    console.log("\nCost is summed from every *usd* field the result has; '?' means it has none. Check it against the HTML report.");
  } else {
    console.error("usage: node scripts/effort-sweep.mjs prepare [--arms a,b] [--cases x,y] | compare <aggregate-result.json>");
    process.exit(2);
  }
}
