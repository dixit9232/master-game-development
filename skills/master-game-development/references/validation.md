# Evidence and release gates

At every gate record baseline, build or document revision, target, reproducible command, expected and observed results, regression coverage, budget, open risks and evidence paths. Define thresholds before observing results. Use the bundled gate.mjs to check a report against numeric limits and required observations. Run the real tests first and preserve logs. Never fabricate data to satisfy the validator.

| Gate | Required evidence and reasons to hold |
|---|---|
| research | Source audit, audience and comparable matrix, uncertainty and feasibility review. Check source freshness, budget range and riskiest assumption. For offline prototypes explicitly scope conclusions to hypotheses. |
| design | Trace each pillar to an interaction and test. Validate dependency graph, platform feasibility, rights, asset cost and runtime budgets. Recheck brief constraints. |
| prototype | Repeatable boot, decision, outcome and retry. Capture input, frame timing, failure paths and a play observation. Hold if the core promise remains untested. |
| slice | Representative final-quality segment, player feedback, accessibility and target-device profile. Replay prototype tests. Check cost per content unit against roadmap. |
| production | Complete scoped systems and content inventory, asset validation, migration tests, integration suites, stress and performance trends. Resolve critical placeholders. |
| qa | Clean reproducible candidate, full device and input matrix, regression, soak, save, localization, accessibility and security results. Hold for crashes, data loss, critical defects or missing required hardware coverage. |
| release | Verify packaged artifact digest, clean install, update and offline smoke, storefront accuracy, age and privacy review, license manifest, signing, support plan and rollback rehearsal. Distinguish prepared, submitted, approved and published. |
| live | Confirm authorized rollout, actual version, crash and service health, player impact, rollback thresholds and incident ownership. Rerun smoke after rollout. Keep blocked until operational evidence exists. |

## Measurement

Derive frame budget as 1000 divided by target Hz in milliseconds. Set explicit p95 and p99 frame thresholds, CPU/GPU limits, peak memory, startup, save time, download and network budgets per target. For example, a 60 Hz project may target p95 ≤ 16.67 ms and p99 ≤ 25 ms. Measure a release build on named hardware with warm-up, fixed route, repeat count, sample size and thermal state. Keep cold loads separate. Compare with the prior valid baseline. Investigate outliers and regressions even if averages pass. For planning gates measure relevant cost, time or scope bounds.

Recruit appropriate consenting players when authorized. Observe unprompted first play, comprehension, decision diversity, time to first success, retry choice and frustration. Separate observed behavior, player quotes, expert review and simulated play. Record sample limitations. Change one factor, replay and compare. Do not claim enjoyment from a bot run.

## Delivery and operations

Pin dependencies and toolchains. In CI build from a clean checkout, validate assets, lint, run unit and simulation tests, integration and save fixtures, packaged smoke and visual diffs with reviewed tolerances. Archive version, source revision, input manifest, artifact digest, logs and symbols. Protect signing credentials. Retest the exact signed build. For authorized publishing use the matching store integration and current official requirements. Keep external actions separate from local preparation.

Define minimal consent-aware events with purpose, schema, retention and deletion. Validate opt-out, deduplication and offline buffering. Monitor crash-free sessions, latency, progression bottlenecks, retention cohorts and purchase failures with denominators and date windows. Establish stop thresholds, staged rollout and backward-compatible rollback. On incident pause expansion, preserve evidence, mitigate, validate recovery and add a regression. Feed findings into prioritized patches with new build-specific gates.
