---
status: accepted
---
# Give workers and reviewers their contract at SubagentStart

Every worker and reviewer used to begin by running `factory-state guide agents/worker-contract` (or `reviewer-contract`). That cost one tool call per subagent, and it relied on the model obeying the first line of its prompt before anything else. A subagent that skipped it worked without the scope, tool and report rules.

Claude Code's `SubagentStart` hook can return `additionalContext`, which Claude Code adds to the subagent's context as a system message before its first prompt. The plugin now uses it (docs/contracts/hooks.md §5):

- **Same text.** The hook reads the contract file the guide serves, so there is one source.
- **Routed by config.** Workers and reviewers found through `config.roles` get their contract. Researchers keep theirs in their prompt.
- **Fallback kept.** The agent prompts run `factory-state guide` only when the contract is not in context, so the hook can be off (`hooks.contractInjection`), fail open (ADR-0011) or be absent outside a workflow.
- **Size bound.** Over 10,000 characters Claude Code would pass only a file path and a preview, so a test keeps each contract well below it.

## Considered Options

- Inline the contract in each agent file. Rejected: six copies to keep in step, and `${CLAUDE_PLUGIN_ROOT}` substitution does not include files.
- Preload a skill through the agent's `skills` frontmatter. Rejected: the contract would become a skill visible in the plugin's skill list, and it is not something a user invokes.
- Inject the task brief as well. Not possible: the hook input carries the agent type but not the prompt.
