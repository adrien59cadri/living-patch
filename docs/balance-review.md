# Balance and plan review

December 2026, rules 26. A review only: no code, rule or saved game changed. The task list is not changed either.

**In short.** The game works, and leaving land alone is not a way to win. But the last two chapters ask nearly the same of every place, so a Beaver pond can be won after it was drained, and six of nine places can be won with one recipe. On Hard, four places were never finished. Fix those three before adding places or features.

**How it was measured.** `audit:ways`, `goals`, `waits` and `trails`, plus a temporary script (not committed): nine places, 24 deals each, 90 turns, about 30 ways to play. "Careful player" is the audit's simple player. It looks one card ahead and never plans a food chain. Tables show **Let them come** on Usual unless they say otherwise. The Oyster reef was only read, not simulated. 🤖 marks findings that depend on this simple player. 📜 marks those that follow from the rules themselves.

## The five biggest problems

### 1. A place can be won as something else 📜

From chapter 3 on, no goal of a changing place names its land. Chapter 4 is the same in every place but the Oyster reef: deer and weeds looked after, 5 turns without help, 90% of the species still here.

| Place | What the player did | Finished, of 24 | As what |
|---|---|---:|---|
| Beaver pond | Drained it on purpose | **24** | Dry meadow, all 24 |
| Beaver pond | Ordinary care | 24 | Pond 16, marsh 5, wet meadow 1, dry meadow 2 |
| Meadow | Mowed by thirds, stopped in chapter 4 | 24 | **Thicket 11**, some shrubs 11, open 2 |
| Meadow | Stopped mowing in chapter 3 | 2 | Thicket |
| Meadow | Never mowed | 0 | – |
| Backyard wood | Never cut | 0 | – |

- **Does the game push all land toward one type? No.** Turning into a thicket is punished: a Meadow let go falls from 86 to 38 species. The hole is at the finish line, not in the reward.
- **The pond is worse than the Meadow.** Its chapter 2 goal accepts either four beavers or a fully drained meadow. Draining wins as often as care does, and in a Long game more often (24 against 19).
- **The unfinished wood rules would open the hole wide.** With `WOOD_RULES` switched on in the test, stopping in chapter 3 finishes 16 of 24 instead of 2, and 14 of them as **young woods**. So task 153 must come first.

**Fix.** One "still itself" goal in chapters 3 and 4, for new games: the Meadow and the worn-out field have no thicket, the Beaver pond is at least a marsh, the Backyard wood has light on its floor. Drop "drained" from the pond's chapter 2 goal. A change stays possible as an accident: the game warns, shows the way back, and chapter 4 waits. **Changes rules.**

### 2. Six of nine places are won by one recipe 🤖

Two volunteer groups, one hunt, pull weeds, train the group, plant what fits. No mowing, cutting, dam or pond:

| Finished without any work on the land, of 24 | |
|---|---|
| Tinicum, Beaver pond, both Pennypacks, Pennypack mouth | 24 each |
| Élorn | 22 |
| Meadow, worn-out field, Backyard wood | **0** |

The three at 0 are the model to copy: there the land itself is the job. The worn-out field is still the Meadow again: the same species list, the same goals from chapter 2, and patches that end 97% alike. The Pennypack mouth shares 99% of its list with Lower Pennypack.

**Fix.** One late job for each place, which no other place asks and generic care does not meet. That is task 88, made smaller: one goal for each place, no new kinds of helpers yet. Keep the worn-out field in development until soil (task 142) makes it differ. **Changes rules.**

### 3. Hard cannot be finished in some places 📜 🤖

One invader comes every 3 turns, and chapter 1 or 2 asks for "3 turns without an invader". I tested a perfect weeder, which clears every weed each turn for free. In Tinicum, the Pennypack mouth and the worn-out field it never got more than 2 clear turns in a row in 17 or 18 of 24 deals, and 3 at best in the others. In the two Pennypacks and the Backyard wood 5 or more are possible, but only while a tree pest finds no tree to attack.

| Finished, of 24 | Gentle | Usual | Hard | Hard, invader every 4 turns |
|---|---:|---:|---:|---:|
| Lower Pennypack | 24 | 23 | **0** | 24 |
| Tinicum | 24 | 24 | **0** | 24 |
| Pennypack mouth | 24 | 24 | **0** | 24 |
| Worn-out field | 24 | 24 | **0** | 24 |
| Upper Pennypack | 24 | 24 | **6** | 24 |
| Backyard wood | 22 | 22 | 14 | 22 |
| Meadow, Beaver pond | 24 | 24 | 24 | not run |
| Élorn | 20 | 22 | 23 | not run |

Long games show the same wall. Where the goal is not asked, Hard is no harder: levels change the finish by a few turns only.

**Fix.** Every 4 turns on Hard, or ask for 2 clear turns there (also works: 22 to 24 of 24). That makes Hard possible, not yet hard. **Changes rules**, but it is small.

### 4. One purchase solves a problem for good

