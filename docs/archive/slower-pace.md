# A slower pace

On trial: turn on "Slower pace" in Settings. The open questions are below. Status is in the [roadmap](../roadmap.md#on-trial).

**What was felt**: a long game got easy and busy. With so much in the patch, the player no longer knew well what they were placing, could not remember it all, and played a bit carelessly. That suits a relaxed idle game, which can stay. A second, deeper way to play is wanted.

**What one reported game shows** (Pennypack, let them come, 45 turns):
- 100 species and 610 points, with 3 species lost and the herd held at 2 for the whole game by a hunt arranged on turn 2
- From turn 36 to 39 it planted 5 or 6 plants a turn, one point or none for most
- In the last 10 turns it only ended turns while effort piled up to 39: nothing was left worth buying
- An invasive plant was pulled once and was no longer a worry

**The idea**: time passes slower, and what you do takes time to have an effect, perhaps by seasons ([plan](seasons-plan.md), on hold until now).

**Being tried out** (December 2026, "Slower pace" in Settings): 1 and 2 below. Two species a turn; plants take 2 turns to grow, shrubs and vines 3, trees 5, before animals can live on them. The rules are in `app/src/lib/slow.ts`. A simple bot over 45 turns, 25 games each:

| | Species at turn 45 | Turns with more than 2 added | Lost | Effort left at turn 45 |
|---|---|---|---|---|
| Let them come | 68 | 3 | 28 | 43 |
| Let them come, slower | 55 | 0 | 41 | 31 |
| Long game | 67 | 7 | 7 | 10 |
| Long game, slower | 63 | 0 | 8 | 15 |

**Why the slower pace lost more**: not nature, but two clocks. Planting was halved while deer bred as before, so the herd grew before there was effort for a hunt. Same deals, 60 games each:

| Let them come | Species at turn 45 | Lost | Of these to deer |
|---|---|---|---|
| Usual pace | 70 | 24 | 15 |
| Slower, deer as before | 60 | 35 | 24 |
| Slower, deer 3 times slower (since rules 20) | 67 | 22 | 12 |

Deer eating young plants is real, and players who want more of it can now pick the Hard level.

Still open: effort piles up late in either pace. See [a use for a grown patch](../late-game.md). What to ask players: is each species remembered, and is waiting for a tree fun?

**Proposals to test**, smallest first. Each is a guess:
1. **Fewer, weightier choices**: one or two plantings a turn, so that each is remembered
2. **Time to take effect**: a plant is young for some turns before it feeds anything; a tree takes much longer. What is on its way is shown
3. **A field journal**: what you placed, why, and what it has done since
4. **Seasons**: the rules already tried in a simulation, rule set 8 of the plan
5. **Problems that keep coming** late in a game, so that stored effort has a use and care is needed

**What to look at first in the screen**: how much there is to read on one screen, and whether the patch still shows each species once there are 100.

**Cards and actions closer together** (to try as a proof of concept): today the actions are tiles above the patch and the cards a bar at the bottom. One place for everything a turn can spend effort on, say the bottom bar with two tabs or one row holding both.
