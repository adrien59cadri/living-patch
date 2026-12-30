# The world map as the campaign

> **Archive direction (the player, December 2026).** The world map of today becomes an archive and goes away in the end. The game is the [story campaign](story-campaign.md) and Skirmish. This page stays as a record and a stock of ideas, not as a plan to build.

Plan from task 74, not a game change. First map: Pennypack. Choose **Backyard wood or Beaver pond**: manage light and weeds, or dam and water. Finishing chapter 4 counts as one finished place; play may continue.

## Opening maps

Recommend four finished places to open the next map, only when the current map has at least five playable places. Otherwise keep maps open. A locked map shows its river, work, places and `3 of 4 places finished: finish one more`. Never lock a begun place, an opened map, single patches, daily patches or Practice. The threshold is untested.

Order: **Pennypack Creek → Delaware at Philadelphia → Élorn and bay of Brest → New York Harbor → Klamath**. UK follows once a catchment is chosen. Delaware is a proposal, not six established places; the mouth stays on Pennypack. Finish one map before building the next. French basins are separate maps. Stages accumulate: more life, setbacks, mending damage, pollution.

## What each map teaches

Each numbered item is a teaching bundle, not a claim that every action is built. Existing skills recur; at most three bundles per map.

| Map | First introduction: actions; pressure; land and first place |
|---|---|
| Pennypack | 1. Plant, observe food and shelter, pull weeds, hire help; invasions; Backyard wood. 2. Open or retain a canopy gap, control deer and use fences; browse and blight; Backyard wood and Upper Pennypack. 3. Mend a dam, mow, protect a bank or open a stream; drought, floods and blocked water; Beaver pond, Meadow and Lower Pennypack. |
| Delaware | 1. Manage water and reeds against tides and floods; tidal marsh at Tinicum. 2. Protect mussel beds and their host-fish route; sediment and passage; Mussel river, proposed. 3. Contain old waste while stabilizing a bank; contaminated tidal waterfront, proposed. |
| Élorn | 1. Grow connected hedges or use a grass strip; runoff over gravel; Élorn valley. 2. Weigh stored water against fish access; reservoir at Drennec, proposed. 3. Restore a former weir site; interrupted river passage; Kérigeant, proposed. |
| New York Harbor | 1. Build shell and monitor young oysters instead of assuming renewal; poor settlement; oyster reef. 2. Capture runoff; paved street and rain garden at Gowanus, proposed. 3. Isolate or remove contamination; industrial canal, proposed. |
| Klamath | 1. Make passage where a barrier remains; river reaches. 2. Protect depth and spawning beds; low water and sediment. 3. Follow young downstream and adults upstream; estuary to headwaters. All proposed; Tribal review precedes public story. |
| UK, later | Not sequenced: select one evidenced river map and its places first; do not treat five UK candidates as one watershed. |

Pennypack also introduces swapping, wishes, nest boxes, seed and nursery, culling or hunting, crews, ponds, corridors and ladders. Flood and a blocked stream already appear early: keep them as a first taste without altering saves. Future rules need evidence and trials; pollution, downstream effects, cross-place movement and Klamath passage are **not built by this plan**.

### Special features, in proposed order

Counts are today's [features](../app/src/lib/features.ts), not general threats. Ideas have zero built features; `→` gives a target, not a claim. Counts should grow along the campaign. If a distinct supported feature cannot be found, move the place earlier or leave it out; do not invent one.

| Map | Places in teaching order: built count |
|---|---|
| Pennypack | Backyard wood **1**, Beaver pond **1**, Meadow **1**, Upper Pennypack **1**, invented worn-out field **0→1**, mouth **0→1**, Lower Pennypack **2**. The field's bare soil and the mouth's old-waste bank are future candidates, not current features. |
| Delaware | Tinicum **2**; Mussel river, Cramer Hill and Washington Avenue **0→2 or more each**. Their distinct features and local evidence still need review. |
| Élorn | Élorn valley **2**; Drennec, Cleusdrein, Kérigeant, Kerhamon and the estuary **0→2 or more each**. A third feature later in the map is **not found** yet. |
| New York Harbor | Oyster reef **2**; Piermont, Gansevoort, Second Street and Gowanus Canal **0→2 or more each**. A supported third later feature is **not found** yet. |
| Klamath | Five proposed reaches **0→3 or more each**; distinct features and ordering still need evidence and Tribal review. |