| Problem | What wins | What it makes pointless |
|---|---|---|
| Deer 📜 | **Hunt, 7 effort, once.** The herd then stays at 2, and deer browse only from 3 | Later culls, plant fences, the deer fence (25). Culling instead costs 30 to 50 effort and still needs a fence or hunt to finish |
| Weeds 🤖 | Pull 3 to 6 times, then **native cover** from chapter 3 on | Training the group (20). Skipping it finishes almost as often, at the same turn or up to 10 turns sooner |
| Plants 🤖 | Nothing | The nursery (15). Skipping it costs 0 to 4 turns |
| Shade 🤖 | Gap plan (20) | No choice: cutting without the plan finished 0 of 24 |
| Mowing 🤖 | Plan (20) or by thirds | **A good choice.** Both finish. The plan is slower, but keeps the thicket away |
| Water 🤖 | – | A pond adds 7 to 13 species in the two Pennypacks. No water work is ever needed to finish |

**Volunteers are not dominant.** With 0, 1, 2 or 3 groups the player finishes 22 to 24 of 24 in six places. One group is as quick as two almost everywhere. None is 8 to 15 turns slower in the Backyard wood and the two Pennypacks. A third group rarely helps.

**The trained group is not useless.** It pulls one weed a turn for free. A player who never pulls by hand needs it: with it, five of seven such places go from 0 to 24 (Lower Pennypack 23), but the worn-out field and the Backyard wood stay at 0, as they ask for clear turns in chapter 1, before training is offered. For everyone else the 20 effort comes back too late.

**Fix.** Make the hunt last a set number of turns, or keep the herd at 3 where deer are the theme, such as Upper Pennypack. Give the trained group a job that native cover cannot do (task 140). **Changes rules.**

### 5. From chapter 3 on there is little left to decide 🤖

| Turn when each chapter ends (median) | 1 | 2 | 3 | 4 | Turns with nothing to add, ch. 1 / 2 / 3 / 4 | Effort unspent at turn 60 |
|---|---:|---:|---:|---:|---|---:|
| Lower Pennypack | 20 | 29 | 37 | 42 | 11 / 4 / 19 / 34% | 87 |
| Upper Pennypack | 15 | 24 | 36 | 41 | 15 / 0 / 9 / 30% | 109 |
| Backyard wood | 14 | 31 | 37 | 42 | 13 / 10 / 35 / 33% | 100 |
| Pennypack mouth | 22 | 32 | 42 | 47 | 11 / 45 / 59 / 92% | 114 |
| Beaver pond | 12 | 20 | 38 | 44 | 10 / 32 / 62 / 90% | 147 |
| Tinicum | 21 | 26 | 44 | 49 | 42 / 76 / 93 / 100% | 169 |
| Meadow | 17 | 37 | 47 | 52 | 6 / 36 / 82 / 96% | 113 |
| Worn-out field | 19 | 41 | 48 | 53 | 6 / 40 / 88 / 100% | 112 |
| Élorn | 19 | 25 | 55 | 60 | 39 / 80 / 90 / 100% | 164 |

- Chapter 4 is 5 turns of pressing End, everywhere
- Which card you take hardly matters: the best and a random fitting card end within 2 species. Nearly every card gets planted, so **more species in a deck dilute the choice**
- **Long games are better paced.** Cards rarely run out before chapter 4, and 8 to 77 effort is left

