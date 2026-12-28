# A use for a grown patch (proposal)

An idea from a player, December 2026. Nothing here is built.

**The problem**: late in a long game effort piles up. A bot had about 40 left at turn 45 in "Let them come", with nothing worth buying. Some of that is normal in a strategy game. Civilization answers it with wonders and a space race: large works that take many turns, and more than one way to win.

**The goal behind it**: living in harmony with nature. That is not every place left wild. A good map would be a mix: some land wild, some that feeds or protects people, all of it linked.

## The proposal: great works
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

## The map as the real end goal
A map is **in harmony** when every place has its great work, all three paths are there, no path has more than half of the places, and every river runs free. It would be the highest first in the achievements.

So the choice is not "which is best" but "which place suits which purpose". The marsh is a natural Shelter, the Beaver pond asks to be Wild, and the Meadow only stays a meadow when someone mows it, so it is Shared.

## Why not simply more to buy
- More species or upgrades would add to what is already too much to follow
- A great work is one decision, remembered by name, and gives old patches a reason to be visited again

## What to try first
0. Built: the three steps (home ready, here, raising young) are shown in "Let them come". Question: do players use them?
1. One work each in three places, with the payment over time, and nothing for the map yet. Question: is saving for it more fun than ending turns?
2. What each path gives to the map
3. Harmony, and its place on the map and in the achievements

## Open questions
- Can a work be undone, to pick another path? Proposed: no, but a new game in that place starts free
- Does the slower pace need cheaper works? It had about as much effort left
- **Sources to find before building**: late mowing and nesting birds, floodplains given back to rivers, marshes and storms, and cities that protect land for their drinking water. Beavers and floods are already in the [knowledge](knowledge/README.md) and the campaign

## What competes with Step back?

**Test a shared work budget on paper first.** Only **4 of 268** care turns before success offered multiple paid jobs. All four paired payment with pulling weeds. No affordable payment coincided with a weak wet margin. Start with the conflict that appeared, then ask whether preparing a margin would change the choice.

### Twelve matched ponds

Run `npx tsx app/sim/audit/valley.ts --codes` from the root. The audit plays Let them come with Step back on, rules 22, seeds long-p3001 through long-p3012. One care opening per seed takes each policy into chapter five on the same patch. Sample the start of each turn **until the award or 40 turns**, including the decision that earns it. Finish the full 40 for replay only.

| Policy after chapter 4 | Awards / 12 | Turns | No job | One | Two or more | Repeat only | Effort left | Losses |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Care | 11 | 268 | 177 | 87 | 4 | 58 | 1,665 | 0 |
| Points first | 11 | 268 | 177 | 87 | 4 | 58 | 1,665 | 0 |
| End turn | 0 | 480 | 0 | 247 | 233 | 321 | 3,086 | 24 |
| Pay only | 3 | 408 | 30 | 153 | 225 | 346 | 2,121 | 74 |

