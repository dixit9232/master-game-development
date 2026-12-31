# Master Game Development

One master skill manages **494 specialist workflows across 12 disciplines**. [Browse the complete coverage matrix](COVERAGE.md). Start with a pitch, resume a production build or investigate one failing mechanic. The agent selects relevant guides and tools. A dependency-free Node runner records decisions, tracks prerequisites and invalidates changed evidence.

## Install or upgrade

Run from the game project root with Node.js 18+, npm and Git.

```sh
npx --yes github:dixit9232/master-game-development init --ai all
```

For a single host, replace `all` with `codex`, `claude`, `cursor`, `copilot` or `gemini`. Each host gets the **entire** library in its project skill directory under `.agents`, `.claude`, `.cursor`, `.github` or `.gemini`. The default is Codex. Reload your agent’s skill discovery after installation. Host versions differ in automatic activation.

The command upgrades unchanged files from v1, preserves extra files, and reports locally modified files it skipped. Review any conflicts, especially a modified master or runner. Game checkpoints live separately. For reproducible installs append `#<reviewed-commit>` to the GitHub package specifier.

### What gets installed

- One [master](skills/master-game-development/SKILL.md) with a dependency-free router, checkpoint runner and evidence validator.
- One task-specific `specialists/<directory-id>/SKILL.md` for every entry in the original 294-row directory and [200 additions](RESEARCH.md). These are local implementations, including adapter instructions for editor bridges. Keeping them within the master lets it load only the relevant procedures. The twelve directory groups describe disciplines, while the eight production milestones describe when work is checked.
- **1,073 pinned documents from 118 repositories** (1,048 skill guides and 25 PixiJS reference pages) supporting 320 of those entries, with [source paths, hashes and licenses](skills/master-game-development/library/lock.json). Suites may contribute multiple guides, and some entries share them. The other 174 entries use locally written procedures only. Directory descriptions and upstream version or verification claims are historical metadata.
- No third-party setup scripts, editor plugins, MCP servers, engines, paid APIs, accounts or credentials are provisioned. The agent checks the environment before using a live integration and records unavailable capabilities. Security workflows focus on defensive assurance. A local procedure does not guarantee parity with every upstream feature.

## Start a game

> Build a browser game about steering a lighthouse beam to guide lost ships. Keep a run under five minutes, support touch and keyboard, and make the weather change how players navigate.

The skill directs the agent to research the opportunity, document assumptions, produce a brief and designs, prove the loop, build a representative slice, implement the game and verify it. A narrow task stays narrow. If automatic discovery is unavailable, explicitly ask the agent to use master-game-development or point to its SKILL.md.

## How the master selects work

The agent starts each ready task with its objective. For example, a Unity co-op tower defense request with save slots and navigation gets separate specialists for waves, persistence, multiplayer and pathfinding. Each selection has a reason, and additional matches are saved for later pages. The router checks common exclusions and prioritizes engine-specific matches over generic alternatives. The script ranks the phase, task terms, project markers and engine, persists up to five selected IDs and returns their procedures. It reads only the needed guides. The agent handles tooling, applies the procedures and records outcomes in gate evidence. Routing is heuristic and should be checked against project constraints. A specific ID resolves exactly.

These optional commands inspect the library from a project with a Codex or all-host install. No initialization is required for lookups.

```sh
node .agents/skills/master-game-development/scripts/studio.mjs route "Godot multiplayer save migration"
node .agents/skills/master-game-development/scripts/studio.mjs catalog "blender"
node .agents/skills/master-game-development/scripts/studio.mjs read godot-multiplayer
node .agents/skills/master-game-development/scripts/studio.mjs guides godotprompter animation
```

## Inspect or resume

For the default install, run these commands from the game root after the agent initializes the ledger.

```sh
node .agents/skills/master-game-development/scripts/studio.mjs next
node .agents/skills/master-game-development/scripts/studio.mjs status
node .agents/skills/master-game-development/scripts/studio.mjs show
```

The read-only `next` command prioritizes running, then stale, then pending tasks whose prerequisites have passed. Within a group it favors work with the most downstream dependencies. It lists blockers and never starts work by itself. To load additional saved matches for a running task, use `brief TASK 2` with its ID. Ask the next agent to resume from the latest valid checkpoint. Transfer .game-studio/history with the source, build manifests, evidence and assets using trusted storage. Never publish private research, access tokens or player data. See the [workflow and report schema](skills/master-game-development/references/workflow.md) for manual operation, concurrent updates and recovery.

## How the skill works

| Component | Responsibility |
|---|---|
| [Router](skills/master-game-development/SKILL.md) | Interpret goals, inspect available tools and load relevant guides |
| [Discovery](skills/master-game-development/references/discovery.md) | Audience, feasibility, commercial assumptions, GDD, TDD and roadmap |
| [Implementation](skills/master-game-development/references/implementation.md) | Playable increments, physics, AI, saves, procedural content and debugging |
| [Profiles](skills/master-game-development/references/profiles.md) | Adapt for hardware, genre, multiplayer, scale and economy |
| [Experience](skills/master-game-development/references/experience.md) | Visual pipelines, narrative, animation, UI, accessibility and sound |
| [Validation](skills/master-game-development/references/validation.md) | Performance, regression, player studies, release and live operations |

For each of eight milestones, pass requires verified dependencies, a successful check, a JSON report as the first evidence file, measured bounds, passing observations, proof files and no declared blockers. Custom subtasks can use ordinary evidence files. Changes to tracked files invalidate dependent work. A report can still omit a relevant test or contain incorrect observations. Review the underlying evidence.

## Limits and development

The host agent performs research, engineering, playtesting coordination and tool selection during an active session. The runner cannot start a new session, replace an engine or certify store compliance. Hardware, SDKs, research access, licenses, player feedback and publishing rights must be available when needed. Checkpoints restore recorded workflow state only. The runner executes explicitly supplied commands with your permissions. Review them before use.

## Maintaining the catalog

[Directory metadata](tools/directory.json) contains the 294 records in source order. [Workflows](tools/workflows.txt) pairs each ID with routing terms and an individual procedure. [Expansion data](tools/expansion.json) stores the extra workflows. [Research](RESEARCH.md) reports public release downloads and skills.sh installs separately. Edit these inputs, extend engine or task rules in [router.mjs](skills/master-game-development/scripts/router.mjs) and run `npm run build` and `npm test`. To compare against the original upload run `node tools/check-html.mjs "/path/to/Pasted text.txt"` from a checkout. The comparison parses data without executing the page. The nine marketplace listings, risk notes and ecosystem gaps are separate from the SKILLS array.