**Fix.** Room for a limited number of plants. It is the one change in the [earlier trial](simulation-audit.md#does-it-matter-which-species-you-plant) that made good choices last. The Backyard wood no longer finished in it, so its goals must be fitted. Then task 54. **Changes rules.**

## Every place: what it takes to win

| Place | What only it asks | Can it be won as other land? |
|---|---|---|
| Lower Pennypack | A living bank (ch. 1) | No. A pond or a dam can join the creek |
| Upper Pennypack | Few deer, plants under the trees | No. It stays a wood, often with a pond |
| Backyard wood | Light on the floor (ch. 2) | No |
| Beaver pond | Settled water (ch. 2) | **Yes, drained** |
| Meadow | Keep it open (ch. 2) | **Yes, as thicket** |
| Worn-out field | As the Meadow | **Yes, as thicket** |
| Tinicum | Nothing of its own: hunters and weeds | No, the tide is fixed |
| Pennypack mouth | As Lower Pennypack | No |
| Élorn | Hedges, clean gravel | No |
| Oyster reef | Surveys, oysters of many ages | No. The most distinct place |

## What the player is told

- **The end goal is missing.** The screen shows only the job of the current chapter. Neither the map nor the start of a game says what the finished place should be. Add one line, such as "Finish it as an open meadow. If it becomes a thicket, mow it back." This is text only: **no rule change**
- **Growing a wood** as a goal belongs late: its own scenario, opened after a finished Meadow and Backyard wood. By then the player knows mowing, light and loss
- **The map does show the campaign**: 🔒 on closed places, a tap says what opens them, and two trees stand below the map. Missing are the whole path at a glance and what a closed place will ask. The action table says "Known: yes" for almost everything, so little feels learned, and it is long on a phone

## Did the latest pull requests harm the game?

| Pull request | Verdict |
|---|---|
| [#325](https://github.com/adrien59cadri/living-patch/pull/325) Native plants smother weeds | **Good, with a side effect.** Same pace as rules 24, and a second way to finish. It made the trained group rarely worth 20 |
| [#332](https://github.com/adrien59cadri/living-patch/pull/332) Darby Creek dams | **Honest facts, lost value.** Removing the dams costs 25 effort and changes nothing in play. The fish ladder is offered nowhere, so the water branch of the tree ends in an empty reward |
| [#331](https://github.com/adrien59cadri/living-patch/pull/331), [#333](https://github.com/adrien59cadri/living-patch/pull/333) Steps to a wood | No harm: switched off. Do not switch on before task 153 |
| [#311](https://github.com/adrien59cadri/living-patch/pull/311) Worn-out field | A copy of the Meadow so far. Keep it in development |
| [#304](https://github.com/adrien59cadri/living-patch/pull/304) Pennypack mouth | Close to Lower Pennypack, and slower. Keep it in development until it has a job of its own |
| [#337](https://github.com/adrien59cadri/living-patch/pull/337) Won as what it is | Right. It misses thickets and the drained pond |

**Open ones.** #334 (map labels) fixes labels that really are covered at 360 px: review it for merging. #336 (task 151) should be closed, as #337 dropped its task. #319 is right to stop: no source says that Tinicum waits for the dams. #324 is useful, but should shrink to one job for each place. #323 (photo credits) does not touch the game.

## A new order for the tasks

Only one pull request that changes rules at a time, each with its own rules number. `WOOD_RULES` moves up each time.

| | Task | Why |
|---|---|---|
| 1 | **153, wider**: add thickets and the drained pond, and the end goal in words | Problem 1 |
| 2 | **New: Hard can be finished** | Problem 3. Small |
| 3 | **88, smaller**: one late job for each place, Pennypack Creek first | Problem 2. The most depth |
| 4 | **New: room for a limited number of plants**, a trial first | Problem 5 |
| 5 | **54**, tried together with 4 | On its own it does not make cards matter |
| 6 | **140, with the hunt** | Problem 4. Merge with 139 part 3, which decides when it is learned |
| 7 | **152** and what removing the dams gives | An empty reward today |
| 8 | **142** Soil | Makes the worn-out field a place of its own |
| 9 | **55** A map with real choices | The order hardly matters: in the main run, eight orders of six places end within 26 turns and 36 species of each other. Needs 3 first, or all orders stay alike |
| 10 | **148**, then **149** | Late in the campaign, after 153 |

- **Adds content more than depth, so wait**: 83, 93, 94, 99, 101, 109, 75, 78, 98 and the place sheets (66, 104, 113 to 118, 121). One map at a time
- **Cut or merge**: 122 and 123 into 98. 128 pauses until a sourced neighbor is found
- **Any time, no effect on balance**: 150, 70, 73, 62, 125
- **Missing from the plan**: Hard, the end goal in words, room for plants, and a reward for opening a stream
- **Out of date**: [maps](maps.md#decisions-for-the-player) decision 3 and [land plan](land-plan.md#4-a-choice-not-a-slide) part 4 still offer "two good endings" inside one game. [Simulation](simulation.md) says that deer breed twice as fast on Hard (it is 1.5 times) and that new games use rules 24

## Which fixes change rules

All of them but the texts. Each needs a new rules number, new games only. Games from rules 24 on keep their goals, prices and invaders, and `npm run parity` with the fixed games must show no difference. Keep the old goals in the code for old numbers.

## Decisions for the player

| | Option A | Option B | Recommended |
|---|---|---|---|
| 1. A drained Beaver pond | A loss: chapter 4 waits until the water is back | Also a win, as a meadow | **A.** It is your rule for the Meadow |
| 2. A Meadow that is a thicket at the end | Not finished until it is mown back | Finished with a warning | **A.** The way back is cheap |
| 3. When the wood scenario opens | After a finished Meadow and Backyard wood | On the second map | **A.** Both lessons are fresh |
| 4. Hard | An invader every 4 turns | Every 3, but 2 clear turns are enough | **A.** One number, and the text stays true |
| 5. Late game | Limited room for plants, then effort | Limit effort only (task 54) | **A.** Only room made choices last in the trial |
| 6. The hunt | Lasts some turns, then is arranged again | Stays for good, but costs more | **A.** A price alone keeps one answer for all |

## What this review cannot say

- Whether it is fun, or how a person plays: **not found**. A person may use cards better than these players do
- "0 of 24" for a style means this simple player failed, not that nobody could. Only 📜 findings rest on the rules
- Rules with a planned number (4 turns, 2 clear turns, the hunt's length) are game choices, not facts about nature
