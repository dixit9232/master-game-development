# Compose applicable profiles

Use platform, genre, scale and visual profiles together. Resolve conflicting budgets on the weakest supported device. Record exclusions. For unfamiliar formats isolate the novel input, display or runtime behind an adapter and test it on hardware before scaling content.

| Profile | Production choices and required probes |
|---|---|
| Web | Bound initial transfer, lazy-load levels, handle audio unlock, resize, high DPI, pointer capture, suspended tabs, storage limits and graphics context loss. Cold and warm load across target browsers. |
| Mobile | Safe areas, thumb reach, touch cancellation, OS interruptions, offline behavior, battery and thermal soak. Check low memory termination, restore, orientation and store-specific purchase recovery. |
| PC | Keyboard, controller hot swap, rebinding, window modes, ultrawide, graphics presets, frame pacing, multiple monitors and clean install on minimum spec. |
| Console | Confirm licensed SDK and hardware access. Validate suspend, user switching, controller disconnect, save quotas, sign-in and current private certification rules. Mark certification blocked without official evidence. |
| XR | Match headset refresh budget. Validate tracking loss, comfort modes, recenter, seated play, readable depth, reach and physical boundaries. For AR add permission denial, anchor drift, occlusion and relocalization. |
| Casual and hyper-casual | Test immediate comprehension without instructions, short sessions, one-handed retry, escalating variation and ad-free continuity. |
| Platformer, action, racing | Measure input-to-motion and collision fairness, camera lookahead, readable hazards, recovery and ghost replay drift. |
| Puzzle and strategy | Validate solvability, undo, information visibility, decision time, dominant strategies, stalemates and AI turn budgets. |
| Simulation and sandbox | Partition simulation by activity. Check conservation invariants, fast-forward, long-run economy drift, editing undo and persistence of player changes. |
| RPG and narrative | Validate quest graphs, conditional dialogue, party changes, build diversity, loot distribution, progression locks and branching save states. |
| Open world | Stream cells with hysteresis, origin management, LOD and persistent deltas. Test rapid traversal, teleport, boundary combat and revisits under memory pressure. |
| Indie to AA/AAA | For solo teams use few dependencies and one reproducible build. For larger teams partition ownership, version interfaces, track asset throughput, automate import checks, run integration builds and maintain release branches and dependency escalation paths. |

## Multiplayer, persistent worlds and economies

Choose local, peer-hosted, dedicated or asynchronous play by fairness, cost and latency. Assign server ownership of competitive outcomes, currency and inventory. Validate commands, permissions, bounds and rates. Version protocols. Use prediction and reconciliation for responsive local motion, interpolation for remote actors, or deterministic rollback for suitable simulations. Budget tick time and bytes per player. Exercise late join, packet loss, jitter, duplication, out-of-order events, reconnect, host loss and version mismatch with controlled test infrastructure.

For MMORPGs define shard, instance and transfer ownership, durable event IDs, idempotent grants, transactional trades, audit trails and reconciliation. Model peak concurrency and hosting cost. Stage synthetic loads in authorized environments, test hot zones, queue time, service degradation, backup restore and region failure. Include moderation, reporting, blocking and support escalation. Never infer production capacity from a two-client test.

For purchases verify receipts through trusted platform services, handle pending, duplicate, restore and refund events. Test offline and interrupted transactions in sandbox. Explain prices and odds where applicable. Review age rules, consent and regional restrictions. Keep essential controls and safety features independent of spending.
