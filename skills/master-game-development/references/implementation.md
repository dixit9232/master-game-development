# Runtime and content engineering

## Build playable increments

Start with one input, one meaningful decision, one consequence and a fast retry. Instrument time to first control, action latency, failure cause and restart time. Change one hypothesis per iteration. Compare two tuning sets under the same seed and representative players. Freeze the winning parameters in versioned data. A slice must include boot, onboarding, representative challenge, reward, failure, recovery, final-quality presentation and persistence where relevant. Measure content throughput before multiplying levels.

## Systems

- Separate platform adapters, simulation, presentation and persistence at actual change boundaries. Keep one authoritative writer per state. Model boot, loading, play, pause, results and restart transitions explicitly. Dispose timers, subscriptions and pooled objects on exit. Test repeated scene entry and interrupted loading.
- Sample actions through remappable input maps. Buffer short actions, distinguish held and edge events and clear stuck input on focus loss. Simulate physics on a bounded fixed step with interpolation. Test 30/60/120 Hz rendering, long frames, slopes, thin colliders, high speed, tunneling and moving platforms. Tune acceleration, forgiveness and camera damping against response traces.
- Use simple state machines for small NPC sets, behavior trees for hierarchical decisions or utility scores for competing needs. Separate sensing, decision, navigation and action. Budget updates by distance. Visualize perception, path cost and transitions. Test blocked goals, unreachable players, unfair knowledge, animation interruption and crowd congestion.
- Design levels as teach, practice, vary, combine, release. Graybox routes and sightlines before dressing. Measure deaths by location, backtracking and optional routes. Give enemies readable anticipation, commitment and recovery. Check spawn safety, checkpoints and soft locks.
- Use stable content IDs and validated schemas. Separate named random streams for generation, loot and visuals. Store seed and generator version. Property-test connectivity, solvability, resource bounds, spawn distances and termination across seeds. Save failing seeds as fixtures. Cap retries and supply a valid fallback.
- Version saves. Validate bounds and references, write temporary data, verify it, preserve the previous valid copy then replace atomically where supported. Test disk full, interruption, corruption, older versions, cloud conflicts and downgrade. Preserve both conflicting copies until resolution. Keep secrets in platform storage.
- Profile before optimization. Capture CPU main/render threads, GPU passes, draw calls, overdraw, allocation spikes, streaming stalls, memory high-water and load times. Reduce the measured bottleneck with batching, LOD, culling, pooling or scheduling. Reprofile identical inputs and inspect image quality.

## Tool selection

Inspect package scripts and pinned versions before running commands. Prefer local dependencies. For web use existing build scripts and browser automation with fixed seeds, input and viewport captures. For Godot check headless import, project smoke scenes and export presets. For Unity use the installed editor's EditMode and PlayMode suites, player builds and profiler. For Unreal use Automation Tests, cooked builds and Insights. For custom engines run native unit tests, sanitizers where supported, replay harness and packaged executable. Verify actual command flags against installed versions. Headless checks require complementary rendered and device tests.

For a bug, record minimal repro, expected/observed, build, input sequence, seed and environment. Add a failing regression, isolate the smallest responsible subsystem, fix the cause and rerun adjacent transitions. Track residual risk and recovery. Keep generated outputs separate from authoring sources.
