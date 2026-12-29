# When the plants run out

Offer a **snapshot and a way out**. Show what lives here, what has returned and which connected place could benefit. Let the player stay. An empty row alone is a poor finish line.

## Three actual games

Replayed the [three codes](#codes-of-the-three-games) on rules 24, including incoming help, then ended another 40 turns each. Turn numbers here label the screen. A last play can be followed by a replacement later.

| Place and seed | Last planting turn | Screen | Species / losses / effort | After 40 more ends |
|---|---:|---:|---|---|
| Beaver pond e8bkg | 26 | 40 | 105 / 0 / 35 | 106 / 0 / 240 |
| Meadow t72il | 45 | 55 | 93 / 0 / 76 | 93 / 0 / 281 |
| Backyard wood 7y2s0 | 46 | 53 | 107 / 2 / 43 | 107 / 2 / 243 |

The pond first emptied after 25 completed turns. In the Meadow, volunteers came on 5, 19 and 27. Nothing was planted until 20 or between 28 and 41. The wood planted once on 1 and 18 times on 22, after hiring on 6, 13 and 17. None of these endings supplied a new card at the final observation. Jobs remained legal, including boxes at the pond, a nursery in the Meadow and tree work in the wood. A player happy with a patch can reasonably see little point in them.

## What ran out

In game.ts, Let them come draws plants only. Adding one replaces it straight away while supplies last. Animals arrive by themselves. A loss can put a species back in circulation. On 48,531 empty starts there was never another plant in the draw pile. Swapping was legal 45,956 times but cannot turn the remaining animals into plant cards.

Seedlings and regrowth change the patch. A nursery builds numbers of a plant already present, with room to grow (33,415 starts had a candidate and a legal raise). Raising is free. Sending seed helps elsewhere (31,748 starts with a matching neighbor). A wish could be changed for effort on every empty start. None of these restocks the row directly.

## Is waiting too safe?

Keep this open. Compare the same 288 usual, regular Let them come deals. Through turn 19 either follow care, end when it wants to plant, allow just its first planting before applying that restriction, or simply end every turn. Resume care on 20. Means follow. Ending at the first forbidden move also forgoes later work that turn.

| Opening | Volunteers at 19 | Species at 19 | Losses by 19 | First chapter turn | Species at 60 | Losses by 60 |
|---|---:|---:|---:|---:|---:|---:|
| Care | 2 | 41.6 | 6.7 | 17.9 | 89.8 | 12.1 |
| Wait to plant | 2 | 9.5 | 7.7 | 28.1 | 84.7 | 12.5 |
| Plant once early | 2 | 12.2 | 7.3 | 26.4 | 85.2 | 12.3 |
| End only | 0 | 4.9 | 10.8 | 32.3 | 70.8 | 23.9 |

One early planting beat waiting on final richness in 29/48 Meadow deals (84.3 vs 81.7 on average) but only 5/48 wood deals (94.6 vs 94.8). Waiting versus care at the pond cost 5.5 extra losses by 60. Earlier planting can buy time and habitat. Loss counts alone favor having little to lose. These policies neither optimize volunteer purchases nor reproduce the players' choices. Before changing incentives, compare human openings with identical volunteers and works, counting turns with useful choices and time to the player's goal.

## Four trials

Temporary simulations only. Same deals as below unless narrowed. Care plays on after any proposed ending.

1. **Offer a finish.** From chapter four, after three consecutive turns with an empty row before and after ending, no bot work, no loss, stable nonzero species count and no chapter screen, show a summary once. 545/1,728 qualified, with 4,246 turns left between them. In 139 the row later reopened and in 149 losses followed. Say “Here’s what stands today”, never promise safety. Smallest build, roughly two days for a derived streak from history, a dismissible panel, map link where available, replay and phone tests. Keep a summary accessible by hand for the others. No new move or saved rule.
2. **Help neighbors.** After care with no cards, pay for one legal matching seed, share or stream job in that order, using existing costs and unlocks. No established neighbor for a corridor. Mean 3.47 jobs, 32.08 spent and 100 effort left. Best connected recipient could receive 6.76 seed and stock entries on average. Establishment untested. A few days for a recipient preview. Live transfers would also need replay design.
3. **Renew crowded trees.** [Oregon State](https://extension.oregonstate.edu/catalog/em-9206-competition-density-woodland-stands) describes competition and individual mortality. [Penn State](https://extension.psu.edu/forest-management-and-timber-harvesting-in-pennsylvania) describes light and regeneration. Neither sets a game rate. On the 288 usual regular deals only, every fifth empty-row checkpoint (turns 5, 10, … 55), thin four individuals from one full tree population. Next turn offer up to four back for one effort if still empty with space. 5.76 offers, 5.59 taken, 12.15 total losses vs 12.13. Repetitive and irrelevant without trees. Several days plus new rules, return queue, evidence review and balance tests.
4. **Fewer cards.** End before a second addition per turn. First empty moved to 45.6, quiet turns to 18.7, effort to 136 and species to 83.0 from 87.5. This removes the big planting turn. Merely showing the bot the first two choices with instant replacement barely helped (21.7 vs 22.1 on usual regular). A limit needs versioned moves and several days of tests.

**Player decision** — Try the voluntary finish first? It preserves big planting days and leaves the pond replay intact.

## Measurement sheet

Rules 24, care seeded by place ID and seed separated by a slash, p3100–p3147 per cell with pace and difficulty prefixes. Play through chapters for 60 turns each, no outside help. Pennypack mixes its lands. Each cell gives mean **first empty start / turns care did nothing / final effort / subsequent species losses**. Count 61 if never empty (4 of 1,728 Let them come, 1,135 of 1,728 Long), with zero subsequent losses.

**Turns with nothing affordable were zero in every cell**, even counting just priced local moves from movesFrom excluding swap plus water jobs. This tests legality, not desirability. Care itself tends to stop working late. Across Let them come the first empty averaged 24.6, the turn after the last occupied start 44.6 and quiet turns 36.8. Long averaged 59.1, 59.6 and 12.3.

| Place and level | Let them come | Slower | Long | Long slower |
|---|---|---|---|---|
| Backyard Wood gentle | 27.5 / 37.1 / 105.7 / 6.1 | 47.2 / 24.0 / 97.3 / 2.6 | 50.8 / 27.0 / 96.6 / 3.6 | 61.0 / 10.2 / 124.7 / 0.0 |
| Backyard Wood usual | 29.6 / 36.1 / 103.5 / 5.3 | 41.5 / 23.9 / 95.1 / 3.0 | 51.8 / 26.1 / 93.4 / 2.4 | 61.0 / 9.8 / 122.2 / 0.0 |
| Backyard Wood hard | 25.9 / 34.1 / 107.2 / 8.3 | 36.3 / 24.3 / 100.1 / 7.0 | 50.6 / 19.7 / 75.2 / 3.8 | 59.4 / 10.3 / 120.3 / 0.9 |
| Beaver Pond gentle | 23.2 / 41.9 / 147.7 / 9.4 | 28.5 / 33.8 / 149.5 / 7.4 | 59.1 / 15.5 / 37.8 / 0.2 | 60.8 / 10.7 / 59.8 / 0.0 |
| Beaver Pond usual | 27.1 / 41.2 / 145.5 / 7.4 | 28.7 / 33.4 / 146.0 / 7.8 | 60.1 / 15.2 / 36.3 / 0.3 | 60.7 / 10.2 / 53.2 / 0.2 |
| Beaver Pond hard | 27.9 / 39.0 / 137.6 / 9.3 | 30.1 / 32.2 / 139.4 / 8.9 | 60.7 / 12.8 / 21.6 / 0.1 | 60.9 / 9.8 / 51.0 / 0.0 |
| Élorn gentle | 12.0 / 48.2 / 165.2 / 2.5 | 15.7 / 39.3 / 162.9 / 1.9 | 54.1 / 18.4 / 53.9 / 0.1 | 58.2 / 10.0 / 51.4 / 0.1 |
| Élorn usual | 12.7 / 46.4 / 161.3 / 2.2 | 15.5 / 38.7 / 160.8 / 2.1 | 55.9 / 16.6 / 43.1 / 0.1 | 58.4 / 10.0 / 49.7 / 0.1 |
| Élorn hard | 13.4 / 44.1 / 153.0 / 2.6 | 16.7 / 35.9 / 152.9 / 3.6 | 58.3 / 14.0 / 28.3 / 0.0 | 59.8 / 9.2 / 44.2 / 0.0 |
| Meadow gentle | 26.8 / 40.2 / 121.4 / 0.4 | 28.4 / 37.0 / 127.8 / 0.2 | 55.9 / 17.8 / 47.1 / 0.1 | 59.8 / 9.5 / 47.1 / 0.0 |
| Meadow usual | 27.8 / 39.0 / 118.2 / 0.4 | 29.5 / 36.5 / 124.9 / 0.2 | 57.1 / 15.7 / 37.0 / 0.0 | 59.7 / 9.3 / 43.6 / 0.0 |
| Meadow hard | 33.2 / 35.5 / 103.3 / 0.5 | 33.6 / 32.4 / 107.2 / 1.0 | 59.6 / 11.1 / 18.7 / 0.0 | 60.3 / 8.5 / 35.6 / 0.0 |
| Pennypack gentle | 23.8 / 38.1 / 98.0 / 7.7 | 30.4 / 25.8 / 104.7 / 5.1 | 61.0 / 12.6 / 9.8 / 0.0 | 61.0 / 8.1 / 79.1 / 0.0 |
| Pennypack usual | 21.9 / 37.1 / 92.3 / 9.0 | 30.9 / 24.6 / 102.5 / 5.4 | 61.0 / 12.6 / 11.1 / 0.0 | 61.0 / 8.3 / 82.9 / 0.0 |
| Pennypack hard | 22.8 / 34.9 / 91.9 / 9.0 | 27.4 / 25.0 / 103.1 / 6.5 | 61.0 / 10.9 / 8.5 / 0.0 | 61.0 / 7.2 / 61.7 / 0.0 |
| Tinicum gentle | 12.6 / 47.7 / 172.7 / 2.0 | 15.8 / 42.7 / 168.2 / 1.3 | 61.0 / 11.7 / 9.1 / 0.0 | 61.0 / 10.4 / 15.5 / 0.0 |
| Tinicum usual | 13.6 / 46.7 / 168.7 / 1.4 | 15.9 / 41.8 / 165.9 / 1.2 | 61.0 / 11.5 / 8.1 / 0.0 | 61.0 / 10.6 / 15.8 / 0.0 |
| Tinicum hard | 14.4 / 44.8 / 177.5 / 3.2 | 17.0 / 41.0 / 173.0 / 3.3 | 61.0 / 5.6 / 8.1 / 0.0 | 61.0 / 5.1 / 8.6 / 0.0 |

## A use for a grown patch (proposal)

An idea from a player, December 2026. Nothing here is built.

**The problem**: late in a long game effort piles up. A bot had about 40 left at turn 45 in "Let them come", with nothing worth buying. Some of that is normal in a strategy game. Civilization answers it with wonders and a space race: large works that take many turns, and more than one way to win.

**The goal behind it**: living in harmony with nature. That is not every place left wild. A good map would be a mix: some land wild, some that feeds or protects people, all of it linked.

### The proposal: great works
Once chapter 4 is done, a patch can take on **one** great work. It gives the land a purpose, for good.

- **It is paid for over time.** 60 to 100 effort, at most 10 a turn, so it takes at least 6 to 10 turns
- **It needs the patch to be ready**, such as a living bank on both sides or beavers that keep the dam
- **It counts life that stays, not life that shows up.** Good land, a first animal and young born there are three steps ([field notes](knowledge/mossy-earth.md): a restored pond had frogs and toads spawning, but no newts yet). A work is finished at the third
- **It can stall.** Each step only counts while the patch still meets the need, so a flood or blight halfway matters again
- **It gives something to the whole map**, not to the patch that paid

Three paths, and each place offers one work of each that fits its land:

| Path | What it means | Examples | What the map gains |
|---|---|---|---|
| 🐺 **Wild** | People step back | Beavers run the whole valley; old forest that is never cut; the river moves as it likes | A source of life: more species walk, fly and swim from here, also over two lines |
| 🌾 **Shared** | People live from it, and it stays alive | Hay cut late, after birds have nested; hedged farmland; a wood with some timber | Seed and plants for every new game, and effort each turn |
| 🛟 **Shelter** | It protects people | Land that floods so that the town does not; a marsh against storms; clean drinking water | Setbacks downstream come later and weaker |

### The map as the real end goal
A map is **in harmony** when every place has its great work, all three paths are there, no path has more than half of the places, and every river runs free. It would be the highest first in the achievements.

So the choice is not "which is best" but "which place suits which purpose". The marsh is a natural Shelter, the Beaver pond asks to be Wild, and the Meadow only stays a meadow when someone mows it, so it is Shared.

### Why not simply more to buy
- More species or upgrades would add to what is already too much to follow
- A great work is one decision, remembered by name, and gives old patches a reason to be visited again

### What to try first
0. Built: the three steps (home ready, here, raising young) are shown in "Let them come". Question: do players use them?
1. One work each in three places, with the payment over time, and nothing for the map yet. Question: is saving for it more fun than ending turns?
2. What each path gives to the map
3. Harmony, and its place on the map and in the achievements

### Open questions
- Can a work be undone, to pick another path? Proposed: no, but a new game in that place starts free
- Does the slower pace need cheaper works? It had about as much effort left
- **Sources to find before building**: late mowing and nesting birds, floodplains given back to rivers, marshes and storms, and cities that protect land for their drinking water. Beavers and floods are already in the [knowledge](knowledge/README.md) and the campaign

### What competes with Step back?

**Test a shared work budget on paper first.** Only **4 of 268** care turns before success offered multiple paid jobs. All four paired payment with pulling weeds. No affordable payment coincided with a weak wet margin. Start with the conflict that appeared, then ask whether preparing a margin would change the choice.

#### Twelve matched ponds

The historical audit in this section played Let them come with Step back on, rules 22, seeds long-p3001 through long-p3012. One care opening per seed takes each policy into chapter five on the same patch. Sample the start of each turn **until the award or 40 turns**, including the decision that earns it. Finish the full 40 for replay only.

| Policy after chapter 4 | Awards / 12 | Turns | No job | One | Two or more | Repeat only | Effort left | Losses |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Care | 11 | 268 | 177 | 87 | 4 | 58 | 1,665 | 0 |
| Points first | 11 | 268 | 177 | 87 | 4 | 58 | 1,665 | 0 |
| End turn | 0 | 480 | 0 | 247 | 233 | 321 | 3,086 | 24 |
| Pay only | 3 | 408 | 30 | 153 | 225 | 346 | 2,121 | 74 |

- Count distinct payable jobs among planting, pulling, Step back, dam and nursery, as in the [first audit](https://github.com/adrien59cadri/living-patch/pull/181). Exclude swaps, wishes and retargeting. Two affordable jobs can both be done. **Repeat only** overlaps the one and many columns. Every offered job was also offered last turn, with the same action and target. A smaller subset counts, an empty turn does not.
- Sum the effort remaining at each stopping point once, including that turn’s income. Care had 65–211 left per pond, averaging 139. Losses count new entries in the loss log since chapter five. The windows differ. Persistently ignoring a job increases its appearances, so a high count alone can be misleading.
- Weak means fewer than two thriving wet plants or water below Marsh, using [the existing resistance test](../app/src/lib/invaders.ts). All four policies had zero such payment opportunities. The care run on p3001 won after 16 turns with 114 effort left. On p3004 it stalled through 40, with 192 left, one competing turn and no losses. Spare effort alone cannot explain success.
- With `--from-start` each strategy also plays the opening. Points then wins 10 of 12 over 297 sampled turns (197 empty, 97 single, 3 multiple, 58 repeat only, 1,834 effort left and no losses). End turn never reaches chapter five within 100 turns. Care and pay only keep the same opening and results. This explains the earlier 10 points wins.

#### Three paper choices

| Proposal | What to give up | When to wait | Failure to watch for |
|---|---|---|---|
| One crew budget for Step back and weed removal | Allocate four effort from the bank each turn to these jobs. A payment takes all four. Pulling first delays payment. Unused effort stays banked. | Pull before the next spread if waiting would cost a clean run. Pay when the patch can resist. | Only four observed conflicts. If everyone always pulls first, this adds delay. |
| Prepare a weak wet margin | From the same four, spend the turn tending a second wet stand instead of paying. On paper ask the player to assume that stand would thrive next turn if water holds. | Defer tending if water will drop below Marsh. Defer payment if the stand would complete the resistance condition before weeds arrive. | No matched payment had that weakness. A fabricated emergency would make a poor reason to add a rule. |
| A great work paid over time | Commit 60 effort to a wild valley, at most 10 per turn instead of Step back. Reserve funds for maintenance. Count completion only when young persist. | Pause installments when a setback threatens the breeding site. | Even the smallest care balance at stopping exceeded 60. Without a binding schedule it could become six routine clicks. |

**Smallest trial for the player and the reviewer.** Open the two chapter-five codes below. Take p3001 as a control. On p3004 pause at the first joint offer. Write down which job to fund, what would change the answer, and when the next payment could happen. Compare with paying both under today's rules. Try the same question with a hypothetical weak margin. Reject the cap if it merely postpones payment, or if the player cannot name a consequence. If it changes the decision, check all twelve deals for new competing turns, repeats, effort, losses and time to award before proposing a game change. These are bot measurements and paper prices. The player and the reviewer decide whether to proceed.

#### Replay the two care runs

Run `npx tsx app/sim/audit/valley.ts --codes` for current codes. These rules 24 replays use the original seeds. The figures above describe the earlier rules 22 experiment.

**Chapter 5** · long-p3001!valley1, beaver_pond: turn 43, 87 species, 537 points

```text
Short code: beaver_pond/wild/long-p3001!valley1/24/eveve2hep0a4a1ea1a1a1a1a1a1a1a1ea1a1ea1a1ea4a1a2ep1a1a1ea0a0e5p2e6p0e4gta0a0a1a1a1a2a0a2a0e7gya2a3a3a3a4a0a1a2a2a2e4ge5g
```

**After 40 turns** · long-p3001!valley1, beaver_pond: turn 83, 98 species, 632 points

```text
Short code: beaver_pond/wild/long-p3001!valley1/24/eveve2hep0a4a1ea1a1a1a1a1a1a1a1ea1a1ea1a1ea4a1a2ep1a1a1ea0a0e5p2e6p0e4gta0a0a1a1a1a2a0a2a0e7gya2a3a3a3a4a0a1a2a2a2e4ge5gVeVa0a0eVeVeVeVep1e30p2e4
```

**Chapter 5** · long-p3004!valley1, beaver_pond: turn 53, 85 species, 479 points

```text
Short code: beaver_pond/wild/long-p3004!valley1/24/eve3ve2hep0a3a1ep1a2a0ea0a0a0a1ea2a3a4ea0a0a0a2a0ea0e2p2e6p0e3a0e3gta0a2a2a0a1a1a1a2a2ea0e8gya2a0a0a2a2a4a0a1a1a1e12ge5g
```

**After 40 turns** · long-p3004!valley1, beaver_pond: turn 93, 98 species, 604 points

```text
Short code: beaver_pond/wild/long-p3004!valley1/24/eve3ve2hep0a3a1ep1a2a0ea0a0a0a1ea2a3a4ea0a0a0a2a0ea0e2p2e6p0e3a0e3gta0a2a2a0a1a1a1a2a2ea0e8gya2a0a0a2a2a4a0a1a1a1e12ge5gVa0a0eVeVep0VeVeVe4p2e18p2e9p2e4
```

## Codes of the three games

`beaver_pond/wild/long-e8bkg/24/evea1cecep0eha4a3ea0a1ea1a2a4ea3a3a3ea0ep1ega0a1a2a2a3a3a4ea0ea0eve2gp2eve3p2eya0a2ep0a4a4a3ea0a1a1a1ea0a3a4ega3a3a0a0a0e2b26ep1ete4xep2e5`

`meadow/wild/long-t72il/24/ehe3vep0e2le2p0ep1ere2p0ep1elep2ep0evp1ea0a1a1e3lp3a1a1a1a1a4a3a3a4a4a4a4ega1ela2a1a2e2va2e2p4e3kep4e2te5C0ep1ega4a4a4a4a4ea3ea2a2a2ea0a0a0a0e5ge5/beaver_pond+Beaver pond+insect_common-eastern-bumble-bee,insect_monarch-butterfly,bird_red-tailed-hawk,bird_eastern-bluebird,bird_eastern-kingbird,bird_american-goldfinch,insect_american-bumble-bee,insect_hummingbird-clearwing+`

`backyard_wood/wild/long-7y2s0/24/p0p1a0ehe2p0e2ve2p0ezzep1e2p0evep1e2p0p2evep1ze2p2p0e2p1p3a0a0a0a0a0a0a0a0a0a0a1a0a2a1a0a2a1a0e3ga0a1a0a1a4a4a4a3re3Gea0a0e3tea4a4a4a4ea4a1a1a0a0a0e4b64b17ea0b24ep6eC0ege2ya2a2a2ea2a2a2a2a2ea1a0e2ge5/meadow+Meadow+bird_eastern-kingbird,bird_northern-cardinal,bird_red-tailed-hawk,bird_white-throated-sparrow,bird_american-crow,bird_dark-eyed-junco,insect_eastern-tiger-swallowtail,insect_yellow-bumble-bee,insect_eastern-carpenter-bee,bird_mourning-dove,insect_american-bumble-bee,insect_hummingbird-clearwing+`

Two more from 28 December 2026. Creek: turn 76, 106 species, 557 points.

`pennypack/wild/long-yrwx7/24/ehe3p0e2b23e2vep0ep1e3p0ep1ve2a0ere2a4a0e3p3a1a1a1a1a3ea0a1a1a1a1a1a1a1e3grep4a4a4evea3a3a3a3a3a2a3a4a3ea0a0a4a3ega0a1a0a1a1ea0a1a0a1ea0a1a1a0e3p5b86e3p6oea1a0a1a0a1ega1a0e6p7a0b15O0e4p8C2e6p9C0e5C1ep0e6p1tye6/beaver_pond+Beaver pond+insect_common-eastern-bumble-bee,bird_great-blue-heron,insect_monarch-butterfly,bird_red-tailed-hawk,bird_eastern-bluebird,bird_eastern-kingbird,plant_common-duckweed,bird_american-goldfinch,insect_american-bumble-bee,insect_hummingbird-clearwing+`

Tidal marsh: turn 41, 77 species, 592 points.

`tinicum/wild/long-2f256/24/a0ehep0e2ve2p0evep1e2p0erep1a3a3a4e2gp2eve3p2etep3e2p2a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0e3ga0a0a0a0a0ep0ye9ge5/pennypack+Pennypack Creek valley+bird_pileated-woodpecker,bird_american-kestrel,bird_red-bellied-woodpecker,bird_canada-goose,insect_monarch-butterfly,bird_eastern-kingbird,insect_mourning-cloak,insect_black-swallowtail+++fish_american-eel`
