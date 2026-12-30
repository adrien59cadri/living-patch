# Different ways to fix a place

The first part of [task 88](tasks.md#88-each-place-is-fixed-its-own-way). This is research and a baseline, not a game rule. Proposed help needs a source, a distinct trade-off and a paired trial before it can be built.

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

## What the baseline player actually did

After adding move counts to the audit, a two-deal Meadow smoke test passed. At `bae5edc` with that instrumentation, the same command ran 24 seeds per place and policy for 60 turns, rules 25, Let them come, base and France packs, in 22.4 seconds. The table counts jobs actually chosen by the early-groups, hunting policy across its 24 games; it does not count cards or chapter transitions. The full command also prints the choices of the other seven policies. The new worn-out field is fictional and in development.

| Place | Jobs chosen, total over 24 games |
|---|---|
| Lower Pennypack | Invite volunteers 48; hunt 24; pull weeds 69; train crew 24; dig pond 24; nursery 24 |
| Tinicum | Invite volunteers 48; hunt 24; pull weeds 92; train crew 24; nursery 24 |
| Beaver pond | Invite volunteers 48; hunt 24; pull weeds 53; train crew 24; nursery 24 |
| Meadow | Invite volunteers 48; hunt 24; pull weeds 72; mow a third 87; train crew 24; yearly mowing 24; nursery 24 |
| Backyard wood | Invite volunteers 48; hunt 24; pull weeds 81; cut a tree 56; train crew 24; keep gaps open 24; nursery 24 |
| Upper Pennypack | Invite volunteers 48; hunt 24; pull weeds 48; train crew 24; dig pond 24; nursery 24 |
| Pennypack mouth | Invite volunteers 48; hunt 24; pull weeds 90; train crew 24; nursery 24 |
| Worn-out field | Invite volunteers 48; hunt 24; pull weeds 81; mow a third 107; train crew 24; yearly mowing 24; nursery 24 |

This is what the bot chose, not every job available or a recommendation for a person. Its no-groups policy still trains the weed crew: it only declines additional volunteer groups. The cards-only policy chose no jobs. These runs do not test proposed new help or establish which help is best.

## Starting points for a choice

These are leads, not a finished place-by-place design. The sources describe different sites and do not establish game prices, outcomes, or permissions. Who would do work at the fictional Backyard wood: **not found**. Do not decide whether hunting is offered there until the player answers.

| Place | Work described by the source | Possible distinction to test |
|---|---|---|
| Meadow | Pennypack Trust staff rotate mowing and staff and volunteers monitor birds in the Raytharn grasslands ([Trust](https://pennypacktrust.org/about/land-protection/current-projects/)). State guidance warns about nesting-season mowing ([Game Commission](https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife)). | Repeated partial mowing versus leaving cover for wildlife. Timing and effort in a game would be choices, not measured outcomes. |
| Backyard wood | At a different site, Trust volunteers free trees from vines and care for forest plots ([Trust](https://pennypacktrust.org/support/volunteer-opportunities-old/)). State game-land managers use and inspect deer exclosures ([Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer/forest-habitats-and-deer-deterrent-fencing)). Neither source documents this fictional wood. | Small repeat visits versus a fence that lasts but needs inspection. Cost and eligibility here are **not found**. |
| Beaver pond | Researchers observed an active beaver lodge and tree cutting near a Pennypack Preserve pond ([abstract](https://geoapps.geosociety.org/abstracts/paper/374471)). A local account of people repairing this pond's dam or feeding its beavers is **not found** in that abstract. | Let beavers work versus human maintenance is a lead only; the two actions and their effects still need evidence. |
| Lower Pennypack | Philadelphia Water Department describes construction crews, engineers and scientists working on streams elsewhere in Pennypack Park ([city](https://water.phila.gov/blog/explore-the-restoration-projects-in-pennypack-park/)). Trust Streamkeepers report monthly observations across the watershed ([Trust](https://pennypacktrust.org/become-a-streamkeeper/)). Neither documents this game's hypothetical flood start. | Organized planting or monitoring visits versus engineered work. Monitoring is not itself a repair; local results and the game effect are **not found**. |
| Upper Pennypack | State foresters and biologists use habitat sampling to select deer-management areas on state land ([DCNR](https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management)); Trust volunteers monitor streams across the Pennypack watershed ([Trust](https://pennypacktrust.org/become-a-streamkeeper/)). Neither establishes who works at this particular game patch. | Managed hunting versus protection of selected plants is a possible contrast; site permissions and outcomes need checking. |
| Tinicum | The refuge describes a construction crew reinforcing a dike and replacing a water control structure, and a separate planned channel project in Henderson Marsh ([refuge](https://www.fws.gov/locations/john-heinz-national-wildlife-refuge-tinicum/projects-and-research)). Completed ecological outcomes are not reported there. | A short drawdown for construction versus a longer water-control investment; suitability and effects in a game are untested. |
| Pennypack mouth | Riverfront North and partners describe designers and contractors installing rock vanes and native planting at a waste-containing bank ([project](https://riverfrontnorth.org/trail-closures-at-pennypack-on-the-delaware/)). They say ordinary regrading was unsuitable there. | A major engineered bank treatment versus smaller planting work. Neither game cost nor post-work ecological outcome is established by the account; do not assume excavation is safe. |
| Worn-out field | The field is fictional; its local workers and history are **not found**. The Trust describes planted grasses and later mowing at a different former farm, Raytharn ([Trust](https://pennypacktrust.org/about/land-protection/current-projects/)). | Seeding versus waiting for plants already present is a question, not a local treatment comparison; costs and outcomes are **not found**. |

## Still to do

First one late goal for each place, as in the [review](balance-review.md#2-six-of-nine-places-are-won-by-one-recipe-). Inventory each actual job and the places where it can be offered. Complete and check the worker and option evidence for every place, including what should not be offered. Compare the new options on paper and in a script over the same 24 deals per place; report outcomes and whether any one help is best in more than two places. Keep at most two new help types on the first map. Split any eventual build into independently mergeable, replay-safe steps.
