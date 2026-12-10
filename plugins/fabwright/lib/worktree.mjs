// Linked git worktrees (`claude --worktree`, `git worktree add`) usually sit
// inside the main checkout, at .claude/worktrees/<name>/. Searches for the
// Fabwright root walk up from the cwd, so they must stop at a worktree's root:
// otherwise a worktree whose base commit lacks .fabwright/ would use the main
// checkout's workflows while its code changes in the worktree.

import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";

/**
 * True when `dir` is the root of a linked worktree: its `.git` is a file
 * naming a git dir that holds `commondir`. A main checkout has a `.git`
 * directory, and a submodule's git dir (under `.git/modules/`) has no
 * `commondir`, even when the submodule's path contains `worktrees/`.
 */
export function isLinkedWorktreeRoot(dir) {
  const dotGit = join(dir, ".git");
  try {
    if (!statSync(dotGit).isFile()) return false;
    const m = /^gitdir:\s*(.+?)\s*$/m.exec(readFileSync(dotGit, "utf8"));
    return Boolean(m) && existsSync(join(resolve(dir, m[1]), "commondir"));
  } catch {
    return false;
  }
}

/** Root of the linked worktree that holds `start`, or null. */
export function linkedWorktreeRoot(start) {
  for (let dir = resolve(start); ; dir = dirname(dir)) {
    if (isLinkedWorktreeRoot(dir)) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/**
 * Whether a search that started at `start` may fall back to `projectDir`
 * ($CLAUDE_PROJECT_DIR). In a worktree session that variable still names the
 * main checkout, so the fallback is refused when it lies outside the
 * worktree that holds `start`.
 */
export function mayFallBackTo(projectDir, start) {
  const wt = linkedWorktreeRoot(start);
  if (!wt) return true;
  const rel = relative(wt, resolve(projectDir));
  return !rel.startsWith("..") && !isAbsolute(rel);
}
