// Effort sweep: runs the same eval cases under several effort configurations
// ("arms") so their pass rate and cost can be compared before a default changes.
//
//   node scripts/effort-sweep.mjs prepare [--arms a,b] [--cases x,y]
//   node scripts/effort-sweep.mjs compare <aggregate-result.json>
//
// prepare copies each case into plugins/fabwright/evals-sweep/<case>--<arm>/ (git-ignored;
// earlier cases there are replaced, results/ is kept)
// and makes its scaffold write the arm's settings into .fabwright/config.json. It runs
// nothing and spends nothing: it prints the `claude plugin eval` command to run.
// compare reads the JSON that command writes and prints score and cost per case and arm.
// See ADR-0018 and docs/guide/testing.md.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PLUGIN = new URL("../plugins/fabwright/", import.meta.url).pathname;
const EVALS = join(PLUGIN, "evals");
export const SWEEP_DIR = "evals-sweep";
const OUT = join(PLUGIN, SWEEP_DIR);

// Arms: settings merged into the case's .fabwright/config.json.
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
  // One role kind at a time, first attempt only (no raise), to see what a level buys.
  "worker-low": { effort: { worker: { standard: "low" } }, execution: { raiseEffortOnRetry: false } },
  "worker-medium": { effort: { worker: { standard: "medium" } }, execution: { raiseEffortOnRetry: false } },
  "worker-high": { effort: { worker: { standard: "high" } }, execution: { raiseEffortOnRetry: false } },
  "design-low": { roles: { "design-worker": { effort: { quick: "low", standard: "low", full_spec: "low" } } } },
  "design-medium": { roles: { "design-worker": { effort: { quick: "medium", standard: "medium", full_spec: "medium" } } } },
};

// Cases where the orchestrator dispatches a subagent, so the effort settings apply.
export const DEFAULT_CASES = ["task-retry-with-feedback", "design-repo-image-note", "cron-next-run-standard"];
const SEP = "--";

function list(flag, fallback) {
  const i = process.argv.indexOf(flag);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1].split(",").map((s) => s.trim()).filter(Boolean) : fallback;
}

/** Shell lines that merge `settings` into .fabwright/config.json (creating it if needed). */
export function configBlock(arm, settings) {
  const json = JSON.stringify(settings);
  if (json.includes("'")) throw new Error(`arm ${arm}: settings must not contain a single quote`);
  return [
    "",
    `# effort-sweep arm ${arm}: merge its settings into .fabwright/config.json`,
    "mkdir -p .fabwright",
    `ARM_SETTINGS='${json}' node --input-type=module -e '`,
    `import { existsSync, readFileSync, writeFileSync } from "node:fs";`,
    `const p = ".fabwright/config.json";`,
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
  // Replace the generated cases, but keep results/ from earlier runs.
  mkdirSync(OUT, { recursive: true });
  for (const d of readdirSync(OUT)) if (d !== "results") rmSync(join(OUT, d), { recursive: true, force: true });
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

/**
 * Rows of { case, arm, runs, scored, errors, score, passRate, costUsd } from the JSON
 * `claude plugin eval --json` writes (schemaVersion 1: cases[].arms.with[] runs).
 * Runs that ended on an error are left out of score and cost, so an API or usage-limit
 * failure does not read as a lower score.
 */
export function compare(result) {
  const rows = [];
  for (const c of result.cases ?? []) {
    const at = (c.name ?? "").lastIndexOf(SEP);
    if (at < 0) continue;
    const runs = c.arms?.with ?? [];
    const ok = runs.filter((r) => !r.error);
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    rows.push({
      case: c.name.slice(0, at),
      arm: c.name.slice(at + SEP.length),
      runs: runs.length,
      errors: runs.length - ok.length,
      score: mean(ok.map((r) => r.score)),
      passRate: mean(ok.map((r) => (r.score === 1 ? 1 : 0))),
      costUsd: mean(ok.map((r) => r.costUsd ?? 0)),
      turns: mean(ok.map((r) => r.turns ?? 0)),
    });
  }
  return rows;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  const cmd = process.argv[2];
  if (cmd === "prepare") {
    const arms = list("--arms", ["baseline", "proposed"]);
    const made = prepare(arms, list("--cases", DEFAULT_CASES));
    console.log(`Prepared ${made.length} cases in plugins/fabwright/${SWEEP_DIR}/:\n  ${made.join("\n  ")}\n`);
    console.log("Run them (this starts real sessions and costs money; the orchestrator model is fixed so only effort varies):\n");
    console.log(`  cd plugins/fabwright
  claude plugin eval . --eval-dir ${SWEEP_DIR} --runs 3 --model opus --judge-model haiku \\
    --ablation none --scaffold --trust-plugin --allow-tools Bash Read Edit Write Glob Grep \\
    --max-cost-usd 10 --json ${SWEEP_DIR}/results/sweep.json\n`);
    console.log(`Then: node scripts/effort-sweep.mjs compare plugins/fabwright/${SWEEP_DIR}/results/sweep.json`);
  } else if (cmd === "compare") {
    const path = process.argv[3];
    if (!path) throw new Error("usage: effort-sweep.mjs compare <aggregate-result.json>");
    const rows = compare(JSON.parse(readFileSync(path, "utf8")));
    if (!rows.length) {
      console.error("No sweep cases (<case>--<arm>) found in that file. Open the HTML report instead.");
      process.exit(1);
    }
    const fmt = (v, d) => (v === null ? "-" : v.toFixed(d));
    console.log("case".padEnd(28) + "arm".padEnd(10) + "ok/runs".padStart(8) + "score".padStart(7) + "pass".padStart(6) + "$/run".padStart(8) + "turns".padStart(7));
    for (const r of rows.sort((x, y) => x.case.localeCompare(y.case) || x.arm.localeCompare(y.arm))) {
      console.log(r.case.padEnd(28) + r.arm.padEnd(10) + `${r.runs - r.errors}/${r.runs}`.padStart(8) +
        fmt(r.score, 2).padStart(7) + fmt(r.passRate, 2).padStart(6) + fmt(r.costUsd, 3).padStart(8) + fmt(r.turns, 0).padStart(7));
    }
    if (rows.some((r) => r.errors)) console.log("\nRuns that ended on an error (see their `error` field) are left out of score and cost. Re-run those cases.");
  } else {
    console.error("usage: node scripts/effort-sweep.mjs prepare [--arms a,b] [--cases x,y] | compare <aggregate-result.json>");
    process.exit(2);
  }
}
