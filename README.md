# Master Game Development

A single project skill for game development agents. Start with a pitch, resume a production build or investigate one failing mechanic. The agent selects relevant guides and tools. A dependency-free Node runner records decisions, tracks prerequisites and invalidates changed evidence.

## Install in a project

Run from your game’s root with Node.js 18+ and npm.

```sh
npx --yes github:dixit9232/master-game-development init --ai codex
```

Replace `codex` with `claude`, `cursor`, `copilot`, `gemini` or `all`. The installer writes to the corresponding project skills directory under .agents, .claude, .cursor, .github or .gemini. Existing copies are preserved. To upgrade, review and move the old skill folder aside first. Your checkpoints live separately. Restart or refresh skill discovery in your agent. Host versions differ in automatic activation.

Alternatively use the Agent Skills CLI.

```sh
npx skills add dixit9232/master-game-development --skill master-game-development -a codex -y
```

## Start a game

> Build a browser game about steering a lighthouse beam to guide lost ships. Keep a run under five minutes, support touch and keyboard, and make the weather change how players navigate.

The skill directs the agent to research the opportunity, document assumptions, produce a brief and designs, prove the loop, build a representative slice, implement the game and verify it. A narrow task stays narrow. If automatic discovery is unavailable, explicitly ask the agent to use master-game-development or point to its SKILL.md.

## Inspect or resume

For the default install, run these commands from the game root after the agent initializes the ledger.

```sh
node .agents/skills/master-game-development/scripts/studio.mjs status
node .agents/skills/master-game-development/scripts/studio.mjs show
```

Ask the next agent to resume from the latest valid checkpoint. Transfer .game-studio/history with the source, build manifests, evidence and assets using trusted storage. Never publish private research, access tokens or player data. See the [workflow and report schema](skills/master-game-development/references/workflow.md) for manual operation, concurrent updates and recovery.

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

Run `npm test` in a repository checkout. Extend profile triggers in scripts/studio.mjs inside the skill, add matching reference sections and cover new behavior in test/studio.test.mjs.
