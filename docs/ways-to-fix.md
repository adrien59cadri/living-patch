# Different ways to fix a place

Work in progress for [task 88](tasks.md#88-each-place-is-fixed-its-own-way). This is research and a baseline, not a game rule. Proposed help needs a source, a distinct trade-off and a paired trial before it can be built.

## What is known

The [Pennypack Trust](https://pennypacktrust.org/support/volunteer-opportunities-old/) organizes monthly vine-cutting days from October to April and a separate volunteer program caring for forest plots. Neither establishes the cost, the outcome of a single visit or permission to work independently.

At Pennypack's mouth, [Riverfront North](https://riverfrontnorth.org/trail-closures-at-pennypack-on-the-delaware/) describes designed rock vanes and native planting at a bank containing municipal waste. The 2024 account describes the planned intervention, not measured ecological recovery. Its contractors and equipment are a possible contrast with a volunteer day, not evidence that either is appropriate at another place. The [restoration work review](knowledge/restoration-work.md) identifies more options and missing costs.

## Existing strategies: baseline only

Expectation: without volunteer groups, the same simple player finishes fewer Meadow deals. At `89f7f18`, rules 24, base and France packs, `npm run --silent audit:ways` ran 24 seeds per place and policy for 60 turns, Let them come, in 20.7 seconds. A two-deal Beaver pond smoke run preceded it. The table counts games reaching the end of chapter 4; medians are species remaining at turn 60.

| Place | Early groups: finished / 24, median species | No groups: finished / 24, median species |
|---|---|---|
| Lower Pennypack | 22, 107 | 19, 97 |
| Tinicum | 22, 77 | 24, 80 |
| Beaver pond | 23, 93 | 22, 98 |
| Meadow | 24, 87 | 15, 76 |
| Backyard wood | 22, 95 | 12, 85 |
| Upper Pennypack | 24, 103 | 21, 101 |
| Pennypack mouth | 19, 88 | 17, 87 |

The Meadow result is consistent with the expectation for this bot and sample, not proof about people or all deals. These are matched seeds, not identical subsequent moves: changing work changes decisions and random streams. Pennypack mouth is in development. The audit also ran Élorn, outside this first-map table. Its late-turn affordable moves are not the same as work the bot actually chose.

## Still to do

Inventory each actual job and the places where it can be offered; record jobs each simple policy actually uses. Source the workers and at least two meaningfully different options per place, including what should not be offered. Compare the new options on paper and in a script over the same 24 deals per place; report outcomes and whether any one help is best in more than two places. Keep at most two new help types on the first map. Split any eventual build into independently mergeable, replay-safe steps.
