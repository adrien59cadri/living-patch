# Simulation audit

See [how the simulation works](simulation.md) for the turn sequence. These are observations from scripted players and small controlled experiments, not player feedback. Each audit states its own rules and baseline.

## Flood losses (task 200)

Expect fewer losses with partial damage and at least 46 careful finishes per 48 on each creek. Base 9fe65bf with rules 38, base pack, Usual, first story creek, Let them come. Run `SAMPLES=24 CAREFUL=attentive npx tsx app/sim/audit/storyCreek.ts`. For each variant change only the remaining cover in `floodRemaining`. Remove everything for the control. All alternatives lose fresh plantings and plants starting End at one. Otherwise subtract the indicated amount at impact, flooring the result at zero. Same 24 seeds, no missing pairs, unchanged opening deals, same policies with subsequent decisions free to change. Replays checked within each run.

| Damage | Attentive finishes | Total losses | Sum of finish turns | Cards-only losses | Seconds |
|---|---:|---:|---:|---:|---:|
| All | 24 | 139 | 570 | 4251 | 2.8 |
| Two | 24 | 121 | 574 | 4256 | 2.7 |
| 30% rounded up, minimum two | 24 | 121 | 574 | 4256 | 2.7 |
| Half rounded up | 24 | 121 | 574 | 4253 | 2.7 |

Choose half because it scales with cover and leaves one of two. The attentive totals cannot distinguish the three alternatives. No attentive seed lost more species than under full removal. Cards alone still finished zero and lost two more in aggregate under half. Losses include repeat losses. In `long-w1~flood` on Pennypack, add goldenrod on turn one. The conditional forecast distinguishes that fresh planting from the established tulip poplar. Growth and subsequent protection can change the result before the flood.

With half, the 48-deal attentive run finished 48 by turn 120 (5.3 s). Default basic care finished 48/48 (5.5 s). On the dry creek, `REAL=1 POLICY=basic npx tsx app/sim/audit/storyDryCreek.ts` finished 46/48 by turn 80, median winning turn 43. The standing-dead tree event there is separate.

## First creek bank mix (task 199)

**Expectation:** a reachable rush, shrub and tree goal still allows at least 46 of 48 careful deals to finish on both creeks. On `fdcc7f0` plus the rules-37 bank-mix changes, base pack, Let them come and Usual difficulty, the 48 paired seeds per creek met that threshold. These are bot results, not player feedback.

| Creek | Policy, limit | Finished 36 → 37 | Median completed beat turns 36 → 37 | Total losses 36 → 37 | Total unused effort 36 → 37 |
|---|---|---:|---|---:|---:|
| First creek | Basic care, 120 turns | 48 → 48 / 48 | 12, 24 → 14, 24 | 402 → 433 | 62,839 → 56,777 |
| First creek | Cards only, 120 turns | 0 → 0 / 48 | — | — | — |
| Dry creek | Basic care, 80 turns | 46 → 46 / 48 | Final beat 43 → 43 | — | — |
| Dry creek | Plant only, 80 turns | 0 → 0 / 48 | — | — | — |

First-creek runs took 5.4 seconds each with other work running. The first-creek deal changes to make the five eligible plants available before its first beat; the same seed is not the same deal. Policies use the same action-selection code, but can make different decisions. The largest slower first-creek finish was `long-story022~empty_bank`: beats 13, 24 became 13, 74, and losses 3 became 21. The largest faster finish was `long-story036~empty_bank`: beats 12, 75 became 14, 25. On the dry creek the same seeds 13 and 30 failed by turn 80 in both versions. Those failures do not establish why a human player would struggle. Loss counts include repeated losses; unused effort is summed over turn ends.

Reproduce the first-creek pair using `SAMPLES=48 LEVEL=usual RULES=36 npx tsx app/sim/audit/storyCreek.ts` and again with `RULES=37`. Use `REAL=1 DEALS=48 DETAIL=1 LEVEL=usual RULES=36 npx tsx app/sim/audit/storyDryCreek.ts` and again with `RULES=37` for the dry creek.

## First campaign map baseline (task 168)

**Expectation:** each usual-difficulty deal has at least four kinds that can meet the dry creek's water-life goal. This fails: 12 of 48 deals contain only three qualifying kinds across their starting species, deck, later beats and any water or neighbor arrivals. The current goal requires four, so those deals cannot finish as dealt. For example, `long-dry1~dry_thicket` has only fragrant water lily, spatterdock and common duckweed. Check with `REAL=1 DEALS=1 DETAIL=1 npx tsx app/sim/audit/storyDryCreek.ts`.

At base `8c3c956`, rules 34, base pack, Let them come, 48 paired seeds per patch and difficulty, the existing care and plant-only bots produced these results. The creek and dry creek use different deals and policies; do not compare them as identical games. The scripts replay every move. The dry-creek usual run took 5.0 seconds with other work running.

| Patch | Difficulty | Care finishes | Plant-only finishes | Care beat medians (finished / 48) | Mean losses | Mean effort left at turn ends |
|---|---|---:|---:|---|---:|---:|
| Creek | Gentle | 48 | 0 | 14 (48), 25 (48) | 6.1 | 90.0 |
| Creek | Usual | 48 | 0 | 15 (48), 25 (48) | 8.2 | 1040.8 |
| Creek | Hard | 0 | 0 | 15 (48), — (0) | 34.7 | 16741.8 |
| Dry creek | Gentle | 30 | 0 | 13 (48), 20 (46), 42 (30) | 2.7 | 2042.6 |
| Dry creek | Usual | 31 | 0 | 14 (48), 24 (46), 46 (31) | 2.7 | 1728.5 |
| Dry creek | Hard | 34 | 0 | 16 (48), 24 (48), 57 (34) | 2.4 | 1619.1 |

These are sums of unused effort across turns, averaged over runs, not final balances. Unfinished runs stop at 120 turns on the first creek and 80 on the dry creek. In all 48 care runs per difficulty, volunteers first arrived on turn 1; on turn 0 deer browsed white oak and silver maple on the first creek, and goldenrod on the dry creek.

On Usual, removing volunteer, pull, crew, cull or hunt respectively gave first-creek care finishes of 0, 0, 48, 0 and 26 out of 48. Removing volunteer, pull, crew, cull, mowing or fence gave dry-creek finishes of 0, 34, 31, 32, 0 and 0. Exclusions also block dependent tools; the dry-creek no-volunteer policy plants instead of caring. These are policy comparisons, not isolated causal estimates. In particular, the first-creek bot stops hand-pulling once it trains a crew: on Hard it finishes 0/48 with the crew and 48/48 without it. A better policy and timing comparisons are needed before concluding that any tool has no value.

Reproduce the paired runs with `SAMPLES=48 LEVEL=usual npx tsx app/sim/audit/storyCreek.ts` and `REAL=1 DEALS=48 DETAIL=1 LEVEL=usual npx tsx app/sim/audit/storyDryCreek.ts`. Set `LEVEL` to `gentle` or `hard`, and `WITHOUT` to an offered tool for the corresponding exclusion. Search for water life alone finished 25/48 on Usual rather than the basic policy's 31/48. These were the baseline findings before the deal repair below.

## First campaign map deal repair (task 168)

**Expectation:** selecting the available water-dependent kinds and their providers in the dry-creek deal makes at least four kinds available before the final beat, without changing old games. On the 48 usual seeds, rules 34 supplied only three kinds in 12 deals; rules 35 supplies seven in every deal. The rules-35 careful bot finishes 46/48, versus 31/48 under rules 34. This is a deal repair, not a change to tool prices, patch rates or Skirmish.

The comparison uses base pack, Let them come, `63f253b` plus the rules-35 changes, and 48 pairs per difficulty. There were no missing pairs. A usual dry-creek run took 3.6 seconds with other work running. For the usual dry-creek pairs, starting patches and invasion schedules changed in 0/48, but deck order and later-beat supplies changed in 48/48; the same seed does **not** mean an identical deal. Seventeen formerly unfinished runs now finish and two formerly finished runs do not. The latter are `long-dry13~dry_thicket`, where water never rose within 80 turns, and `long-dry30~dry_thicket`, which reached four water-dependent kinds but only one quiet turn. Old games continue with their original deal and rules.

Dry creek uses the original careful policy and an 80-turn limit. The table shows median beat completion turns with the number reaching each beat in parentheses. Losses and the sum of unused effort at turn ends are averages per run; a species can be lost more than once.

| Difficulty | Care finishes / 48 | Plant-only finishes / 48 | Beat medians (reached / 48) | Mean losses | Mean unused effort |
|---|---:|---:|---|---:|---:|
| Gentle | 48 | 0 | 13 (48), 21 (48), 43 (48) | 2.1 | 712.8 |
| Usual | 46 | 0 | 14 (48), 23 (48), 45 (46) | 2.3 | 776.2 |
| Hard | 48 | 0 | 16 (48), 25 (48), 57 (48) | 2.2 | 1071.7 |

For the first creek, an **attentive** variant also hand-pulls after training a crew, before weeds can spread. It uses the same deals and 120-turn limit as the original policy. All 48 original-policy records matched between rules 34 and 35 on each difficulty; this place's deal did not change. The attentive Usual run took 9.4 seconds with other work running.

| Difficulty | Attentive finishes / 48 | Plant-only finishes / 48 | Beat medians (reached / 48) | Mean losses | Mean unused effort |
|---|---:|---:|---|---:|---:|
| Gentle | 48 | 0 | 14 (48), 25 (48) | 5.1 | 76.2 |
| Usual | 48 | 0 | 15 (48), 25 (48) | 7.7 | 906.9 |
| Hard | 48 | 0 | 15 (48), 46 (48) | 13.1 | 978.4 |

Across each set of 48 attentive first-creek runs, volunteers were invited 96 times, crews trained 48 times, one-off hunts used 48 times and yearly hunts arranged 48 times. Manual pulls were 190 / 241 / 612 on Gentle / Usual / Hard. Every careful run on both patches first invited volunteers on turn 1; at turn 0 deer browsed white oak and silver maple on the first creek, and goldenrod on the dry creek.

