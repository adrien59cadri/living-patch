# The learning tree: a plan

> **Since December 2026** the campaign starts with a [small tree of its own](story-campaign.md#the-technology-tree) and takes tools from this page map by map. Where a tool is "known" by finishing a place of the old world, that no longer holds.

December 2026, from the player's ideas. **Nothing here is built.** Today's [tree](../app/src/lib/tree.ts) has three branches for the whole map.

**In short.** Three questions, always in this order. A technique works in a patch only when all three are a yes:

| Question | Decided by | Lasts |
|---|---|---|
| 1. **Known?** | The campaign: something you did, or a map you finished | For good, everywhere |
| 2. **Accessible here?** | The place, with its land, team and money, and the chapter it is in | For this patch |
| 3. **Paid?** | Effort spent in this patch | For this patch |

You may know volunteers of level 2 from the first day, and still wait for chapter 2 to pay for them. The nursery may fit a place well, and stay closed until you have learned it.

## The whole tree

✅ is in the game today, 💡 is an idea. Ideas need a source first ([task 137](https://github.com/adrien59cadri/living-patch/pull/316)). "From chapter" and effort are today's [numbers](../app/src/lib/actions.ts).

| Branch | Technique | Known | From chapter | Effort | Where |
|---|---|---|---|---:|---|
| 🙋 People | ✅ Volunteers, level 1 | From the start | 1 | 6 | Everywhere |
| | 💡 Level 2 | From the start | 2 | To test | By the team of the place |
| | 💡 Level 3 | From the start | 3 | To test | By the team of the place |
| | 💡 Level 4 | From the start | 4 | To test | By the team of the place |
| 🌿 Weeds | ✅ Pull by hand | From the start | 1 | 2 or more | Everywhere |
| | ✅ Weeds pulled for you (today's trained group) | **First map finished** 💡 | 2 | 20 | Everywhere |
| | 💡 Cover crop | **Worn-out field finished** | 1 | To test | Fields |
| 🌱 Plants | ✅ Plant cards | From the start | 1 | By plant | Everywhere |
| | ✅ Collect seed | From the start | 2 | 8 | Everywhere |
| | ✅ Nursery | **First map finished** 💡 | 3 | 15 | Everywhere |
| | ✅ Shared nursery | **Collect seed, build a nursery** | 3 | 10 | Everywhere |
| 🦌 Deer | ✅ Fence a plant | From the start | 1 | 1 | Where deer live |
| | ✅ Reduce the herd | From the start | 1 | 3 | Where deer live and hunting is allowed 💡 |
| | ✅ Yearly hunt | From the start | 2 in Long, else 1 | 7 | Where deer live and hunting is allowed 💡 |
| | ✅ Deer fence | From the start | 3 | 25 | Where deer live |
| 🌊 Water | ✅ Mend, build up, outlet, let water out | From the start | 1 | 1 to 3 | Beaver pond |
| | ✅ Dig a pond | From the start | 2 | 25 | Lower and Upper Pennypack |
| | ✅ Dam the creek | From the start | 2 | 15 | Lower Pennypack |
| | ✅ Fish ladder | **First fish in a patch** | 2 | 10 | Nowhere in new games ([task 152](tasks.md#152-where-the-fish-ladder-goes)) |
| | ✅ Open the stream | **First fish in a patch** | 2 | 25 | Tinicum |
| | 💡 Work with the tide | **Delaware map** | 1 | To test | Tidal marsh |
| 🏞️ Banks | ✅ Protect the patch | From the start | 1 | 8 | Before a danger that work can stop |
| | 💡 Rebuilt bank | **Pennypack mouth finished** | 3 | To test | Banks |
| ☀️ Open land | ✅ Mow | From the start | 1 | 4 or 5 | Meadow |
| | ✅ A third each year | From the start | 2 | 20 | Meadow |
| | ✅ Kill or cut a tree | From the start | 1 | 3 or 5 | Backyard wood |
| | ✅ Keep the gaps open | From the start | 2 | 20 | Backyard wood |
| 🐾 Wildlife | ✅ Nest boxes | From the start | 1 | 4 | Where a bird or squirrel lacks a hole |
| | ✅ Wildlife corridor | **Two kinds that walk came to a patch** | 2 | 25 | Between two places with a road |
| | 💡 Mussel beds | **Delaware map** | 2 | To test | Tidal river |
| | 💡 Joined hedges | **Élorn map** | 2 | To test | Farmland |
| | 💡 Reefs that renew themselves | **New York Harbor map** | 3 | To test | Harbor |
| 🔎 Who lives here | 💡 Walk and count | From the start | 1 | To test | Everywhere |
| | 💡 Cameras and sound recorders | From the start | 2 | To test | Everywhere |
| | 💡 DNA from water | **First map finished** | 4 | To test | Water |

A 💡 after a condition means that it is the proposal, not today's rule: today the trained group and the nursery are known from the start, and hunting is allowed everywhere.

- **Volunteers rise one level per chapter, and each level is paid**, as today's training is. Level 2 opens in chapter 2, and so on. A level does something new, because more effort alone hardly helps ([measured](simulation-audit.md#volunteers-that-level-up-with-each-chapter-rules-24-december-2026))
- **Dearer is not simply better.** A step gains one thing and gives up another
- **Effort stands for money and hands.** No second currency until a trial shows that one is needed

## What the player sees

| Known | Accessible here | Paid | In the patch |
|---|---|---|---|
| Yes | Yes | Yes | At work |
| Yes | Yes | No | A button with its price |
| Yes | From a later chapter | – | "From chapter 2" |
| Yes | No | – | Not in the list. The tree gives the reason: "No hunting between houses" |
| No | Yes, now or later | – | Locked, with how to learn it: "Finish the first map" |
| No | No | – | Only in the tree of the world map |

**Rules that go with it**
- **Every place can be finished with what you know when it opens**, or it is a [place that waits](world-plan.md#9-different-ways-to-fix-a-place) and says so
- **What you know is saved with a new game** when it begins, so that it plays back the same. Games in progress keep what they have. Players who already used a technique know it
- **Daily and single patches** give everyone the same: what the place offers, known or not
- **A place's team may have one skill ready**, such as trained weed pullers in Upper Pennypack, once you know it. That makes a second visit easier

## Can the first map be finished without the trained group?

Not today: chapter 4 asks for that group by name. So it can only be learned later if there is another way to finish. The player's other idea gives one: **native plants smother the weeds** ([measured](simulation-audit.md#native-plants-that-smother-weeds)). In all seven places, a careful player without the group reaches the end of chapter 3 no later than with it, and then holds the ground free of weeds. The nursery is not needed to finish any place.

So the order is: smothering first ([task 91](https://github.com/adrien59cadri/living-patch/pull/325)), then what is known and when ([task 139](tasks.md#139-known-accessible-paid)).

## When the yearly hunt opens

**Today.** Long: from chapter 2. Let them come and daily patches: from the start. **Recommended: keep it so.** The player decides ([question 14](maps.md#decisions-for-the-player)). Whether to hunt in the Backyard wood is a separate, open question.

Tried outside the game's code, rules 25, December 2026: the four places with deer on the Pennypack map, 24 deals each, 60 turns, a simple careful player who arranges the hunt as soon as it is offered. Averages of the four places; turns are the average of their medians.

| Hunt opens | Long: hunt arranged, turn | Long: chapter 3 begins, turn | Long: species at turn 60 | Let them come: chapter 3 begins | Let them come: species |
|---|---|---|---|---|---|
| Chapter 1 | 4 | 39 | 96 | 33 | 94 |
| Chapter 2 | 23 | 43 | 94 | 36 | 93 |
| Chapter 3 | 43 | 43 | 93 | 33 | 94 |
| Never | – | 43 | 90 | 33 | 93 |

| Option | Long | Let them come | Daily |
|---|---|---|---|
| **A. From the start** | A little faster and richer. The deer are settled by turn 4, so chapter 1 hardly has a deer problem | Today's rule | Today's rule |
| **B. Chapter 2** (today in Long) | Chapter 1 teaches fences and culling. Then one purchase takes the routine away | Would take a tool away where effort is half. No clear gain | No chapters, so no change |
| **C. Chapter 3** | Little changes in the results, but the player culls by hand for longer. It opens together with the deer fence | The same as B | No change |

**Why B.** It is built, so no new rules number and no saved game changes. A first chapter that asks for fences and culling costs about 2 species and 4 turns for this player. C adds waiting and gains nothing measured. **Limits:** one simple player who buys at once; differences of a species or a few turns are too small to count.

## Why chapters stay, even for what you know

Tried outside the game's code: 24 deals in each of seven places, with a simple careful player. "Finished sooner" compares chapter 4 with a first game on the same deal.

| In a new game | Finished sooner, same, later, of 168 | What it means here |
|---|---|---|
| Known jobs are for sale from chapter 1, usual price, bought at once | 30, 35, 103 | Knowing something must not open it earlier. **Chapters stay** |
| The same, bought from turn 8 | 27, 45, 96 | The same |
| The same at half price | 53, 56, 59 | The same |
| **The trained group is ready** | 90, 57, 21 | A team with this skill makes a place easier. Clearest in the Meadow and Lower Pennypack |
| **The nursery is ready** | 62, 80, 26 | The same. Clearest in Lower Pennypack and Tinicum |
| Everything is ready | 123, 26, 19 | Too much. Of three places tried without any care, the Meadow and Lower Pennypack then finish on all 24 deals. **At most one skill ready at the start** |

**Limits.** The player in the test buys as soon as it can. A person may time a purchase better.

## How it looks at 360 px

One branch is one row that scrolls sideways, with four circles joined by a line, under the headings 1 to 4. Done is filled, open has a border, closed is dashed, as today. Only branches with work in this place show in a game. The map page shows them all.

```
          1       2       3       4
🙋 People ●───────○┄┄┄┄┄┄┄◌┄┄┄┄┄┄┄◌
🌿 Weeds  ●───────●
🦌 Deer   ●───────○┄┄┄┄┄┄┄◌
```

## Steps, each merged alone

1. [Task 138](https://github.com/adrien59cadri/living-patch/pull/314): show today's actions as a tree by chapter. No rule changes
2. [Task 91](https://github.com/adrien59cadri/living-patch/pull/325): native plants smother weeds, as another way to finish
3. [Task 139](tasks.md#139-known-accessible-paid): known, accessible, paid
4. [Task 140](tasks.md#140-volunteer-levels-that-do-something-new): volunteer levels
5. New steps for banks and surveys, one at a time, once [task 137](https://github.com/adrien59cadri/living-patch/pull/316) has sources