Later maps cannot yet meet the increasing-feature decision. Keep Élorn and the reef at two until a third feature is supported.

## How hard today?

Expectation: the first map should finish sooner and lose less. The [audit](simulation-audit.md) does not establish that. At `7a05614`, rules 24, base and France, the careful bot played six seeds (`long-p3001`–`long-p3006`) per deck in Let them come, usual pace and difficulty, without help, for 60 turns, continuing chapters. Runtime: 1m40s. Medians exclude runs not reaching that chapter; losses include repeats.

| Deck | Chapter 1 / 2 / 3 / 4 turn | Finished | Losses, median (range) |
|---|---|---:|---|
| Backyard wood | 14 / 31 / 35.5 / 40 | 5/6 | 21 (8–31) |
| Beaver pond | 18 / 31 / 42 / 42 | 5/6 | 19 (13–26) |
| Meadow | 16 / 41 / 47 / 52 | 6/6 | 19 (3–33) |
| Upper Pennypack | 16.5 / 24.5 / 35.5 / 40.5 | 6/6 | 10.5 (4–26) |
| Pennypack, mixed lands | 18 / 24.5 / 40 / 45 | 4/6 | 13.5 (5–31) |
| Tinicum, Delaware candidate | 21.5 / 28 / 46.5 / 51.5 | 6/6 | 6 (4–9) |
| Élorn | 19 / 26 / 39 / 44 | 6/6 | 8.5 (7–14) |

Bot outcomes are not human wins. Pennypack deals several lands, not only the map's flood start. Identical suffixes do not mean identical decks or random streams. Reef and other proposed maps were not included. Backyard wood has the shortest first chapter here, but is not proven easiest. Its `long-p3006` took 38 turns to chapter 1, lost 31 times and did not finish by turn 60. Reproduce with `npm run --silent audit:simulation`; repeat with more seeds, fixed map starts and players before gating or rebalancing.

## Learning and story

The [tree](../app/src/lib/tree.ts) teaches seed and nursery before sharing, fish before streams, and walkers before corridors. Carry **knowledge** forward once; keep physical nurseries, streams and corridors local. Offer actions where meaningful; basic planting, pulling and water care stay available. Discovery must not change replay legality. Preserve prior learning; test reset and import.

Keep the story's missions, short visits, pauses, place choices and cause-and-effect as map presentation. Do not silently convert its separate saves or replay choices as new moves. Seasons and “while away” stay proposals; closing the app changes nothing. Retain the trial and saves until a reviewed migration or export exists. Do not carry unsupported cross-watershed journeys forward.

## Delivery, smallest first

1. **Read-only map grouping:** stable map IDs separate from pack/region IDs; show Pennypack and Delaware with only documented water links. Keep existing place IDs, paths and slots. The current regional map can still open.
2. **Progress display:** derive finishes from existing games; show suggested next maps and the two starts, without locks. Preserve previously opened places, regional lessons and achievements.
3. **Map-specific navigation:** associate places and future plans with watersheds, not language or pack. Coast, Klamath and UK need a map definition, localized names, researched places and appropriate enabled guides/decks; a region with a guide but no deck is not playable.
4. **Transfer and learning:** preserve regional `LPMap2` import/export and old resets; design and test a versioned multi-map transfer before adding it. Copy knowledge without copying local works, duplicating benefits or losing undo. Migrate idempotently; keep an untouched backup.
5. **Optional opening gates and story:** only after enough playable places, trials and review. Keep every begun game reachable. New outcomes or move rules need their own compatibility decision; this plan changes neither rules 24 nor saved results.

## Questions for the player

1. Four of at least five places, or six of ten? **Recommend four initially**, with six only when ten distinct places exist; keep already unlocked maps open.
2. Is Backyard wood a good first lesson despite its occasional high losses? **Recommend offering the pond alongside it** and testing both with new players.
3. Should existing story saves stay separate? **Recommend yes**, until an explicit, reversible migration is tested.
