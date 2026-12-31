# Persistent workflow

For a new project follow [managed planning and evidence](management.md). Existing v1 and v2 ledgers remain readable. Use `S next` and its returned action on older projects. Older tasks use the compatibility commands below. New managed tasks, including feature additions, use step and a generated template. Keep the same history directory. The recovery protocol applies to both.

## Legacy task commands

Use one ledger per project root. S denotes the bundled script in SKILL.md. Commands take literal arguments. Replace example names with project inputs.

```sh
S status
S show
S note decision "D04 | mobile first | low memory | revisit after device trace"
S add migration qa production "Upgrade v2 saves without inventory loss"
S add reconnect qa production "Restore party after reconnect"
S start migration
S check migration src/save.ts tests/save.ts -- npm test
S pass migration docs/evidence/migration.md
S block reconnect "Device offline. Reserve two devices and repeat run R3"
S note handoff "migration verified | reconnect blocked | next run R3 | docs/qa.md"
S reopen migration
```

A new task becomes a prerequisite of the named gate. The third argument lists comma-separated task IDs or - for none. Add a parent before its children. Example hierarchy is qa → migration → inventory. Use lowercase IDs. Start a blocked task to retry. Start a running task again only to discard its previous check. Check runs one reviewed executable with arguments, no shell, up to 30 minutes. Use a project test script to aggregate suites. On Windows use node with a script path for npm wrappers. Check without file arguments omits the -- separator. Prefer listing stable source, test, lock and build-manifest inputs. Hashing reads each file into memory, so track a small verified digest manifest for large assets. Keep secrets out of command arguments, notes and evidence.

A failed check persists its exit code and cannot pass. For every built-in milestone pass requires the JSON gate report below as its first file. Only legacy custom tasks accept ordinary evidence. Pass binds nonempty project files to a successful check. Include the gate report, tested build digest and relevant outputs. Commands enforce sequencing, file integrity and exit codes. The agent must assess relevance, report contents and review quality. For documentation gates run a concrete validator for required sections, broken references, missing decisions and unresolved assumptions. For manual gates also validate the recorded observations against thresholds. Never use a no-op command. Do not rewrite earlier evidence files during unrelated tasks.

Status reports computed stale work and dependents when tracked files change. Show provides the full state. Untracked edits, newly added sources, remote settings and toolchain changes require manual comparison. Record a build manifest and compare before every resume. Keep stable design contracts separate from evolving implementation. Reopen from the first impacted decision, retaining unrelated valid branches.

## Recovery protocol

Snapshots are versioned JSON in .game-studio/history. Each mutation writes and syncs a temporary file then publishes a numbered hard link. Concurrent writers targeting one revision fail on conflict. Refresh and reconcile before retry. Use a filesystem with hard links. Latest valid checksum wins. If recovered is true, inspect missing actions and side effects before continuing. Preserve damaged revisions. If all fail, restore a trusted backup. Checksums detect accidental damage only. Back up history, evidence, source and asset versions together in approved private storage. Exclude confidential records from public repositories. Checkpoints preserve workflow state, not unsaved files, engine memory or a terminated process.

Before long work record a handoff note containing task, current build, last safe operation, pending action and proof path. After interruption inspect outputs first, then rerun only incomplete or invalid checks. Workers return task ID, base revision, changed paths, test result, blocker and next action. The coordinator resolves conflicts and records the integrated result.

Manual fallback uses numbered immutable JSON files, written via temporary file then rename. Validate and retain the previous revision. Keep these fields per task and maintain an index of current IDs.

```json
{"revision":3,"goal":"Co-op dungeon","build":"candidate-4","task":"migration","depends":["production"],"status":"blocked","inputs":["save/v2"],"outputs":[],"checks":[{"command":"upgrade-test","exit":1,"report":"qa/run4.md"}],"decision":"retain backup","risk":"inventory loss","next":"reproduce seed 42","owner":"integration"}
```

Use notes for short pointers to research, assumptions, issue IDs and decisions. Keep large logs outside the ledger. At context limits carry only the goal, constraints, active IDs, changed contracts, unresolved failures, artifact references and next command.

## Gate report

Write one report per task. Use the schema below with real values from the current run. List every required check and budget, including regressions. Keep raw evidence separate. The validator checks declared outcomes, proof existence and numeric bounds. It does not generate measurements or establish test completeness.

```json
{
  "task":"prototype","revision":"sample-01","target":"example test device",
  "command":"npm run replay","regression":"boot and restart replayed",
  "review":"example only, replace with direct observations",
  "blockers":[],
  "checks":[{"name":"restart","expected":"initial score","observed":"score reset to zero","pass":true,"proof":"qa/replay.log"}],
  "metrics":[{"name":"p95 frame","unit":"ms","actual":15.2,"max":16.67}]
}
```

After real tests run `S check prototype qa/report.json qa/replay.log -- node <skill-directory>/scripts/gate.mjs prototype qa/report.json` then `S pass prototype qa/report.json qa/replay.log`. Include additional stable input paths before --. Use the same pattern for other gates. Only mark pass after substantive review.

## Legacy specialist assignments

An existing v1 ledger remains readable. Start a ready task with a compact focus if its title is too broad. Start returns the procedures and writes the selection to tasks[ID].assignment. Brief is read-only and uses the stored IDs even if local project detection later changes. For older running tasks without an assignment it computes a recommendation. Note the selected IDs before proceeding. Check current files and versions again on resume. Reopen the affected task when its implementation contracts change.

```sh
S route "Unity gamepad navigation"
S add focus qa production "Unity UI gamepad navigation"
S start focus
S brief focus
S note routing "focus | unity-mcp-ui-layout via native editor | bridge unavailable"
```

Use the actual task report to distinguish assigned, applied, substituted and blocked work. For example, a menu test can list the selected UI skill, the observed focus sequence, platform and build, capture path, missed controls and next fix. Supplying a guide does not constitute a successful test. Preserve the full evidence files when transferring projects.

## Choosing and resuming legacy work

Run `S next` to inspect the next action. It favors a ready running task, then stale work, then pending work. For equally ready candidates the number of downstream tasks breaks ties. This is a scheduling hint. Check priority, budget and actual changes first. If no task is available, review blocked IDs and the complete flag. Do not reopen a finished gate just to produce work.

Start and brief return at most five procedures at once. Check the reasons and deferred IDs. For example, use `S brief movement 2` to inspect matches six through ten of an existing movement task. The command reads that task’s saved assignment. Turn any distinct outstanding feature into its own task. A reference path points to a document under the skill folder and conveys no permission to run setup steps.
