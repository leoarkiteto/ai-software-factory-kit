// fabwright-state run-validation (ADR-0026): runs the validation commands
// recorded when the workflow started, records each result with the hash of
// the working tree it ran on, and skips a kind that already passed on the
// same tree. The orchestrator used to run and record each kind in separate
// calls; this is one call per set.

import { createHash } from "node:crypto";
import { spawnSync, execFileSync } from "node:child_process";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** The commands a workflow may run: configured (non-null) kinds only. */
export function snapshotCommands(config) {
  const out = {};
  for (const [kind, cmd] of Object.entries(config?.validation?.commands ?? {})) {
    if (typeof cmd === "string" && cmd.trim()) out[kind] = cmd;
  }
  return out;
}

/** Kinds whose command changed in the config since the workflow recorded them. */
export function commandDrift(recorded, config) {
  const now = snapshotCommands(config);
  const kinds = new Set([...Object.keys(recorded ?? {}), ...Object.keys(now)]);
  return [...kinds].filter((k) => (recorded ?? {})[k] !== now[k]).sort();
}

/**
 * Which kinds to run and which to skip, in order. Pure.
 * - kinds: the kinds asked for, in order;
 * - commands: kind -> command (the workflow's recorded commands);
 * - latest: kind -> the latest recorded result for that kind;
 * - treeHash: the current working tree's hash.
 * A kind is skipped when its latest result passed with the same command on
 * the same tree, or recorded as not configured when it has no command.
 */
export function planValidationRun({ kinds, commands, latest, treeHash }) {
  return kinds.map((kind) => {
    const command = commands[kind];
    if (!command) return { kind, action: "not_configured" };
    const last = latest[kind];
    if (treeHash && last && last.status === "passed" && last.command === command && last.treeHash === treeHash) {
      return { kind, command, action: "reuse", at: last.at };
    }
    return { kind, command, action: "run" };
  });
}

/** Latest recorded result per kind. */
export function latestByKind(validation) {
  const out = {};
  for (const v of validation ?? []) if (v.kind) out[v.kind] = v;
  return out;
}

const git = (root, args, opts = {}) => execFileSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "ignore"], maxBuffer: 256 * 1024 * 1024, ...opts });

/**
 * A hash of the working tree's content outside .fabwright/: HEAD, the diff
 * against HEAD (tracked files) and the untracked files that are not ignored.
 * Returns null outside git or without a commit.
 */
export function treeFingerprint(root) {
  try {
    const h = createHash("sha256");
    h.update(git(root, ["rev-parse", "HEAD"]));
    h.update(git(root, ["diff", "HEAD", "--binary", "--no-ext-diff", "--", ".", ":(exclude).fabwright"]));
    const untracked = git(root, ["ls-files", "--others", "--exclude-standard", "-z", "--", ".", ":(exclude).fabwright"]).toString("utf8").split("\0").filter(Boolean).sort();
    for (const rel of untracked) {
      h.update(`\0${rel}\0`);
      try {
        if (statSync(join(root, rel)).isFile()) h.update(readFileSync(join(root, rel)));
      } catch {
        h.update("(unreadable)");
      }
    }
    return h.digest("hex").slice(0, 16);
  } catch {
    return null;
  }
}

// Folders where end-to-end runners write reports, traces and screenshots.
export const E2E_EVIDENCE = ["playwright-report", "e2e-report", "test-results", "blob-report", "cypress/screenshots", "cypress/videos"];

/** Evidence folders under `root` that the run started at `since` (ms) wrote: the folder or a direct child changed. */
export function freshEvidence(root, since, candidates = E2E_EVIDENCE) {
  const changed = (p) => {
    try {
      const st = statSync(p);
      if (st.mtimeMs >= since) return true;
      return st.isDirectory() && readdirSync(p).some((n) => statSync(join(p, n)).mtimeMs >= since);
    } catch {
      return false;
    }
  };
  return candidates.filter((rel) => changed(join(root, rel)));
}

/** The last `lines` lines of `text`, at most `chars` characters. */
export function tail(text, lines = 15, chars = 1500) {
  const t = String(text ?? "").trim().split("\n").slice(-lines).join("\n");
  return t.length > chars ? `…${t.slice(-chars)}` : t;
}

/** Run one shell command from the repository root. */
export function runShell(command, { root, timeoutSeconds, env }) {
  const started = Date.now();
  const r = spawnSync(command, {
    cwd: root,
    shell: true,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: timeoutSeconds * 1000,
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, ...env },
  });
  const timedOut = r.error?.code === "ETIMEDOUT" || r.signal === "SIGTERM";
  const output = [r.stdout, r.stderr].filter((s) => s && s.trim()).join("\n");
  return { exitCode: typeof r.status === "number" ? r.status : null, timedOut, output, durationMs: Date.now() - started };
}