| First-creek attentive runs finishing / 48 | All tools | No volunteer | No pull | No crew | No one-off hunt | No yearly hunt |
|---|---:|---:|---:|---:|---:|---:|
| Gentle | 48 | 0 | 0 | 48 | 0 | 48 |
| Usual | 48 | 0 | 0 | 48 | 0 | 25 |
| Hard | 48 | 0 | 0 | 48 | 0 | 0 |

Across the 48 dry-creek careful runs, respectively on Gentle / Usual / Hard, the bot invited volunteers 48 / 48 / 48 times, pulled 165 / 225 / 434 times, trained crews 48 / 48 / 48 times, culled 48 / 48 / 48 times, mowed 259 / 268 / 252 times and fenced 405 / 428 / 568 times. These are action counts, not counts of runs helped. Dry creek has a one-off cull but no yearly hunt.

| Dry-creek careful runs finishing / 48 | All tools | No volunteer | No pull | No crew | No cull | No mow | No fence |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gentle | 48 | 0 | 46 | 48 | 48 | 0 | 0 |
| Usual | 46 | 0 | 48 | 46 | 48 | 0 | 0 |
| Hard | 48 | 0 | 48 | 48 | 47 | 0 | 0 |

Exclusions can also block prerequisites or change action order, so these are not isolated estimates of a tool's effect: removing the one-off hunt also prevents learning the yearly hunt, for example. The dry-creek no-volunteer bot plants rather than caring; the plant-only control cannot mow. On Usual, removing the crew leaves 46 finishes and similar manual pulling (224 versus 225 pulls), but increases recorded losses from 111 to 117 across the 48 runs.

The original first-creek care policy shows a different crew tradeoff on Usual: with a crew it uses 122 manual pulls and records 394 losses across 48 runs; without one it uses 294 pulls and records 420 losses. Both finish 48/48. The bot changes its own pulling behavior after training, so this is not an isolated crew effect. On Hard that policy's failure to pull after training produces 0/48 finishes; the no-crew policy finishes 48/48.

Reproduce the first creek with `SAMPLES=48 CAREFUL=attentive LEVEL=usual npx tsx app/sim/audit/storyCreek.ts`, and the dry-creek pairs with `REAL=1 DEALS=48 DETAIL=1 LEVEL=usual RULES=34 npx tsx app/sim/audit/storyDryCreek.ts` and again with `RULES=35`. Use `WITHOUT` with the tool's move name and set `LEVEL` for the other trials. Every run replays its recorded moves. For `long-dry1~dry_thicket`, rules 34 has three available kinds and the careful bot does not finish by turn 80; rules 35 has seven and finishes its three beats on turns 19, 27 and 54. Its rules-35 replay is:

```text
story_dry_creek/wild/long-dry1~dry_thicket/35/evf201e2p0a1ep0a4f206ecea3f239eleseseselsa0f235elsep1sea0a0eselsea3f232elegsesesep2la1a1seseseselsa1f177ege2te11p4a0f259a0e8sep5a0f240a0sa1a1f177a2f198a3e5//kfirst_stream+volunteer,pull,crew,cull,hunt
```

**Skirmish recommendations, not changes:** later consider whether a chapter goal should reserve enough reachable species, whether early deer pressure needs a clearer response, and whether a crew's automatic pulling should be weighed against manual work. Compare each against existing Skirmish deals and replay versions before adopting it; these campaign bots do not establish player experience or a general difficulty ranking.

## Story weed-arrival correction (task 168)

**Expectation:** a new weed at End no longer interrupts the story counters, while a weed that stays or spreads as applicable still does. Rules 36 implements this only for the two story goal types. Rules 35 and older keep their behavior, including the dry-creek deal from rules 35.

On `7ba72625` plus the rules-36 changes, base pack, Let them come, we compared 48 paired seeds per patch and difficulty on rules 35 and 36, with no missing pairs. The first-creek attentive bot has 120 turns; the dry-creek basic bot has 80. The usual first-creek starts, decks, arrivals and invaders, and the reported start, deck, later supplies and invaders of all 144 dry-creek deals, were unchanged across versions. Policies can make different later choices. The usual first-creek run took 5.2 seconds with other work running; the runs replay their moves. Losses and unused effort are means per game; effort is summed at turn ends.

| Patch, difficulty | Care finishes 35 → 36 / 48 | Plant-only finishes 36 / 48 | Median beat turns 35 → 36 | Mean losses 35 → 36 | Mean unused effort 35 → 36 |
|---|---:|---:|---|---:|---:|
| Creek, Gentle | 48 → 48 | 0 | 14, 25 → 13, 23 | 5.1 → 4.6 | 76.2 → 75.3 |
| Creek, Usual | 48 → 48 | 0 | 15, 25 → 12, 23 | 7.7 → 5.6 | 906.9 → 75.4 |
| Creek, Hard | 48 → 48 | 0 | 15, 46 → 13, 24 | 13.1 → 7.3 | 978.4 → 72.6 |
| Dry creek, Gentle | 48 → 48 | 0 | 13, 21, 43 → 13, 21, 43 | 2.1 → 2.1 | 712.8 → 672.5 |
| Dry creek, Usual | 46 → 46 | 0 | 14, 23, 45 → 14, 23, 43 | 2.3 → 2.3 | 776.2 → 719.5 |
| Dry creek, Hard | 48 → 48 | 0 | 16, 25, 57 → 16, 25, 45 | 2.2 → 2.2 | 1071.7 → 511.8 |

No pair changed finish status. Beat timing changed in 38, 31 and 48 first-creek pairs and 10, 20 and 43 dry-creek pairs on Gentle, Usual and Hard respectively. The largest slower finish was first-creek `long-gentle-story021~empty_bank`: beats 15, 25 became 12, 36, with losses 6 → 10. Earlier completion of a beat can change later decisions, so this is not an isolated timing effect.

| First-creek finishes / 48, rules 36 | All | No volunteer | No pull | No crew | No one-off hunt | No yearly hunt |
|---|---:|---:|---:|---:|---:|---:|
| Gentle | 48 | 0 | 0 | 48 | 0 | 48 |
| Usual | 48 | 0 | 0 | 48 | 0 | 48 |
| Hard | 48 | 0 | 0 | 48 | 0 | 2 |

| Dry-creek finishes / 48, rules 36 | All | No volunteer | No pull | No crew | No cull | No mow | No fence |
|---|---:|---:|---:|---:|---:|---:|---:|
| Gentle | 48 | 0 | 46 | 48 | 48 | 0 | 0 |
| Usual | 46 | 0 | 48 | 46 | 48 | 0 | 0 |
| Hard | 48 | 0 | 48 | 48 | 47 | 0 | 0 |

Across each set of 48 careful runs, first-creek manual pulls were 170 / 146 / 278, with 96 volunteer invitations and 48 each of crew, one-off hunt and yearly hunt. Dry-creek pulls were 164 / 219 / 349, mowing 259 / 268 / 252 and fences 404 / 427 / 518, with 48 each of volunteer, crew and cull, on Gentle / Usual / Hard. Removing a tool also affects prerequisites and policy choices. On Usual, removing the first-creek yearly hunt leaves 48 finishes but raises total losses from 269 to 390; removing the dry-creek crew leaves 46 finishes and raises losses from 111 to 117. These are bot-policy comparisons, not player feedback or isolated effects.

Reproduce with `SAMPLES=48 CAREFUL=attentive LEVEL=usual RULES=35 npx tsx app/sim/audit/storyCreek.ts` and again with `RULES=36`; use `REAL=1 DEALS=48 DETAIL=1 LEVEL=usual RULES=35 npx tsx app/sim/audit/storyDryCreek.ts` and again with `RULES=36`. Set `LEVEL` and `WITHOUT` for the other trials. For `long-dry2~dry_thicket` on Usual, the dry-creek bot finishes its beats at 13, 16, 44 on rules 35 and 13, 16, 43 on rules 36. This rules-36 short code was decoded and replayed; its final recorded turn is 44:

```text
story_dry_creek/wild/long-dry2~dry_thicket/36/evf201e2p0la1a2f259esecseselsea0f235elsesea0f177ep1la0f189a1f239egsesesa2f232ege3te2p2a3f249a4f257e12a0e3sesesa4f177a2ep4a0f227a1e4//kfirst_stream+volunteer,pull,crew,cull,hunt
```

## Dry creek campaign trial (tasks 169 and 161, December 2026)

**Expectation:** the real campaign board can be finished by the care policy, while planting alone cannot. On the same 48 usual-difficulty seeds `long-dry1~dry_thicket` through `long-dry48~dry_thicket`, base pack, Let them come, rules 33 and an 80-turn limit, the expectation held:

| Policy | Wins | Opened three thirds | Three thriving trees | Four beavers | Marsh | Median winning turn |
|---|---:|---:|---:|---:|---:|---:|
| Care, basic | 31/48 | 48/48 | 46/48 | 46/48 | 45/48 | 46 |
| Care, extra volunteers and search | 25/48 | 48/48 | 47/48 | 46/48 | 46/48 | 44 |
| Plant only | 0/48 | 0/48 | 0/48 | 0/48 | 0/48 | — |

Both controls use the same starting deals as their care policy, with no missing pairs. The plant-only bot cannot mow an opening, so its failure is partly by construction. The care bot pulls weeds, uses up to one hunt, fences, mows, plants, trains a crew and advances beats; the extra policy also invites a second volunteer and searches for water-dependent life. Four water-dependent kinds were reached in 31/48 basic, 25/48 extra and 0/48 plant-only runs. The difference between policies is not evidence that extra volunteers alone caused it: the policy also changes searching and action order. This is one scripted strategy, not player feedback. Neither policy meets task 168's 46/48 target, and the trial does not cover both patches, all difficulties or individual tools.

The [script](../app/sim/audit/storyDryCreek.ts) uses the campaign deck and ordinary replayable moves with the rules-33 implementation, including actual rose targets, flooding and tree loss. It was run on the task-169 branch based on `cc0e9d6`, with the uncommitted rules-33 changes; the basic and extra runs took 3.94 and 3.41 seconds respectively, with other work running. Reproduce with `REAL=1 POLICY=basic npx tsx app/sim/audit/storyDryCreek.ts` and again with `POLICY=extra`. For a representative extra-policy run, `long-dry2~dry_thicket` opens all thirds on turn 14, reaches thriving trees on turn 27 and four beavers on turn 29, and finishes on turn 44. Its replay code is:

