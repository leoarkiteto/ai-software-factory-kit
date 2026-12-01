// Linked git worktrees (`claude --worktree`, `git worktree add`) usually sit
// inside the main checkout, at .claude/worktrees/<name>/. Searches for the
// Factory root walk up from the cwd, so they must stop at a worktree's root:
// otherwise a worktree whose base commit lacks .factory/ would use the main
// checkout's workflows while its code changes in the worktree.

import { readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

/**
 * True when `dir` is the root of a linked worktree: its `.git` is a file
 * pointing into `<repo>/.git/worktrees/<name>`. A main checkout has a `.git`
 * directory, and a submodule's `.git` file points into `.git/modules/`.
 */
export function isLinkedWorktreeRoot(dir) {
  const dotGit = join(dir, ".git");
  try {
    if (!statSync(dotGit).isFile()) return false;
    return /^gitdir:.*[\\/]worktrees[\\/][^\\/]+[\\/]?\s*$/m.test(readFileSync(dotGit, "utf8"));
  } catch {
    return false;
  }
}

/** True when `start` is at or below the root of a linked worktree. */
export function insideLinkedWorktree(start) {
  for (let dir = resolve(start); ; dir = dirname(dir)) {
    if (isLinkedWorktreeRoot(dir)) return true;
    if (dirname(dir) === dir) return false;
  }
}
