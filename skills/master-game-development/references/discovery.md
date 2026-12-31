# Discovery and production design

Scale the depth to investment risk. For a small game, keep one indexed document with the sections below. For a large production, split by owner and link shared definitions. Preserve the original pitch verbatim. Label every material claim observed, inferred, assumed or unknown.

## Discovery sprint

1. Define the decision this research must change. Identify target segments by motivation, skill, access needs, hardware, region, buying behavior and typical session. State the player's unmet need and competing uses of their time.
2. With available search and storefront tools sample direct, adjacent and underperforming titles. For a commercial study aim for at least three direct comparisons and a counterexample. Record source URL, date accessed, release date, platform, region, price, model, first-session hook, repeat loop, update cadence, visible traction signal and limitations. Compare equivalent launch windows. Distinguish sales disclosures from review counts and estimates.
3. Sample recent and older positive and negative reviews. Group recurring friction, return motivations, abandonment points and accessibility requests. Record sample size and selection bias. Triangulate trends with dated platform data, developer reports and observed play. Avoid personal identifiers. Reuse prior findings until dates, platform conditions or design questions change. Offline, list hypotheses and the exact missing research. Keep unverified commercial claims out of forecasts.
4. Rank opportunities by player value, differentiation, confidence and implementation cost. Test the strongest against substitutes. Write a one-sentence promise, a specific mechanic that delivers it and a disconfirming playtest outcome. Preserve creative constraints even when a market alternative looks attractive.
5. Compare premium, demo, subscription, cosmetics and ad-supported models only where relevant. Estimate low/base/high scenarios from documented inputs. Break-even units equal fixed cost divided by positive net contribution per unit after fees, taxes, refunds and variable cost. Include support, hosting, acquisition, localization and content cadence. Flag nonpositive margins and uncertainty. Avoid dark patterns.
6. Rank risks by likelihood and impact. Name the owner, cheap experiment, stop condition and fallback. Spike unknown technical constraints before committing content volume.

## Write the following project artifacts

| Artifact | Required decisions |
|---|---|
| Brief | Pitch, audience, platform, comparable evidence, differentiation, resources, scope exclusions, success metrics, risks, assumptions |
| GDD | Pillars with counterexamples, player action and feedback, moment/session/long-term loops, win/loss/retry, resources, progression, onboarding, difficulty, level beats, narrative, economy, accessibility |
| TDD | Engine version and rationale, target builds, component ownership, data and event contracts, simulation clock, save migration, network authority, tools, security, instrumentation, test seams, performance budgets |
| Art and audio bible | Mood, original references with rights, shape language, scale, palette, animation timing, materials, lighting, VFX readability, mix priorities and asset acceptance |
| Production plan | Milestones, critical path, estimates as ranges, dependencies, responsibilities, asset inventory, external costs, cut order, verification and rollback |
| Evidence index | Source dates, decisions linked to findings, issue IDs, test commands, target devices, captures and build hashes |

Use concise acceptance statements such as “Given a full inventory, when a reward arrives twice, exactly one item enters overflow and survives reload.” For each mechanic specify inputs, state transition, timing, feedback, edge cases, tuning range and automated invariant. Model sources and sinks over multiple sessions. Test novice, expert and exploit-prone strategies.

## Engine decision

Preserve a working toolchain unless evidence favors migration. Compare export support, team fluency, iteration time, runtime cost, ecosystem, license and maintenance. Consider Canvas or Phaser for lightweight web 2D, Three.js or Babylon.js for browser 3D, Godot for compact native projects, Unity for established cross-platform pipelines and Unreal for high-fidelity worlds. Verify current target support, SDK access and terms. Prototype the riskiest export on minimum hardware. Record rejected alternatives and what would change the choice. Choose the smallest production scope that proves the promise. Cut quantity before weakening the defining interaction.