```text
story_dry_creek/wild/long-dry2~dry_thicket/33/evf201e2p0a1elecea0seselsesa3f235e2la3f232ep1elega0a3esevselsesesesa1f177ep2a1a1f226e3te2ge7sa0f198esesesa0a1esesa1f177ep4a1a1e5//kfirst_stream+volunteer,pull,crew,cull,hunt
```

## Soil recovery proxy trial (task 142, December 2026)

**Expectation:** at least one soil model would finish chapter four on 12/24 field deals, with its chapter-four median later than the Meadow. Both tested models met this threshold. This is a bot result, not player feedback, and does not establish a real soil recovery rate.

At base `bbb241c`, `DEALS=24 COMMIT=bbb241c npx tsx app/sim/audit/soil.ts` ran 24 seeds in 7.0 seconds on rules 31, base pack only, Long mode, the care bot and a 60-turn limit. The script pairs all three field conditions exactly by `long-w1~fallow`–`long-w24~fallow`. The Meadow comparator uses the same numbered seeds (`long-w1`–`long-w24`) but a different deck and generated starting boards; those cross-place comparisons are not identical deals. Every condition had 24/24 results, with no missing or duplicate seeds.

| Condition | Finished chapter 4 | Chapter 4 median (range) | Chapters completed / 96 | Mean species | Mean losses | Mean effort | Soil reached alive |
|---|---:|---:|---:|---:|---:|---:|---:|
| Worn field, no soil effect | 11/24 | 54 (52–55) | 79 | 92.0 | 5.9 | 35.6 | — |
| Timed soil | 13/24 | 54 (45–56) | 83 | 92.2 | 5.9 | 32.5 | 24/24 |
| Persistent-cover soil | 12/24 | 54 (43–56) | 81 | 92.0 | 5.8 | 36.6 | 24/24 |
| Meadow | 15/24 | 53 (42–56) | 84 | 92.6 | 3.7 | 44.5 | — |

The timed model changed finish status in 4/24 exact field pairs: three finished only under the model and one only without soil. The persistent-cover model changed 3/24: two finished only under the model and one only without soil. Each model improved chapter count in more pairs than it regressed (3 versus 1 for timed; 2 versus 1 for persistent cover). Largest added loss counts were +7 at `long-w12~fallow` and +3 at `long-w9~fallow`, respectively. The largest chapter-count regression for either was one chapter at `long-w15~fallow`. These mixed differences do not show that either soil model reliably makes the field harder than its no-soil baseline.

**Trial model, not game rules.** The field is the development-only `worn_field` deck on its existing `fallow` start. The no-soil condition is its ordinary current rules. Both hypothetical soil models start at “worn” with capacity ceilings of 4, 8 and 12 for worn, mending and alive states, clamped to the field's ordinary capacity. While worn, each existing weed receives one extra cover step after End, capped at the engine maximum; invader species, targets, and arrival schedule are unchanged. The timed model advances at turns 12 and 24. The persistent-cover proxy advances when four, then seven native plant kinds have each stayed in the patch for at least four turns. The persistent-cover proxy reached alive at median turn 11; the timed model did so at turn 24. Capacity values, thresholds and weed pressure are experiment choices, not sourced measurements or estimates. The source material gives no rate in game turns. No cover-crop species or action was modeled.

**Interpretation and limits.** The field had fewer finishes than Meadow (11/24 versus 15/24 before soil effects; 12–13/24 under soil), and its chapter-four median was one turn later (54 versus 53). But the decks and starting boards differ, and five numbered comparisons favored field while nine favored Meadow; this does not prove a general difficulty ordering. Both soil models were finishable, but their small and mixed changes versus the no-soil field do not select a preferred recovery model. One scripted policy, one pack, one difficulty, 24 deals and 60 turns cannot establish how players experience the field. The trials also do not test a soil bar, player choices about restoration, or real ecological recovery.

For a reproducible exact field pair, use `long-w1~fallow`, rules 31, Long, care, 60 turns: without soil its chapters completed on turns 20, 45, 48 and 53; timed soil completed them on 21, 46, 49 and 54. The Meadow seed `long-w1` completed turns 23, 49 and 59, with chapter four unfinished at turn 60. Model-only room and weed updates are not encoded in replay moves, so no replay code reproduces the experimental continuation.

**Follow-up work:** task 182 tests field-specific capacity and weed-pressure choices below. No setting was selected. Any soil implementation still needs a separate rules version and saved-game replay checks; a cover-crop action and its presentation are a separate design decision. The trial does not justify applying soil to other human-altered places.

### Recheck before closing the trial

On 9fe65bf, rules 37, the same one-deal smoke run followed by `DEALS=24 COMMIT=9fe65bf npx tsx app/sim/audit/soil.ts` reproduced the ordering in 12.5 seconds. Base pack, Long, care, 60 turns. All 24 pairs were present. The field with persistent cover finished 12/24, timed recovery 13/24, the unchanged field 11/24 and Meadow 15/24. Median chapter-four turns among finishes were 54, 54, 54 and 53 respectively. Seed `long-w1~fallow` with persistent cover finished on turns 21, 46, 49 and 54.

