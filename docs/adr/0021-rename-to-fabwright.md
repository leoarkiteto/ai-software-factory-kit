---
status: accepted
---
# Rename the kit to Fabwright, with a guided migration

The kit was called "AI Software Factory Kit", its plugin `factory` and its state directory `.factory/`. The name had three problems:
- it was long and generic, so it did not stick and was hard to search for;
- the install command repeated itself: `factory@ai-software-factory-kit`;
- "kit" described nothing.

## Decision

- **Name.** The repository, marketplace and plugin are all **Fabwright** (`fabwright@fabwright`). "Fab" comes from *fabricate* and "wright" means a maker, as in *shipwright*. The software-factory idea stays as a metaphor.
- **Identifiers.** Commands become `/fabwright:*`, agents `fabwright:*`, and the CLIs `fabwright-state` and `fabwright-install`. State moves to `.fabwright/`, the rules file to `.claude/rules/fabwright-workflow.md`, the block markers to `fabwright:begin`, and the permission rules to `Bash(fabwright-state *)` and `Edit(/.fabwright/**)`.
- **Vocabulary.** Two lean-manufacturing terms are used in documentation and messages, never as identifiers. The **takt** is the mode the rubric picks: the pace of the request. The **andon** is the guard hooks, whose denials start with `Fabwright andon:`.
- **Migration.** `fabwright-install migrate` moves `.factory/` to `.fabwright/` and rewrites the old names inside it. It also removes the legacy integration pieces the user has not edited, which `init` then installs again. It uses the same plan, hash and approval steps as every other installer write (`docs/contracts/installation.md` §4). `plan` refuses while `.factory/` is still there, so the two layouts never exist side by side.
- **History.** ADRs 0001–0020, `docs/research/`, `docs/implementation-prompt.md` and the older sections of `docs/final-report.md` keep the old names: they record what was true when they were written.

## Consequences

- Breaking for existing users: they reinstall the plugin under the new name and run `/fabwright:init` once per repository. Paused workflows survive the migration.
- The migration code and the legacy session hint stay until 1.0, then go.
- The old GitHub URL redirects to the renamed repository. Shared `enabledPlugins` and `extraKnownMarketplaces` entries must be edited by hand.

## Considered Options

- **Keep the name.** Rejected for the reasons above.
- **Takt or Andon as the product name.** Rejected: both are already used by AI-agent tools that do similar things (`nrslib/takt`, `andon-for-llm-agents`). They are kept as internal terms only.
- **A Portuguese name (Canteiro, Prumo).** Rejected: harder to adopt for an English-speaking audience.
- **A name from a film or book series (Star Wars, Dune, Foundation).** Rejected: trademark risk, the good names are taken, and searches would return the franchise.
- **Plain English words (Slipway, Shopfloor, Jig, Forge, Millwright).** Most were already used by tools in the same niche, and the free ones were generic nouns that are hard to search for.
- **Rename without a migration, with manual steps only.** Rejected: the receipt-based installer can do it safely, and a manual move would leave stale paths in paused workflows.