- Count distinct payable jobs among planting, pulling, Step back, dam and nursery, as in the [first audit](https://github.com/adrien59cadri/living-patch/pull/181). Exclude swaps, wishes and retargeting. Two affordable jobs can both be done. **Repeat only** overlaps the one and many columns. Every offered job was also offered last turn, with the same action and target. A smaller subset counts, an empty turn does not.
- Sum the effort remaining at each stopping point once, including that turn’s income. Care had 65–211 left per pond, averaging 139. Losses count new entries in the loss log since chapter five. The windows differ. Persistently ignoring a job increases its appearances, so a high count alone can be misleading.
- Weak means fewer than two thriving wet plants or water below Marsh, using [the existing resistance test](../app/src/lib/game.ts). All four policies had zero such payment opportunities. The care run on p3001 won after 16 turns with 114 effort left. On p3004 it stalled through 40, with 192 left, one competing turn and no losses. Spare effort alone cannot explain success.
- With `--from-start` each strategy also plays the opening. Points then wins 10 of 12 over 297 sampled turns (197 empty, 97 single, 3 multiple, 58 repeat only, 1,834 effort left and no losses). End turn never reaches chapter five within 100 turns. Care and pay only keep the same opening and results. This explains the earlier 10 points wins.

### Three paper choices

| Proposal | What to give up | When to wait | Failure to watch for |
|---|---|---|---|
| One crew budget for Step back and weed removal | Allocate four effort from the bank each turn to these jobs. A payment takes all four. Pulling first delays payment. Unused effort stays banked. | Pull before the next spread if waiting would cost a clean run. Pay when the patch can resist. | Only four observed conflicts. If everyone always pulls first, this adds delay. |
| Prepare a weak wet margin | From the same four, spend the turn tending a second wet stand instead of paying. On paper ask the player to assume that stand would thrive next turn if water holds. | Defer tending if water will drop below Marsh. Defer payment if the stand would complete the resistance condition before weeds arrive. | No matched payment had that weakness. A fabricated emergency would make a poor reason to add a rule. |
| A great work paid over time | Commit 60 effort to a wild valley, at most 10 per turn instead of Step back. Reserve funds for maintenance. Count completion only when young persist. | Pause installments when a setback threatens the breeding site. | Even the smallest care balance at stopping exceeded 60. Without a binding schedule it could become six routine clicks. |

**Smallest trial for the player and Claude.** Open the two chapter-five codes below. Take p3001 as a control. On p3004 pause at the first joint offer. Write down which job to fund, what would change the answer, and when the next payment could happen. Compare with paying both under today's rules. Try the same question with a hypothetical weak margin. Reject the cap if it merely postpones payment, or if the player cannot name a consequence. If it changes the decision, check all twelve deals for new competing turns, repeats, effort, losses and time to award before proposing a game change. These are bot measurements and paper prices. The player and Claude decide whether to proceed.

### Replay the two care runs

Paste one Short code into Replay. The end is always 40 turns after the opening, including play after success. The audit reads each code back through the app and checks the moves, turn, species count and score.

**Chapter 5** · long-p3001!valley1, beaver_pond: turn 49, 94 species, 594 points

```text
Short code: beaver_pond/wild/long-p3001!valley1/22/eveve2hep0a4a1ea0a0ea3a3a0a1a1a1a1a1ea1a1a2ea1a2ep1a0ege4te3da1a2ea1a1a0a0ea0a0a1a2a3a0ea0a0e8a0e5gya2a2a2a2a0a0a0a0a0a0ea0e8ge5g
```

**After 40 turns** · long-p3001!valley1, beaver_pond: turn 89, 98 species, 624 points

```text
Short code: beaver_pond/wild/long-p3001!valley1/22/eveve2hep0a4a1ea0a0ea3a3a0a1a1a1a1a1ea1a1a2ea1a2ep1a0ege4te3da1a2ea1a1a0a0ea0a0a1a2a3a0ea0a0e8a0e5gya2a2a2a2a0a0a0a0a0a0ea0e8ge5gVeVeVeVeVeVe25p0e9p0e
```

**Chapter 5** · long-p3004!valley1, beaver_pond: turn 51, 79 species, 391 points

```text
Short code: beaver_pond/wild/long-p3004!valley1/22/eve3ve2hep0a3a2ep1a2ea2a0a0a0a0a0a0a1ea2a2a3e3da0ep2a1ea2a0ea0e4p0e6p1e2gta1a0a4a1a1a1a2a2a2a0a0e6gya3a0a0a1a2a3a3a0a0a0e11ge5g
```

**After 40 turns** · long-p3004!valley1, beaver_pond: turn 91, 98 species, 606 points

```text
Short code: beaver_pond/wild/long-p3004!valley1/22/eve3ve2hep0a3a2ep1a2ea2a0a0a0a0a0a0a1ea2a2a3e3da0ep2a1ea2a0ea0e4p0e6p1e2gta1a0a4a1a1a1a2a2a2a0a0e6gya3a0a0a1a2a3a3a0a0a0e11ge5gp2VeVeVeVeVeVe4p2e3p0e9p0e6p2e3p0e10
```