Both treatments meet the trial target of at least 12 finishes and fewer than Meadow. The field already trails Meadow without treatment. The trial cannot attribute the difference to soil. Extra weed pressure of zero, one or two produced the same 12 finishes and mean peak weed cover of three with standard capacity. **Keep construction stopped.** [Task 182](tasks-done.md) tested settings without selecting one. [Task 183](tasks.md#183-build-soil-for-the-worn-field) owns the field-only version, display and replay work once there is a defensible setting. Revisit pressure with a policy that lets weeds persist before choosing. These turns describe game pacing only.

## Field soil settings trial (task 182, December 2026)

**Finding:** no setting is supported yet. The less restrictive recovery proxy remains harder than Meadow by overall finishes, but paired outcomes do not show that recovery reliably causes that difference. Lower capacity settings did not consistently reduce outcomes, and changing the extra weed-cover step had no effect on the measured results. This records a blocker rather than selecting parameters.

At commit `f2ffd71`, `DEALS=24 COMMIT=f2ffd71 npx tsx app/sim/audit/soil.ts` ran for 7.0 seconds on rules 32, base pack only, Long mode, the care bot and a 60-turn limit. The 24 field seeds (`long-w1~fallow`–`long-w24~fallow`) are paired exactly across settings and against the no-soil field. Meadow uses the same numbered seeds but different decks and generated starting boards. All 24 results were present for every condition.

| Condition | Capacity ceilings (worn / mending / alive) | Extra weed cover per End while worn | Finished chapter 4 | Chapter 4 median (range) | Chapters / 96 | Mean losses | Mean max weed cover |
|---|---:|---:|---:|---:|---:|---:|---:|
| Field, no soil | — | 0 | 11/24 | 54 (52–55) | 79 | 5.9 | 3.0 |
| Timed recovery | 4 / 8 / 12 | 1 | 13/24 | 54 (45–56) | 83 | 5.9 | 3.0 |
| Persistent-cover, standard | 4 / 8 / 12 | 1 | 12/24 | 54 (43–56) | 81 | 5.8 | 3.0 |
| Persistent-cover, no extra weeds | 4 / 8 / 12 | 0 | 12/24 | 54 (43–56) | 81 | 5.8 | 3.0 |
| Persistent-cover, double weed pressure | 4 / 8 / 12 | 2 | 12/24 | 54 (43–56) | 81 | 5.8 | 3.0 |
| Persistent-cover, lower capacity | 2 / 6 / 12 | 1 | 11/24 | 54 (46–56) | 80 | 5.2 | 3.0 |
| Persistent-cover, moderate capacity | 3 / 7 / 12 | 1 | 14/24 | 53 (46–56) | 84 | 5.1 | 3.0 |
| Persistent-cover, lower capacity and double pressure | 2 / 6 / 12 | 2 | 11/24 | 54 (46–56) | 80 | 5.2 | 3.0 |
| Meadow | — | — | 15/24 | 53 (42–56) | 84 | 3.7 | 2.7 |

The persistent-cover model advances from worn to mending after four native plant kinds have each stayed for four turns, then to alive after seven do. It reached alive on all 24 deals, at median turn 11. The timed model advances at turns 12 and 24 and reached alive on all 24. These thresholds, capacities and weed-pressure increments are trial choices, not sourced measurements or ecological rates. Room ceilings are also clamped to each species' ordinary field capacity.

Compared with the exact no-soil field pairs, standard persistent-cover changed finish status on 3/24 deals (two finishes only with the model, one only without) and improved chapters on two pairs versus one regression. The lower-capacity model changed finish status on 2/24 (one each way), with two chapter improvements and one regression. Moderate capacity changed status on 5/24 (four model-only finishes, one baseline-only) and improved chapters on four pairs versus one regression, so it made this bot's field outcomes easier, not harder. Its 14/24 finishes and median of 53 also approach Meadow's 15/24 and 53. Compared with standard cover, the lower-capacity setting changed measured outcomes on 17/24 pairs but changed finish status on only one; moderate capacity changed outcomes on 10/24, with three chapter improvements and one regression. The combined lower-capacity/double-pressure condition matched lower capacity alone. These capacity effects were not monotonic. The largest chapter regression was one chapter at `long-w15~fallow`; the largest added loss count was +7 at `long-w9~fallow` for lower capacity and `long-w12~fallow` for timed recovery.

All persistent-cover settings had 5 field-only versus Meadow finishes; Meadow-only finishes ranged from 7 to 9 (8 for standard). The field had more completed chapters on 6 paired seed numbers, while Meadow had more on 8–10. These are only numbered-seed comparisons, not identical deals. The sample, one policy and differing decks/boards do not establish a reliable difficulty ordering. In particular, the zero- and double-extra-cover settings had no changed measured outcomes against standard cover across all 24 field pairs; mean maximum weed cover was 3 in every field condition. This proxy therefore did not distinguish the tested weed-pressure choices under this bot.

For reproduction, on `long-w1~fallow` with rules 32, Long, care and 60 turns, the no-soil field completed chapters on turns 20, 45, 48 and 53; standard persistent-cover completed them on 21, 46, 49 and 54. Meadow's numbered seed `long-w1` completed chapters on 23, 49 and 59, leaving chapter four unfinished. This experiment does not test player experience, a soil bar, a cover crop or real recovery time; model-only updates are not encoded in replay moves. No shipped game rules or packs changed.

## Dry creek trial (task 160, December 2026)

**No setting was found.** Current rules make the planned patch impossible as specified: at dry water black willow is capped at 6, below the thriving threshold of 7, while beavers must wait for three thriving trees before raising the water. Task 169 must resolve that game-rule blocker. With the reviewer's trial-only capacity exception, some deals reach the tree and marsh milestones, but none wins. This is a scripted proxy, not a player test or a finding about real ecology.

The [script](../app/sim/audit/dryCreek.ts) ran on rules 29 at base `25a4bac`, with the base pack, usual difficulty and Let them come. `DEALS=48 npx tsx app/sim/audit/dryCreek.ts` took 143 seconds, with some other work running. Each of four policies used the same 48 seeds, `long-dry1` to `long-dry48`, for each of 12 settings, at most 80 turns: 2,304 runs, with no missing pairs. The expectation was at least one setting with a win for mowing and planting and none for each control.

The script borrows the Beaver pond deck and starts with three deer at half the usual breeding rate. It forces the three bank trees into the deck and models hypothetical thirds, closure and water outside the engine. For this trial only, black willow's board-local capacity is 12 instead of 6 at dry water; this override remains in effect at other water levels too. A multiflora rose placeholder starts at cover 1 and replaces common reed on the invasion schedule, with a nine-turn interval. Since the rose's documented suppression targets are not in this borrowed deck, the placeholder mechanically inherits reed's targets; that is an artificial stand-in, **not** a claim that rose suppresses those species. Other invaders also use nine-turn intervals. Neither the exception nor this placeholder changes shipped rules or data.

A mowing advances `3 / mowings` thirds; partial progress persists, and the tested closure interval starts only once a third opens. An unplanted opening closes at expiry; a tree lost later starts a new interval. Three thriving trees allow beavers to enter; four beavers raise water every third turn. A win needs the earlier tree milestone, four beavers, at least marsh, four kinds of water-life proxy, and five consecutive turns without a loss or weed spreading while those conditions hold. The proxy counts the union of residents that cannot live at dry water and those matching the game's wet-ground preference. The borrowed Beaver pond has an empty water-life goal list, so this is not identical to the engine's chapter list and can count wet-ground species before the marsh arrives. The bot progresses chapters at the hypothetical opening and tree milestones and saves to train a weed crew when chapter two permits it. It makes at most one cull, fences planted trees, pulls weeds and otherwise plants what it can; it does not arrange a yearly hunt.

| Mowings to open all | Turns to close | Mow and plant: wins | Three trees reached | Marsh reached |
|---:|---:|---:|---:|---:|
| 2 | 3 / 4 / 5 / 6 | 0 / 0 / 0 / 0 | 12 / 14 / 14 / 14 | 10 / 12 / 12 / 12 |
| 3 | 3 / 4 / 5 / 6 | 0 / 0 / 0 / 0 | 10 / 10 / 11 / 11 | 8 / 8 / 9 / 9 |
| 4 | 3 / 4 / 5 / 6 | 0 / 0 / 0 / 0 | 2 / 2 / 2 / 2 | 1 / 1 / 1 / 1 |

Each cell is out of 48. All three controls also won 0/48 at every setting. The no-fence-or-hunt control reached three trees in 1–2/48 deals and marsh in 1–2/48; neither other control reached either milestone. Each policy reached four proxy water-life kinds at some point in all 48 deals at every setting, not necessarily while the other win conditions held. None of the four policies had five quiet turns in any run. For three mowings and four turns to close, the full policy averaged 115.9 loss events. A species may leave and return more than once, so loss events are not unique species.

**Limits.** The exception is needed to get past the shipped black-willow cap. The mow-only bot never plants and the plant-only bot cannot plant a tree without an opened third, so those controls fail the tree milestone by construction. The proxy forces tree availability, substitutes reed mechanics for rose and gates beaver arrival itself; it is not the eventual campaign deck. The bot's priorities and the existing chapter and arrival machinery can cause repeated losses. The unsuccessful quiet requirement may therefore be a policy or proxy problem, not an unavoidable property of the proposed rule.

For a reproducible case, run `DEALS=1 npx tsx app/sim/audit/dryCreek.ts` and select three mowings, four turns, mowing and planting: `long-dry1` reaches chapter two, hires one crew, records 110 loss events and never reaches the three-tree milestone within 80 turns. Experimental mowing and water are not replayable moves, so an ordinary replay code cannot reproduce this continuation.

## What to tackle first

1. **Explain impending losses.** On 972 runs, comparing the set returned by `lostNext` immediately before End against new loss records on that turn gave 1,196 missed losses out of 24,278 and 406 extra predictions. Misses occurred in 138 runs. The helper accounts for direct damage, setbacks and dependencies. Habitat transitions can also evict residents. First misses included 56 gap closures, 44 meadow successions and 33 blight deaths. In Meadow Wild, `slow-p3003` without volunteers, little bluestem leaves at turn 28 as trees take over. For a separate blight case try Pennypack Long, `slow-gentle-p3002`, care, turn 13 (goldenrod). Compare the actual targets after intervening events. Add fixtures for both before expanding the warning or clarifying its scope. These counts measure the helper alone. Other UI hints may warn of the same events.
   *Fixed after this audit*: the forecast now plays the turn. With `SAMPLES=1` it misses none and adds none.
2. **Test early income and late spending together.** Early hires improved scores in 113 of 144 paired games. Compare one hire, two hires and delayed hiring before changing cost. In the usual care runs, mean effort rose from 45.9 at turn 45 to 83.6 at 60. Across the final ten turns, 6.3 had only End and 5.6 of those ten had no legal add. Only 0.5 were both idle and without a legal add before completing chapter three. The policy deliberately steps back in chapter four. Check player logs and test optional habitat projects before interpreting this as forced inactivity.
3. **Separate difficulty from the deal in balance experiments.** The comment in `level.ts` says cards stay the same. With suffix p3001, the tuple of setting, starting species and ordered deck differed in all 48 usual versus hard or gentle comparisons across places, modes and paces. The full seed drives generation. Compare identical generated boards with only pressure parameters varied in a future experiment. Preserve existing seed playback.
   *Fixed after this audit*, in rules 22. Compared on the same cards, no Hard game of Let them come at the usual pace got past chapter 1, so Hard was changed too. See [game design](game-design.md#how-hard-a-long-game-is).
4. **Check order sensitivity and lifecycle assumptions before adding worlds.** Use the probes below as regression cases. Any change to feeding order or dependencies needs a replay compatibility decision.

## Plant-only thicket trial (task 155, December 2026)

**Result:** one plant kind per turn was selected. In the actual rules-31 candidate the careful player finished 24/24 paired Meadow deals, the same as rules 30. The two-turn-late mower reopened and finished 24/24. This is a bot trial, not player feedback.

On base `b05a208` with this change applied, `DEALS=24 COMMIT=b05a208 npx tsx app/sim/audit/thicket.ts` compared 24 seeds, the base and France packs, Let them come, usual difficulty and 60 turns; it took 12 seconds. It injected one or two open-land **plant kinds** per turn, cascading dependencies, and compared thresholds of six and ten thriving native open-land kinds. The crowding proxy skipped one otherwise scheduled thicket transition when the threshold was met; it did not alter the game engine. Every policy and setting used the same starting board, with no missing pairs. Prompt and late mowing stopped the injected loss below thicket. On rules 30, the careful, prompt and late players each finished 24/24 at both speeds and both thresholds; the no-mowing player finished 0/24. The six-kind threshold delayed at least one transition in 19/24 careful runs versus 18/24 at ten, with one plant per turn. The proxy also tested zero as a control.

The actual implementation uses six thriving native kinds to double the normal pre-thicket step interval, rather than the proxy's skipped transition; it must eventually close. `REAL=1 DEALS=24 COMMIT=b05a208 npx tsx app/sim/audit/thicket.ts` tested the real turn order on the same deals in 9 seconds:

| Rules | Care finished | Prompt finished | Late reopened / finished | Stops mowing finished |
|---|---:|---:|---:|---:|
| 30, unchanged | 24/24 | 24/24 | 24/24 / 24/24 | 0/24 |
| 31, plant loss and crowding | 24/24 | 24/24 | 24/24 / 24/24 | 0/24 |
| Future wood ladder, rules 32 | 24/24 | 24/24 | 24/24 / 23/24 | 0/24 |

The future wood ladder takes eight turns per step from thicket, rather than four, so it leaves plants exposed longer; it is not enabled by rules 31 and needs a separate balance decision. A departing kind can return and leave again. The 60-turn endpoint and these bot policies do not establish human difficulty. The plant-loss warning runs the real next turn, so it includes other simultaneous causes and their cascades. Existing versions are checked separately by replay parity.

For one reproducible opening, `Short code: meadow/wild/long-w1/31/eve2vehep0ea1a4a0ea3a3a0a0e` reaches thicket on turn 8. In the late-mowing run Goldenrod leaves on turn 9; the policy mows back and finishes chapter four on turn 40.

Grass and fern reduced some planted tree seedling survival in a [central Pennsylvania clearcut experiment](https://research.fs.usda.gov/treesearch/15680); it was not a meadow or a measurement of succession speed. Six kinds, the doubling and one departure are game choices, not estimates from that study.

## Earlier direct-departure trial (task 155, December 2026)

**Result: no tested speed of two or three direct departures per turn met the careful-player threshold.** One per turn did, but that is not the requested few. This is a trial outside the game, not a rule change; do not activate a speed on these results.

At commit `a69461d`, [the trial](../app/sim/audit/thicket.ts) paired 24 Meadow deals (`long-w1`–`long-w24`), Let them come, usual difficulty, 60 turns, base and France packs. `DEALS=24 COMMIT=a69461d npx tsx app/sim/audit/thicket.ts` took 12 seconds. The expectation was that the careful player would finish chapter four on as many deals as before, and a two-turn-late mower could still reopen and finish the meadow. There were no missing pairs; every rate within a seed used the same board. Each rate was compared to its own policy at zero staged losses.

The existing care bot is one player. For a controlled test, a second mows immediately upon reaching thicket, a third waits two turns, and a fourth never mows. The first two then return to the care bot, which can buy annual mowing. Their earlier actions are identical between rates, but later actions can differ after losses. The trial removes the first one, two or three open-land species in patch order before each End in thicket or later, including cascades, then plays the normal turn. Mowing below thicket stops this added removal. These are species, not individuals; a lost species can return and be counted again. This ordering and timing are experiment choices, not ecological findings.

| Rules 29 | Departures per turn | Care finished | Prompt finished | Late reopened / finished | Stops mowing finished |
|---|---:|---:|---:|---:|---:|
| Current, no staged loss | 0 | 24/24 | 24/24 | 24/24 / 24/24 | 0/24 |
| Trial | 1 | 24/24 | 24/24 | 24/24 / 24/24 | 0/24 |
| Trial | 2 | 23/24 | 24/24 | 24/24 / 23/24 | 0/24 |
| Trial | 3 | 23/24 | 24/24 | 24/24 / 24/24 | 0/24 |

With two departures, the late player averaged 10.3 direct and 17.3 total losses including cascades, and ended with 83.3 species and 110.6 effort; at zero the averages were 0, 0, 87.0 and 125.7. The largest careful-player regression was `long-w4`: chapter finishes moved from turns 14, 33, 39, 44 to 14, 52, 59, with chapter four unfinished at turn 60. Reordering candidates to put animals first (`ANIMALS_FIRST=1`) still left the careful player at 23/24 for both two and three. The alternative ordering is a sensitivity test, not a recommended ecological rule.

For a reproducible opening, `Short code: meadow/wild/long-w1/29/eve2vehep0ea1a4a0ea3a3a0a0e` was decoded and replayed to the first thicket. In the one-per-turn late trial, Goldenrod was the first direct departure on turn 9; mowing later stopped the trial removal once the field was below thicket. The injected losses are not game moves, so that replay code reproduces the opening, not the experimental continuation. No in-game warning was built or tested.

The reserved `WOOD_RULES` ladder uses an eight-turn rather than four-turn schedule from thicket onward. A sensitivity run used the same rules-29 dealt boards with the unshipped rules-30 flag; it is not a playable rules-30 save. At one per turn the careful player finished 24/24 but the late player finished 23/24; at two or three the careful player finished 23/24. Longer thicket exposure can therefore change the result. Select and validate a genuinely compatible speed and warning on the real implementation before building; preserve all existing saved games and do not accidentally enable the future wood ladder when assigning a version.

## Is there one best way to play? (rules 24, December 2026)

`npm run audit:ways` plays 24 deals in each of the seven places of the map (Let them come, usual pace and difficulty, 60 turns, the start that the map uses), and every way of playing gets the same deals. It takes 40 seconds and gives the same result twice. The Oyster reef is left out, as its work is different. Numbers are the middle of 24 deals.

**Species at turn 60**

| Place | Groups early | From turn 20 | No groups | Cull only | Hunters and cull | Deer left alone | Early, any card | Any card, no care |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Lower Pennypack | 107 | 108 | 97 | 111 | 107 | 51 | 106 | 24 |
| Tinicum Marsh | 77 | 80 | 80 | 79 | 77 | 57 | 78 | 36 |
| Beaver pond | 93 | 98 | 98 | 99 | 92 | 67 | 94 | 48 |
| Meadow | 87 | 79 | 76 | 87 | 88 | 61 | 87 | 8 |
| Backyard wood | 95 | 95 | 85 | 94 | 95 | 58 | 95 | 30 |
| Upper Pennypack | 103 | 101 | 101 | 103 | 103 | 46 | 103 | 31 |
| Élorn | 81 | 83 | 83 | 81 | 82 | 50 | 83 | 40 |

The first five ways choose cards by links and price. "Groups early" also brings hunters back. The run prints the spread, losses, chapters and wins too.

1. **Volunteers: a real choice, and it depends on the place.** Early groups are clearly better in the Meadow (more species than none in 21 of 24 deals, and 10 losses against 40). None is clearly worse in the Backyard wood and Lower Pennypack. At Tinicum, the Beaver pond and the Élorn, waiting or never inviting ends with more species in 13 to 15 of 24 deals. Keep it, and let a place hint at it
2. **Deer: you must act, but how hardly matters.** Leaving them alone finishes no place, with more than 100 losses. Hunters, culling or both end within 7 species of each other everywhere. They differ in effort: with hunters, 25 to 47 more lies unspent each turn late in the game. *Smallest change*: give each its own side effect that a player can see, such as neighbors who object or shrubs that come back sooner
3. **Late effort: there is too much of it.** With early groups, 54 to 134 effort lies unspent each turn from 45 to 60. What could still be bought is mostly another cull, another group, a fence or a nest box. Without groups it is 2 to 55. *Smallest change*: something large to save for, which is [task 54](tasks.md#54-effort-that-cant-be-hoarded)

**Which species you plant hardly matters** ([more below](#does-it-matter-which-species-you-plant)). With the same care, any card that fits does as well as the card with the most links for its price: within 2 species in every place, with chapters at most 4 turns apart. Care decides the game, the cards do not. That is the largest gap for a game about who depends on whom.

**What these players cannot do.** They look one card ahead, never swap, never plan a food chain, and do not try the big works. A person may do better with good cards than this measure of "best card" does. By turn 60 most of the pile has been offered, so early differences can fade; the turns of the chapters say the same, though.

### Does it matter which species you plant?

Two players with the same care: one always takes the **worst** card (fewest links for its price), one **plans** two cards ahead for points, species that become possible, and losses. 24 deals in each of four places.

| Points, worst → plan | Turn 20 | Turn 60 |
|---|---|---|
| Meadow | 104 → 199 | 592 → 596 |
| Backyard wood | 174 → 246 | 527 → 527 |
| Lower Pennypack | 79 → 134 | 493 → 558 |
| Élorn | 143 → 148 | 410 → 405 |

So a good choice helps in the first chapter, and then it fades. **Both players end up planting nearly every card**, 31 to 71 of them, so only the order differs.

Four small changes, tried outside the game's code:

| Change | What it does |
|---|---|
| At most two cards a turn | Backyard wood: 139 → 211 at turn 20. Nothing at the end |
| Each card after the second costs 1 more, then 2 more | The same |
| Two cards that nobody takes leave for good each turn | Too hard: most places never finish a chapter |
| **Room for 24 plants, animals without limit** | **It lasts.** At turn 60, Lower Pennypack 351 → 426, Backyard wood 339 → 432, Meadow 541 → 567, Élorn 378 → 382. Chapter goals would have to fit: the Backyard wood no longer finishes |

**Advice**: limited room for plants. It is true of real land, it makes each plant a choice between species, and it gives keystone plants their worth. The number should come from the place, and a player should be able to replace a plant. It changes the rules, so the player decides first.

### Why the Backyard wood is easy as a daily patch

Over 16 deals, planting at random without any care reaches 59% of the best score there, against 34% in Lower Pennypack. Few of its species depend on one another alone: after 11 losses, 28 species still stand, and 57 of the 67 points for food chains with them. Damage costs little, so 199 of 238 deals are thrown away. The Élorn (52%) and the Meadow (50%) come close behind.

## Does the order of places matter? (rules 24, December 2026)

`npm run audit:trails` lets a simple player finish six places one after another, on 12 maps, in eight orders, four of them by chance. Places it has played help the next ones. It takes under a minute and gives the same result twice.

**No. Today the order hardly matters.** For the six Pennsylvania places all orders take 262 to 272 turns, 4% apart, and end with 494 to 516 species. No order is the quickest on more than 5 of 12 maps, and orders by chance do as well as planned ones.

| | Turns, best to worst order | Species |
|---|---|---|
| Today: six places, help for every neighbor | 262–272 | 494–516 |
| Help for one neighbor only | 262–272 | 488–515 |
| Six of ten places, help for every neighbor | 256–285 | 485–543 |
| Six of ten places, help for one neighbor | 261–285 | 485–524 |

- **A choice of places helps a little.** With ten places, taking the quickest first wins on 6 of 12 maps, and from the springs down ends with the most species. That is a first sign of two orders with different ends
- **Fewer gifts do not help.** The turns stay the same, so a gift is not worth enough to fight over
- **Help from a neighbor is no clear gain.** In today's map a place with help was done sooner 158 times, at the same turn 92 times, and later 134 times. Animals that come early also eat early

**What would make a real choice**: not more places or scarcer gifts first, but gifts that change what a place can do, such as a species that comes only from one neighbor. That is [task 89](#places-that-need-a-neighbor). Then run this again.

**Limits.** A gift for each finished chapter was not tried: no place has more neighbors than it has chapters, so every neighbor would get one. The ten places are the six of today and second copies of four of them. Which places are closed at the start is left out. The player does not plan for what a neighbor needs.

## Daily patches with a goal (rules 24, December 2026)

`npm run audit:goals` tries three starts and four goals for a daily patch of 16 turns: 24 deals in each of seven places, six simple players, with the same result twice. The starts are made in the script, not in the game. Two of its goals were first set higher, at 12 plants and 10 animals. Then some places had only one way to reach them.

| Start | Goal for the day | Deer or weeds first, then plants | All care | All care, no volunteers | Verdict |
|---|---|---:|---:|---:|---|
| **Too many deer**: four, and one plant is gone | At most 2 deer and 10 plants | 83% | 92% | 93% | **Passes** in all seven places |
| **Overrun by weeds**: each weed has spread twice | No weed left and 8 animals | 71% | 95% | 73% | **Passes** in all seven places |
| **Nearly bare ground**: one plant left | 20 species, none lost in the last 4 turns | 30% (deer first) | 58% | 54% | **Passes** in six. In Lower Pennypack only one player does it |

- **Ending turns** never reaches a goal, and planting without care reaches the third in 2% of deals
- **"4 hunters stay" fails**: planting whatever fits does as well as or better than care with weeds, so it rewards luck
- "Passes" means that in each place at least two of the players reach the goal in a quarter of the deals or more

**Built** in [task 127](game-design.md#daily-goals). Goal days alternate with wishes. Lower Pennypack omits bare ground. The score and stars stay. On 8657ad4 plus the goal changes, the ordinary puzzle search met its assigned goal on 144/144 goal days tested. For each of the six released places in the loaded base and France packs, call `puzzleIn` with `scheduledDay` on every other date from January 2 through February 17, 2027. Check `goal.end.wished`. This checks reachability on those deals, not how easily a person will get there.

**Limits.** These players are simple, so a person may find the goals easier. Whether they are fun is for the player to say.

## Volunteers that level up with each chapter (rules 24, December 2026)

An idea of the player: bring in volunteers, but wait for the next chapter to level up. Tried outside the game's code: 24 deals in each of seven places, 60 turns, with players who hire at once, plant first, hire only one group, or never hire. Numbers are the middle of 24 deals.

**Hiring at once: today, and with one more group allowed in each chapter**

| Place | Turn of chapter 1 | Losses |
|---|---|---|
| Lower Pennypack | 23 → 16 | 11 → 6 |
| Tinicum Marsh | 24 → 18 | 6 → 3 |
| Beaver pond | 16 → 11 | 22 → 15 |
| Meadow | 19 → 14 | 8 → 9 |
| Backyard wood | 15 → 15 | 27 → 17 |
| Upper Pennypack | 18 → 13 | 11 → 7 |
| Élorn | 20 → 16 | 9 → 4 |

1. **It removes a trap.** Three groups cost 27 effort. Whoever hires them first plants late, and finishes chapter 1 four to seven turns later in six of seven places
2. **The first group should not wait.** With none before chapter 2, the Meadow loses 37 species instead of 9, and the Backyard wood and Meadow finish less often
3. **Groups two and three hardly matter.** A player who stops at one group does as well in species, points and chapters nearly everywhere. The Meadow is the exception, with 29 losses against 9. The others mostly add effort that is never used

So the order of the levels is right, but **a new level has to do something new**, and not only give 1 more effort. For example: level 1 helps with the work, level 2 keeps weeds out, level 3 looks after deer or water by itself. That is part of the [learning tree](learning-tree.md).

**Limits.** Simple players, who save for a group before anything else when they "hire at once". Training is still bought apart, as today.

## Matched deals

Daily games used March 1–6, 2027 in each of six locations. Cards buys random affordable species. Random care adds maintenance to that strategy. Care keeps maintenance and ranks affordable species by (1 + links + unlocks) divided by cost. All randomness is seeded. Figures are means except counts of wishes achieved.

| Daily policy | Score | Stars | Species | Losses | Wish achieved |
|---|---:|---:|---:|---:|---:|
| Cards | 50.5 | 0.8 | 17.7 | 12.9 | 10/36 |
| Random care | 96.6 | 1.9 | 27.4 | 3.4 | 21/36 |
| Care | 100.4 | 2.0 | 27.8 | 3.3 | 21/36 |

Care beat random care 21 times, tied three and lost 12. Managing threats appears more valuable here than fine tuning card selection. The comparison bundles multiple actions.

Long and Wild used six suffixes p3001–p3006, both paces and three difficulties for 60 turns. On usual difficulty each board also ran three alternatives. Care saves for up to two volunteers early, prioritizes hunting, culling when needed, crews and habitat work, then buys species. It can wait to afford a priority. It skips swaps and landscape expansion. Without hunting it still culls and can fence. Without volunteers it can still hire a weeding crew.

| Usual policy | Score | Species | Losses | Effort left | Reached chapter 4 | Care scored higher / tied / lower |
|---|---:|---:|---:|---:|---:|---|
| Care | 571.1 | 91.0 | 11.3 | 83.6 | 124/144 | — |
| Cards | 132.2 | 29.0 | 92.7 | 10.0 | 0/144 | 144 / 0 / 0 |
| Without volunteers | 453.8 | 77.8 | 13.9 | 22.8 | 81/144 | 113 / 2 / 29 |
| Without hunting | 562.5 | 89.9 | 10.6 | 61.2 | 123/144 | 68 / 22 / 54 |

Hunting saved effort but barely moved chapter reach. Every no-hunt run used culling, compared with 72 care runs. Neither individual action was universally best. These policies change subsequent purchases too. Six seeds per configuration cannot establish optimal play.

### Location differences

Care across both modes, both paces and all levels. Losses count events, including repeated losses. Cascades are the subset with an `after` record.

| Deck | Final species | Losses | Cascades | Reached chapter 4 |
|---|---:|---:|---:|---:|
| pennypack | 88.7 | 25.6 | 4.0 | 47/72 |
| tinicum | 78.3 | 10.5 | 2.9 | 32/72 |
| beaver_pond | 102.3 | 9.9 | 1.4 | 64/72 |
| meadow | 86.5 | 10.0 | 2.1 | 59/72 |
| backyard_wood | 86.6 | 28.3 | 4.5 | 64/72 |
| elorn | 86.6 | 8.9 | 2.3 | 62/72 |

Tinicum merits a review of unmet goals even with relatively few losses. Inspect the raw `blocked` lists before lowering thresholds. Backyard Wood is a useful stress case for recovery after disturbance.

## Ecology checks

- **Dependency depth.** In the five-species probe one grazer eats either plant, one requires plant A and a predator eats either grazer. Deer removing A dislodge just the specialist. Losing both plants removes both grazers and then the predator. Both forecasts agree with play. The engine repeats removal until every survivor has its requirements. This tests a short chain with alternatives, without cycles.
- **Growth and limits.** In `population.ts`, ordinary animal room is bounded by habitat, risk and half the available mature food count rounded down, with a minimum of one. Growth slows near capacity. Excess counts lose half the excess rounded up. Unhunted herbivores have a distinct boom and decline rule. Multiple consumers can each count the same food toward capacity. A shared food budget would change that outcome substantially.
- **Predation.** After simultaneous breeding, consumers feed in patch order on the most numerous available target, taking one per three consumers rounded up and sparing three prey. Starting all five at six with room six, generalist first leaves plant counts (3, 6). Specialist first leaves (4, 4). A meal can go partially unfilled. Ordinary feeding alone cannot eliminate prey. Test whether introducing species in a different order should confer this advantage.
- **Catalog scope.** Across all 1,647 source interactions including draft content, 31 specify an actor stage (`by`) and 275 specify parts taken (`takes`). These can inform wording. The engine has no separate larval populations or egg stocks. Droppings-only links are explicitly excluded from consumption. `collectNeeds` pools foods, then critical dependencies by verb, and returns no needs without food. It does not enforce `fulfillment: all`. Current records specify only any or leave it unset. Add a validation case before authoring all-provider requirements.
- **Future UK maps.** Test a Firth oyster reef as a home provider with alternate seagrass shelter, and wet woodland as a humidity-dependent habitat. For an English beaver and water vole scenario distinguish local wet banks from downstream flood peaks. A single patch water level cannot demonstrate downstream flood mitigation. These are design hypotheses.

## Reproduce

From the repository root with dependencies installed, run the following outside CI.

```sh
npm run --silent audit:simulation > /tmp/patch-audit.json
node app/sim/audit/report.mjs < /tmp/patch-audit.json
npm run --silent audit:probes
```

Set SAMPLES=1 for a smoke run (range 1–28). The runner checks accepted moves, unique residents, positive integer counts, identical replay and debug move round trips against the supplied board. It does not test reconstructing a board from a shared code. The report groups raw runs by policy, place and mode/pace/level.

### Scaling

Node 26.10.0, local milliseconds per call, median / 95th percentile of 50 ten-call batches after ten warmups. Each snapshot repeats the five-species web with one edge per species on average. The same starting state is reused. Timings exclude rendering, dealing, long-game events and mass losses.

| Residents | End | Forecast | Score |
|---:|---:|---:|---:|
| 50 | 0.062 / 0.089 | 0.010 / 0.013 | 0.037 / 0.045 |
| 100 | 0.112 / 0.128 | 0.021 / 0.024 | 0.067 / 0.080 |
| 200 | 0.258 / 0.276 | 0.058 / 0.066 | 0.129 / 0.146 |

No immediate reason to optimize these sparse turns. Profile dense real webs and UI work on a phone before setting a performance budget.

## Weekly comparison

[Weekly simulation](../.github/workflows/simulation.yml) runs on Mondays and by hand. It reads the last successful main artifact or the [initial baseline](../app/sim/audit/baseline.json). Download the new simulation artifact for all 42 means. The job never pushes. A movement alone cannot fail it.

The care policy plays six daily boards per place and twelve games per long or wild level (six seeds, both paces). Comparing March 1–6 with 7–12 and suffixes 3001–3006 with 3007–3012 at 60147e1, rules 22, base and France, the largest score and species shifts were 17.5% and 11.5%. Use **over 25%** relative to the earlier mean, including any increase from zero. Losses crossed this in 15 of 42 rows, so treat them as clues. Weekly runs reuse identical seeds. Runner time includes startup and varies with load. Only compare timing across similar hosts.

The input labels compare the code in `app/src/lib`, LONG_RULES and the four source files for the two packs. They cannot attribute cause or rule out changes to helpers and bots. Reproduce from the repository root.

```sh
npm run --silent audit:simulation > /tmp/runs.json
node app/sim/audit/weekly.mjs /tmp/runs.json /tmp/current.json app/sim/audit/baseline.json
```

## Places that need a neighbor

Trial for [task 89](tasks-done.md), December 2026. `npm run audit:waits` lets a simple player play each of the seven places on 24 maps, then puts the map together from those games in all 5,040 orders. Two places stop after chapter 3 until something real arrives:

- **Lower Pennypack waits for eels.** They swim up from the sea, so the creek's mouth has to finish chapter 2 first
- **Tinicum Marsh waits for open dams.** The player goes back to Lower Pennypack and pays for the opening that the game already has

| Rule | Orders that get stuck | Turns for four places | Turns for all seven | Turns before the wait ends |
|---|---:|---|---|---|
| As today | 0 | 196 (150–321) | 330 (288–400) | – |
| Lower Pennypack waits | 0 | 207 (154–321) | 330 (288–400) | 83 (24–313), in half of the games |
| Tinicum waits | 0 | 198 (150–325) | 331 (288–404) | 9 (0–62) |
| Both | 0 | 211 (154–327) | 331 (288–406) | 84 and 9 |

Middle, with least and most in brackets.

- **Nobody gets stuck**, and the whole map takes about one turn longer. The turns of a wait are played elsewhere
- **Four places take up to 15 turns longer**, which matters if four finished places open the next map
- **Start with Tinicum.** Its dams, eels and sources are in the game, and the wait is short. Lower Pennypack can follow once the mouth is out of development. Its wait can last most of the map, so the box on the map has to keep saying what is missing
- **The passage must bring the eels itself.** In these games no eel ever did well at the mouth, so waiting for one to thrive there would never end

**What this does not show.** The places are played apart, so what neighbors give each other is left out. The player always goes to a place that can go on. A chapter not finished by turn 120 counts as finished then. Whether the wait is fun needs a player.

## Native plants that smother weeds

The player's idea, December 2026: at some level, native plants should smother the weeds. `npm run audit:known` tries it outside the game's code: 24 deals in each of seven places, for 90 turns. From a number of thriving native plants on (7 or more of a kind), each weed loses a step a turn and does not grow back.

A careful simple player **without the trained group**:

| Place | End of chapter 3, with and without the group | Turns with weeds, by hand only | With smothering from 20 kinds | It starts at turn |
|---|---|---:|---:|---:|
| Backyard wood | 37, 36 | 18 | 9 | 16 |
| Beaver pond | 39, 38 | 18 | 5 | 15 |
| Meadow | 47, 39 | 19 | 8 | 22 |
| Upper Pennypack | 36, 35 | 15 | 6 | 19 |
| Lower Pennypack | 37, 37 | 19 | 10 | 29 |
| Pennypack mouth | 43, 43 | 19 | 11 | 32 |
| Tinicum Marsh | 46, 44 | 19 | 11 | 28 |

- **It works everywhere.** Ten turns in a row without a weed after chapter 3 then happen in all 168 deals but one. Today the Meadow, the Beaver pond, Tinicum and the Pennypack mouth never have that, even with the trained group
- **It has to be earned.** With random cards and no care, some games reach 15 kinds for a moment, but none ever holds ten clean turns
- **10 or 15 kinds is too soon.** Weeds then fade around turn 10 to 15 in most places, before they have mattered. 20 is better, and it may start only in chapter 3
- **Today's trained group does not keep a patch cleaner** than pulling by hand, for this player: 15 to 20 turns with weeds either way. It saves clicks, and chapter 4 asks for it by name. That is why no game without it ends chapter 4
- **The nursery is not needed.** Without it, every place ends chapter 4 at the same turn or one later

### Which set of plants?

Sources point to shade and ground cover, not to a number of kinds ([task 91](https://github.com/adrien59cadri/living-patch/pull/325)). So the same test with layers, only from chapter 3 on. Trees, shrubs and vines shade; all other plants cover the ground.

| Set of thriving kinds | Holds ten clean turns after chapter 3, of 24 deals |
|---|---|
| 4 that shade, 6 on the ground | All, in all seven places |
| **6 that shade, 8 on the ground** | All in six places, 16 in the Meadow |
| 8 that shade, 10 on the ground | All in the three woods and creeks of the Pennypack. 0 in the Meadow, 2 in Tinicum, 13 at the Beaver pond, 22 at the mouth |
| **12 on the ground** | All, in all seven places |

**Proposal: 6 that shade and 8 on the ground in woods and on banks, 12 on the ground in fields, ponds and marshes.** It starts between turn 20 and 32, so weeds matter first: 7 to 12 turns with weeds, against 15 to 19 by hand only. **The start in chapter 3 is needed.** Without it, 6 ground plants keep Tinicum free of weeds from turn 2, even with random cards.

**Built with rules 25, and measured again** (24 deals each, now with the Élorn). Ten clean turns after chapter 3, for a player without the trained group:

| Place | Rules 24 | Rules 25 | Smothers from turn | Turns with weeds, before and now |
|---|---:|---:|---:|---:|
| Backyard wood | 24, at turn 48 | 24, at turn 37 | 30 | 18, 11 |
| Lower Pennypack | 24, at turn 84 | 24, at turn 37 | 31 | 19, 10 |
| Upper Pennypack | 24, at turn 37 | 24, at turn 36 | 25 | 15, 7 |
| Pennypack mouth | 0 | 23 | 32 | 19, 10 |
| Tinicum | 0 | 24 | 30 | 19, 9 |
| Beaver pond | 0 | 24 | 20 | 18, 7 |
| Meadow | 0 | 24 | 31 | 19, 9 |
| Élorn | 0 | 22 | 27 | 18, 8 |

Chapter 4 can now be finished without the trained group: in 0 deals before, in 22 to 24 now. With everything known, all chapters end at the same turn as before, or up to 2 turns sooner. Random cards never get there.

**Limits.** The number of kinds is a game number, not from a source. What was read since points to shade and ground cover, not to a number of kinds ([task 91](https://github.com/adrien59cadri/living-patch/pull/325)). A person may forget a weed that the simple player always pulls.

## A mown third and an unmown refuge (task 194)

Expect rotation to maintain cover more often than repeatedly cutting the same third for the same effort. [Meadow evidence](sheets/pennsylvania.md#meadow) supports trying a rotation. Neither the local comparison nor wildlife guidance supplies these costs, timings or effects.

Run `npx tsx app/sim/audit/meadowRefuge.ts` (7.1 seconds after a one-deal smoke run). Base 9fe65bf, rules 37, base pack, Let them come, care without normal mowing, 48 turns. Five policies start the same 24 archive Meadow deals, long-w1 through long-w24. All pairs present. Card choices can diverge after spending. No movement or supplies from other patches.

Start three equal parts at age zero. Starting at turn 6, pay four per third every two turns, or twelve every six turns for all three. Skip unaffordable cuts. After three rotating cuts the automatic policy buys a plan for twenty when affordable. Subsequent cuts are free. At the start of each End, the oldest part sets the whole board's woody step, one per four turns, capped at thicket. The normal End still runs. A refuge is aged three to seven. From End 13 require six consecutive checks with a refuge, no part aged eight, three open-ground plant kinds and four animal kinds.

| Policy | Met / 24 | Thirds cut | Effort paid | Ends without refuge / 864 | Total losses |
|---|---:|---:|---:|---:|---:|
| Leave alone | 0 | 0 | 0 | 864 | 1344 |
| Whole | 0 | 162 | 648 | 654 | 915 |
| Same third | 0 | 504 | 2016 | 864 | 1117 |
| Rotate | 24 | 504 | 2016 | 0 | 330 |
| Rotate then automate | 24 | 504 | 1444 | 0 | 371 |

On long-w1 both rotations first passed at End 18. Automation saved 32 effort but losses rose from eight to ten. All 24 bought the plan. Offer it as an option after learning rotation. Cutting everything together can never provide six consecutive refuge checks under this definition. The test measures scheduling, with a strong penalty for even one old part. It does not simulate flowering, nesting, wildlife survival by parcel or a new campaign deal. Require a separate playable trial with the actual story deck and two beat goals before unlocking the card.

Under rules 38 at dbc3c55 the one-deal smoke run and 24-deal rerun (9.3 seconds) reproduced every reported value across all five policies.

### Playable story meadow (194)

Run `npx tsx app/sim/audit/storyMeadow.ts`. Compare the same 24 lawn deals (dry2 and w1–w23) for up to 60 turns. Both players invite volunteers, start cutting at turn six and reserve four effort for the next cut. They pull weeds and reduce deer directly. One saves for the automatic rotation after the first three cuts. Both completed 24/24, with 24 hires in the automatic arm. Replaying each move list reproduced its final state. At 9 effort both finished dry2 at turn 25. The paid plan freed the player from scheduling later cuts. Through completion the plan recorded 109 losses including repeats against 140 manually, fewer in 11 deals and more in three. This is the same price as the paid mowing trial for task 140, with a two-turn rotation adapted to the story refuge. The group learns one job locally.

I also tested prices of 12, 15 and 20 on the same deals before choosing 9. All finished, with 122, 155 and 175 losses respectively. At 20 the paid run on dry2 took until turn 33. Saving for the plan delayed planting. Longer runs expose the patch to more turns of risk. These comparisons informed the price, so the 24 deals are not an independent validation sample.

An exploratory manual policy that started at turn two and spent on other work without reserving the cut price finished only 7/24 by turn 60. Several priorities changed together, so that comparison cannot isolate a price effect. The earlier parcel comparison tests the refuge assumption. These game outcomes do not measure wildlife response.

### Expanded level targets (197)

Before tuning, use the 48 paired indices from the creek audits at Gentle, Usual and Hard. Keep 120 and 80 turns respectively for the creeks and allow 60 each upstream. Retain the rules-37 Usual benchmark of 46/48 careful completions per patch, also aim for 46 on Gentle and at least 40 on Hard. Require at least 40 complete four-patch routes on Gentle and Usual, 32 on Hard, in either order. No early entry, no order-dependent deals or required imports. Manual rotation must work without paid mowing. A locked runoff source must prevent a lasting recovery. Record beat times, losses and unused effort even when a run fails. These are engineering targets for bots, not measured player preferences.

### First level in both orders (195 and 197)

Run `SAMPLES=1 npx tsx app/sim/audit/expandedLevel.ts` for a smoke test and omit the override for 48 pairs per difficulty. Base pack only, rules 38, game at d886e87, with the audit and guidance in this change. Targets were set at b126a06. The full run took 309.6 seconds while other checks were running. No missing pairs. These are bot trials, not player ratings.

Use indices 1–48 for `story001`…`story048`, `dry1`…`dry48`, `w1`…`w48` and `pond1`…`pond48`. Difficulty changes pressure. Replay the attentive creek and basic dry-creek moves. Before each creek the audit rejects early attempts to open both upstream patches. After both creeks, open each route with its saved techniques, pair the seeds and verify that the starting species and deck still match the standalone games. The phone tests also play every beat in both orders through the interface.

#### All nine beats

Every row includes 48 independent patch trials, including patches that failed to open in the route trial. Beat turns are upper medians among runs reaching that beat, measured from patch start. Losses count repeated losses too. Unused effort is the mean sum of the effort left before each End, not the final wallet. Both means include runs stopped at the turn limit.

| Difficulty | Patch and policy | Finished | Beat turns | Mean losses | Mean unused effort |
|---|---|---:|---|---:|---:|
| Gentle | Creek | 48 | 14 / 22 | 5.06 | 79.98 |
| Gentle | Dry creek | 48 | 13 / 21 / 43 | 2.1 | 672.54 |
| Gentle | Meadow, manual only | 48 | 11 / 19 | 5.71 | 77.58 |
| Gentle | Manual plus yearly hunt | 48 | 11 / 22 | 5.21 | 101.94 |
| Gentle | Manual plus hunt and crew | 48 | 11 / 32 | 6.08 | 243.98 |
| Gentle | Meadow, automatic | 48 | 11 / 19 | 5.88 | 54.77 |
| Gentle | Automatic plus yearly hunt | 48 | 11 / 22 | 5.25 | 66.81 |
| Gentle | Automatic plus hunt and crew | 48 | 11 / 27 | 5.6 | 117.5 |
| Gentle | Pond, including skimming | 48 | 11 / 17 | 5.15 | 73.17 |
| Gentle | Pond, no skimming | 48 | 12 / 18 | 5.73 | 67.27 |
| Usual | Creek | 48 | 14 / 23 | 5.33 | 73.17 |
| Usual | Dry creek | 46 | 14 / 23 / 43 (46 reached) | 2.31 | 719.5 |
| Usual | Meadow, manual only | 48 | 11 / 25 | 6.21 | 99.5 |
| Usual | Manual plus yearly hunt | 48 | 11 / 23 | 5.35 | 108.67 |
| Usual | Manual plus hunt and crew | 48 | 11 / 32 | 5.48 | 245.27 |
| Usual | Meadow, automatic | 48 | 11 / 23 | 5 | 54.23 |
| Usual | Automatic plus yearly hunt | 48 | 11 / 23 | 5.23 | 68.13 |
| Usual | Automatic plus hunt and crew | 48 | 11 / 27 | 5.23 | 118.69 |
| Usual | Pond, including skimming | 48 | 13 / 20 | 8.56 | 74.06 |
| Usual | Pond, no skimming | 48 | 15 / 20 | 8.25 | 67.25 |
| Hard | Creek | 48 | 16 / 26 | 9.19 | 73.85 |
| Hard | Dry creek | 48 | 16 / 25 / 45 | 2.19 | 511.77 |
| Hard | Meadow, manual only | 4 | 11 / 23 (4 reached) | 5.67 | 277.44 |
| Hard | Manual plus yearly hunt | 37 | 11 / 26 (37 reached) | 5.69 | 168.48 |
| Hard | Manual plus hunt and crew | 48 | 11 / 32 | 5.48 | 251.75 |
| Hard | Meadow, automatic | 48 | 11 / 27 | 6.06 | 63.85 |
| Hard | Automatic plus yearly hunt | 48 | 11 / 24 | 5.44 | 68.56 |
| Hard | Automatic plus hunt and crew | 48 | 11 / 27 | 5.46 | 118.42 |
| Hard | Pond, including skimming | 48 | 13 / 21 | 7.98 | 75.73 |
| Hard | Pond, no skimming | 48 | 15 / 21 | 8.67 | 68.73 |

#### Routes and locks

Both routes use the same pond care with skimming. Automatic rotation uses individual culls and weed pulls. The manual route saves for the yearly hunt and trained weed crew. For each route the denominator is 48, including blocked starts. Time, losses and unused effort below are mean totals across all four patches for completed routes only. The longest completed route gives its deal index.

| Difficulty | Mowing | First upstream | Finished | Turns | Losses | Unused effort | Longest (index) |
|---|---|---|---:|---:|---:|---:|---|
| Gentle | Automatic | Meadow | 48 | 107.62 | 20.40 | 876.33 | 137 (36) |
| Gentle | Automatic | Pond | 48 | 107.62 | 20.40 | 876.33 | 137 (36) |
| Gentle | Manual | Meadow | 48 | 116.12 | 20.42 | 1035.71 | 144 (36) |
| Gentle | Manual | Pond | 48 | 116.12 | 20.42 | 1035.71 | 144 (36) |
| Usual | Automatic | Meadow | 46 | 112.61 | 21.54 | 802.54 | 132 (39) |
| Usual | Automatic | Pond | 46 | 112.61 | 21.54 | 802.54 | 132 (39) |
| Usual | Manual | Meadow | 46 | 118.11 | 23.11 | 965.28 | 136 (39) |
| Usual | Manual | Pond | 46 | 118.11 | 23.11 | 965.28 | 136 (39) |
| Hard | Automatic | Meadow | 48 | 120.00 | 24.73 | 720.44 | 144 (11) |
| Hard | Automatic | Pond | 48 | 120.00 | 24.73 | 720.44 | 144 (11) |
| Hard | Manual | Meadow | 48 | 122.04 | 25.44 | 877.90 | 152 (11) |
| Hard | Manual | Pond | 48 | 122.04 | 25.44 | 877.90 | 152 (11) |

#### Pond controls

Each cell gives finishes out of 48, mean losses and mean unused effort. Source-only and skim-only players invite volunteers and do the named job without planting. Buffer-only uses care without source control or skimming. The access control does everything in the no-skimming strategy except open the casting spot. These are incomplete strategies, not estimates of treatment effects. Accumulated unused effort grows quickly when a bot stops spending.

| Difficulty | Source only | Planted edge only | Skim only | Access locked |
|---|---|---|---|---|
| Gentle | 0 / 5.94 / 5960.63 | 0 / 9.69 / 3939.54 | 0 / 5.94 / 3065.29 | 0 / 12.63 / 2353.83 |
| Usual | 0 / 4.94 / 5948.38 | 0 / 15.04 / 3692.81 | 0 / 4.94 / 3059.67 | 0 / 18.4 / 2133.83 |
| Hard | 0 / 4.9 / 5948.38 | 0 / 14.71 / 3410.17 | 0 / 4.9 / 3059.67 | 0 / 18.33 / 2109.69 |

#### Decision and outliers

Keep the prices and timings. The careful routes passed every predeclared threshold. In all 142 indices reaching the choice, reversing the order gave identical per-patch completion turns, actions used by type, losses and unused effort for each mowing policy. The pond needs no other patch's species. Crossing, dispersal and carrying water or food to other patches were outside this trial.

- Usual missed on `long-dry13~dry_thicket` and `long-dry30~dry_thicket`. They reached beat two on turns 27 and 69, lost four kinds each and missed beat three by the turn-80 cutoff. Their cumulative unused effort was 3,265 and 3,443. A timeout does not establish that the deal is unwinnable. Hard taking longer on the creeks but finishing more deals shows why difficulty cannot be ranked by finishes alone.
- Hard manual mowing with one-off care reached the first beat 48 times but finished only four. On `long-hard-w1~lawn` the bot kept rotating, culling and pulling weeds without planting a card. The yearly hunt alone improved the sample to 37 finishes. Adding crew training reached 48, with w1 finishing on turn 32 versus turn 30 with automatic rotation alone. This motivated the hint about saving effort for help. The support policies were tried after observing the failures, so this is a retest on the same deals.
- Skimming is optional. On Usual it brought the first pond beat forward two median turns but left the finish median unchanged. In `long-pond35~bloom` it delayed completion by eight turns, the largest paired delay. The largest loss increase was five on Gentle pond47 and Hard pond7. Spending changes the following moves too. In all 144 no-access games the first beat was reachable but the pond stayed unfinished. Reducing the source alone, keeping only a buffer or skimming repeatedly did not replace the combined treatment.

### Herd reduction on turn one (207)

Rules 41, base pack, same seeds, policies and measures as [the first level in both orders](#first-level-in-both-orders-195-and-197). Run `npx tsx app/sim/audit/expandedLevel.ts`, then repeat with `CULL_START=1`. Start each with `SAMPLES=1` to check the route. The full trials took 333 and 329 seconds, with 48 paired deals per difficulty and no missing runs. The regular player saves for help when the first invitation is too expensive. The second player first spends 3 of 5 effort reducing the opening herd from six to four, then follows the same policy.

| Difficulty | Opening | Creek wins | Median turns to beats 1 / 2 | Mean losses | Mean unused effort | Full routes out of 48, either order |
|---|---|---:|---|---:|---:|---:|
| Gentle | Save | 48 | 14 / 22 | 5.06 | 79.98 | 48 |
| Gentle | Reduce | 48 | 14 / 25 | 7.21 | 62.58 | 48 |
| Usual | Save | 48 | 14 / 23 | 5.33 | 73.17 | 46 |
| Usual | Reduce | 48 | 14 / 23 | 5.71 | 62.90 | 46 |
| Hard | Save | 48 | 16 / 26 | 9.19 | 73.85 | 48 |
| Hard | Reduce | 48 | 15 / 25 | 8.98 | 62.98 | 48 |

Early reduction gives a real choice. It delayed the median Gentle finish by three turns, tied on Usual and saved one turn on Hard. Both openings cleared the route targets with paid mowing or supported manual mowing. Dry creek deals 13 and 30 still stopped both Usual routes. All other patch summaries matched across openings, including the existing difficulty of manual mowing alone on Hard (4 of 48). No other prices or goals changed.
