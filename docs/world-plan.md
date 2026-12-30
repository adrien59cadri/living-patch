# Plan: one place, one starting point

> **Archive direction (the player, December 2026).** The world map of today becomes an archive and goes away in the end. The game is the [story campaign](story-campaign.md) and Skirmish. This page stays as a record of how the world map was planned, not as a plan to build.

December 2026. A plan for task 48, not built. It answers where each spot on the map gets its one land and one start, how all neighbors help, and what happens to games in progress. Draft of the maps: [maps](maps.md).

## In short

- **Pennypack becomes two places along one creek** (the player's idea): **Upper Pennypack**, the woods with too many deer, and **Lower Pennypack**, the creek after a flood. Nothing else needs splitting
- **The other starts stay in single patches.** On the map they would be the Meadow or the pond a second time
- **All neighbors help, and share one limit.** Today's rules can already do it
- **Later, each place is fixed its own way**, and some cannot be finished without a neighbor
- **The first three steps need no new rules number**, and no saved game changes

## What was measured

Let them come on rules 24, played by the careful simple player of the [audit](simulation-audit.md): 24 deals each, 60 turns, no help.

| Start | Chapter 1 ends | Chapter 4 ends | Species, turn 60 | Life shared with its sibling |
|---|---:|---:|---:|---|
| Pennypack creek | 21.5 | 44.8 | 105 | |
| Creek after a flood | 20.3 | 43.2 | 105 | 84% with the creek |
| Pennypack woods | 16.5 | 40.7 | 100 | 64% with the creek |
| Woods with too many deer | 14.6 | 41.2 | 103 | 83% with the woods, 52% with the Backyard wood |
| Pennypack meadow | 16.1 | 41.3 | 98 | 71% with the woods, 27% with the Meadow |
| Beaver pond | 14.2 | 43.9 | 95 | |
| After the dam broke | 21.8 | 44.7 | 93 | 89% with the pond |
| Choked with reeds | 24.3 | 47.8 | 93 | 87% with the pond |
| Meadow | 18.0 | 49.6 | 85 | |
| Mown lawn | 20.0 | 53.1 | 80 | 93% with the Meadow |
| Overgrown field | 17.8 | 50.6 | 85 | 96% with the Meadow |
| Backyard wood | 16.6 | 44.4 | 94 | 52% with the Pennypack woods |
| Tinicum Marsh | 24.1 | 49.1 | 77 | 44% with the pond |

"Life shared" counts how often each species is there at turn 60 in both. Averages for chapter 4 leave out games that did not get there: 7 of 24 after the dam broke, 3 or fewer elsewhere.

## 1. Places

| Land or start | On the map | Why |
|---|---|---|
| Creek after a flood | **Lower Pennypack**, keeps the ID of Pennypack | Its question is its own: hold the bank before the next flood. Streams on the map lead here |
| Woods with too many deer | **Upper Pennypack**, new | Half its life differs from the Backyard wood, and so does the work: deer there, light and weeds here |
| Creek, usual start | Single patches | Less to decide |
| Woods, usual start | Single patches | Without its question |
| Pennypack meadow | Single patches | It has no steps like the Meadow |
| After the dam broke | Single patches | 89% the pond. The [sheet](sheets/pennsylvania.md#after-the-dam-broke) found no second real site. The pond can already drain on the map |
| Choked with reeds | Single patches | Pulling weeds is work in every place |
| Overgrown field | Single patches | 96% the Meadow, which turns into this when nobody mows |
| Mown lawn | Single patches for now | 93% the Meadow. It may come back as a turf place, once poor soil is a rule ([task 84](tasks.md#84-sources-for-kinds-of-wood)) |

This corrects the draft, which had the broken dam and the overgrown field as places. **A new place needs its own question and its own life.** As a rule of thumb, at most two thirds shared with any other place.

**Why these two halves.** The creek rises in Horsham, Montgomery County ([trail guide](https://greatruns.com/wp-content/uploads/2018/08/Pennypack-Trail.pdf)). It passes the Pennypack Preserve in Huntingdon Valley, where woods were planted and deer managed for two decades [K12]. Then it runs through the city's Pennypack Park [K109] to the Delaware. The lower half gets the water of everything above, so the flood belongs there. Later, what is done above can change what comes down: water runs one way.

The deer start of single patches quotes numbers from the city park. Upper Pennypack has its own source: the trust put more into managing deer from 1988 on [K154]. How many deer there were, we did not find.

## 2. Shared life

The woods and the creek both use the 271 species of Pennypack. A deck gets one new field:

- `life_of: "pennypack"` in place of `species`: the build fills in the list from that deck
- The new deck keeps only what is its own: name, land, start, spot, what opens it, special features and facts

**Built.** The app sees a normal deck, so no rule changes. It is only on the map, as single patches have the same woods in the Pennypack Creek valley. The build refuses to borrow from a borrower or another region. A species added to Pennypack reaches both places, and could change old deals in both: take the [same care as today](implementation.md#changing-a-deal-or-rule).

**One field for the start too, built:** `on_map` on a deck holds the name and the start on the map: Lower Pennypack, after a flood. The seed already holds the start (`long-abc12~flood`), so saves and codes need nothing new. **Do not remove the other lands from Pennypack**: old seeds pick their land from that list.

**Measured in Upper Pennypack**: 24 games by the careful player, without help. All finish chapter 1, after 15 turns (median, 11 to 19), and chapter 2 after 24. 22 finish chapter 4 within 60 turns, after 40.

## 3. Help from all neighbors

Before task 87 a new game took help from one neighbor, and asked which. The same test, with neighbors that had played 45 turns:

| New game at | Neighbors | Species that come: one / shared limit / all | Chapter 1 ends: none / one / shared / all | Species at turn 60: none / one / shared / all |
|---|---:|---|---|---|
| Beaver pond | 2 | 9 / 12 / 13 | 16.4 / 13.2 / 13.6 / 12.9 | 95 / 98 / 105 / 105 |
| Pennypack | 4 | 12 / 12 / 28 | 17.6 / 13.5 / 14.1 / 13.6 | 99 / 106 / 102 / 111 |
| Meadow | 3 | 8 / 12 / 15 | 17.8 / 15.8 / 15.1 / 14.9 | 85 / 90 / 93 / 94 |
| Backyard wood | 2 | 11 / 12 / 17 | 17.5 / 16.0 / 17.5 / 15.1 | 94 / 104 / 104 / 107 |
| Tinicum Marsh | 1 | 6 / 6 / 6 | 23.6 / 20.4 / 20.4 / 20.4 | 77 / 79 / 79 / 79 |

- **Share one limit of 12.** The neighbors take turns, each giving its best-linked species first. Seeds and nursery plants keep today's limits, for all neighbors together
- That is about as strong as one neighbor today. Without a limit, Pennypack would get 28 species for free
- **The game asks nothing.** It says: "Wood thrush from your Backyard wood, painted turtle from your pond"
- Saved help holds one place and name. It needs a list of who gave what. Old saves still read, as the deal only looks at the species

**Built.** The table again on the real code, with [neighbors.ts](../app/sim/audit/neighbors.ts): 24 deals a place, neighbors played for 45 turns.

| New game at | Neighbors | Species that come: one / all | Chapter 1 ends: none / one / all | Species at turn 60: none / one / all |
|---|---:|---|---|---|
| Beaver pond | 2 | 8.6 / 11.1 | 14.4 / 14.0 / 11.9 | 97 / 102 / 102 |
| Lower Pennypack | 5 | 12.0 / 12.0 | 19.7 / 18.0 / 16.7 | 107 / 109 / 110 |
| Meadow | 3 | 7.5 / 11.2 | 18.0 / 15.0 / 15.7 | 85 / 90 / 92 |
| Backyard wood | 3 | 10.8 / 12.0 | 16.2 / 13.5 / 15.0 | 93 / 103 / 104 |
| Upper Pennypack | 2 | 11.8 / 12.0 | 15.9 / 12.3 / 11.8 | 101 / 107 / 106 |
| Tinicum Marsh | 1 | 5.0 / 5.0 | 21.9 / 19.0 / 19.0 | 79 / 76 / 76 |

All together are about as strong as the best one, as planned. "One" is the neighbor that sends the most. Up to four more can walk over corridors, as before, from all neighbors together.

**Help while playing** comes second. Copied help replays exactly, because it is saved with the game. Life that arrives later can do the same as a **move**, like the events of the [trial campaign](campaign.md): it names the species and where it came from, whatever happens to that neighbor later. It comes at the start of a chapter. [Task 83](tasks.md#83-species-that-move-to-a-neighbor-with-a-limit) first tests how much is fair.

## 4. The map

Three columns fit a phone today, and rows can grow. Nine places need three or four rows.

```mermaid
flowchart TD
  pond[Beaver pond, a start] ---|stream| creek[Lower Pennypack]
  pond --- meadow[Meadow]
  meadow --- wood[Backyard wood, a start]
  meadow --- creek
  farm[Worn-out farm field, late] --- meadow
  wood --- deer[Upper Pennypack]
  deer -->|the creek runs down| creek
  creek ---|mill dams| tinicum[Tinicum Marsh]
  creek -.- mussel[Mussel river, later]
  brook[Mountain brook, later]
```

The woods now lie between the Backyard wood and the creek. The old way between those two stays in the data (`is_past`), for games that opened its road pipe or made a corridor. The brook has no line until a source gives one.

**Always a choice of two** (decided by the player). A new map offers two places that play differently, and each step on the way opens two more. There is no fixed order, and the game never counts how often you played. **Built**, but for the farm field and the brook, which are not places yet. The map shows the open places side by side, each with a line on what is different there (`in_short` on a deck).

| Moment | The choice |
|---|---|
| New map | **Beaver pond**: water, and beavers that do the work. **Backyard wood**: light, weeds and old trees |
| Chapter 1 done in one | The other one opens too |
| Chapter 2 done at the pond | **Meadow** or **Lower Pennypack** |
| Chapter 2 done in the wood | **Meadow** or **Upper Pennypack** |
| Chapter 2 done in Upper Pennypack | **Lower Pennypack** or **Mountain brook** |
| A living bank in Lower Pennypack | **Tinicum Marsh** or **Upper Pennypack** |
| Three kinds of forest birds do well in the Meadow | **Upper Pennypack** too |
| Two places finished | **Worn-out farm field**, or any place still open |

Both starts have a quick first chapter: 14 turns at the pond and 17 in the wood. Where only one of a pair is built or left, it opens alone. Places already open in someone's world stay open. These openings are rules of the game, not facts.

## 5. Length

The careful player finishes chapter 1 after 14 to 24 turns and chapter 4 after 41 to 50. Plants to add [run out](late-game.md) at about the same time as chapter 4.

- **A place counts as finished after chapter 4.** Playing on stays possible. One that [waits for a neighbor](#9-different-ways-to-fix-a-place) gets there later
- Six finished places are then about 270 turns, and nine about 400. No place needs more chapters
- Offer the summary of the late game there
- Task 60 checks whether the order changes any of this

## 6. Restart

Both stay, without other questions:
- **Restart this patch**: the same land, cards and help, from turn 1
- **New cards**: the same place and start, dealt again, with the help its neighbors can give now

What the old game did for the map stays, as today: opened streams, ladders, roads and what you learned.

## 7. Saves

| What someone has | What happens |
|---|---|
| Pennypack on the map, begun as woods or meadow | Plays on unchanged, under its name with its land behind it: "Pennypack (woods)". Only *New cards* makes it Lower Pennypack |
| A Pennypack woods game, now that the woods are a place | It stays at the creek's spot, and the new place starts empty. Moving it would break its codes and best score |
| A pond begun after the dam broke | Plays on. The seed knows its start |
| A single patch | No change |
| Achievements and best scores | Kept by place ID. The creek keeps those of Pennypack |
| Replay codes and copied maps | Still work. In a copied map, new places are simply not begun |
| Places already open | Stay open |

**Before step 2 is merged**, a test reads a saved world from before, with all of the above.

## 8. Adding a place

| | Today | After |
|---|---|---|
| Same life, another condition | A start, which the map cannot show | About 20 lines: `life_of`, land, start, spot, what opens it, special features |
| New life | A deck with its own list, paths and links | The same |
| A new rule | Code, a rules number, tests | The same |

- **Mussel river** has too few linked species to be a deck, so it stays planned. Its question is fish first, then mussels
- **Mountain brook** has its own life and one new rule, shade that keeps the water cold ([task 75](tasks.md#75-build-the-mountain-brook))
- **Pine Barrens** goes to the coast map, if the player agrees. Fire has no source yet
- **France**: the Élorn valley already is one place with one land and one start. New ones follow the [sheets](places-france.md)

## 9. Different ways to fix a place

From the player: places should differ in **how you fix them**, even where the land is alike. Today the same volunteers, and the same trained group, solve every place. And some places should not be finished alone.

**Each place has its own help.** Ideas to start from, none sourced yet. [Task 88](tasks.md#88-each-place-is-fixed-its-own-way) works them out:

| Place | Its main help | Not on offer |
|---|---|---|
| Beaver pond | Beavers do the work, if you feed them | Groups of volunteers |
| Meadow | A mowing plan, or grazing animals | Hunters |
| Backyard wood | The neighbors, one garden at a time | Hunters, big machines |
| Upper Pennypack | Hunters, and fences | Trained weed pullers at the start |
| Lower Pennypack | Planting days: many hands, but seldom | A steady group every turn |
| Tinicum Marsh | Refuge staff with boats, in dry turns only | Planting days |

**Some places wait for another.** A place may stop at chapter 2 or 3 until life or help arrives from elsewhere, for example over a corridor. You leave, make progress next door, open the way back, and go on. [Task 89](simulation-audit.md#places-that-need-a-neighbor) tries it first. Its rules:
- Two places never wait for each other, and there is always one that can go on
- What is missing must be real: a fish that has to swim up, a bird that has to find the place, plants from a nursery
- **Told once**, at the moment you get stuck: what is missing, not where to find it. The box on the map keeps that sentence, so nobody is lost after a break
- Single patches and games in progress never wait
- A place that waits loses nothing meanwhile

## Steps, each merged alone

Steps 1 to 4 need no new rules number.

| | Step | Size | Saves | Touches |
|---|---|---|---|---|
| 1, built | Pennypack on the map becomes Lower Pennypack: new games begin at the creek after a flood. Old ones show their land in the name | Small | Safe, the seed holds the start | `schema.ts`, base pack, `decks.ts`, `PlayPage.tsx`, map box |
| 2, built | Upper Pennypack as a place, with lines and what opens it. The two dropped spots leave the planned list | Medium | Safe, new ID | `bundle.ts`, dataset checks, base pack, map tests |
| 3 | All neighbors help, one limit, no question | Medium | Safe, help is saved with the game | `patches.ts`, `board.ts`, `debugLog.ts`, new game, How to play |
| 4 | **Built.** Finished after chapter 4: a mark on the map, and the summary | Medium | Only read | `opening.ts`, map, end of chapter 4 |
| 5 | Each place its own help, then places that wait. Tasks 88 and 89 | Large | New games only. **New number** | `prices.ts`, `game.ts`, deck data, How to play |
| 6 | Life that arrives at a new chapter, after task 83 | Large | A new move, in new games only. **New number** | `game.ts`, `arrivals.ts`, `debugLog.ts`, chapter screen |

## 10. Chapter 5 belongs to the whole map

An idea of the player for later. Chapters 1 to 4 finish a place. **Chapter 5 is played on several places at once**, or on the whole watershed.

- **Its goals are ones that no single place can reach.** An eel that gets from the marsh to the brook. A flood that does less harm at the bottom because the ponds and woods above hold water. An animal that needs more room than one patch
- **Animals that need a large range** are its best reward: they come to the map, not to a patch. They stay while enough connected places suit them, and leave when a link breaks. Candidates to check: bobcat, black bear, fisher and river otter in Pennsylvania
- **It shows on the map**: one view of all places, a few moves for the whole map, and no cards
- **It fits what is decided**: a place is still finished after chapter 4, and a map after about six places. Chapter 5 would then be the end of the map, and what makes the choice of neighbors matter

Not settled: how time runs in several places at once, and how a saved game of one place stays as it was. [Task 93](tasks.md#93-chapter-5-for-the-whole-map) works it out, and [task 94](tasks.md#94-animals-that-need-a-large-range) finds the animals.

## The player's answers

1. **Fewer near copies. Answered: yes.** The broken dam and the overgrown field are no places of their own. They stay in single patches
2. **Two places along the Pennypack. Answered: yes**, named for where they lie on the creek: Upper and Lower Pennypack
3. **All neighbors help together. Answered: yes**, with one limit of 12 species and no question
4. **A place is finished after chapter 4. Answered: yes, for now.** Volunteers may still be part of it. Later, finished could mean that the place needs nobody ([task 91](https://github.com/adrien59cadri/living-patch/pull/325))
5. **Where to begin. Answered:** always a choice of two, first the Beaver pond or a wood. The wood is the Backyard wood, as it is built, and differs most from the pond: 19% shared life
