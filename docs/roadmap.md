# LivingPatch roadmap

[Shipped](#shipped) · [Experiments](#experiments) · [Next](#next) · [Simulation priorities](#simulation-priorities) · [Research](#research) · [Later](#later)

December 2026. This page tracks status and open questions. Work that is ready to pick up is in [tasks](tasks.md). For current behavior see the [simulation guide](simulation.md), [Life List](life-list.md) and [game design](game-design.md). The proposals below carry no delivery dates.

## Shipped

| Area | Available today |
|---|---|
| Explore | Home with a daily food chain and game resume, regional species guides, relationship and loss views, planting recommendations and personal sightings. Data validation rejects unsourced interactions. |
| Play | A Play menu that tells single patches from the world. Guided game, calmer daily puzzles, practice, long games with four chapters and Let them come. Several places offer alternate starts. Three levels of difficulty, and achievements that outlast the map. |
| Land | Ponds and dams, water levels at Beaver pond, succession in Meadow, light in Backyard wood, marsh at Tinicum and hedges in the Élorn valley. |
| Map | Neighbor arrivals, saved starting help, seeds, shared nurseries, stream openings and wildlife corridors. The map shows river barriers, reconnection progress and three branches of work. A blocked stream can get a fish ladder or be opened. |

## Experiments

Enable these in Settings. The questions and follow-up ideas below remain open.

### Slower pace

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

Still open: effort piles up late in either pace. See [a use for a grown patch](late-game.md). What to ask players: is each species remembered, and is waiting for a tree fun?

**Proposals to test**, smallest first. Each is a guess:
1. **Fewer, weightier choices**: one or two plantings a turn, so that each is remembered
2. **Time to take effect**: a plant is young for some turns before it feeds anything; a tree takes much longer. What is on its way is shown
3. **A field journal**: what you placed, why, and what it has done since
4. **Seasons**: the rules already tried in a simulation, rule set 8 of the plan
5. **Problems that keep coming** late in a game, so that stored effort has a use and care is needed

**What to look at first in the screen**: how much there is to read on one screen, and whether the patch still shows each species once there are 100.

**Cards and actions closer together** (to try as a proof of concept): today the actions are tiles above the patch and the cards a bar at the bottom. One place for everything a turn can spend effort on, say the bottom bar with two tabs or one row holding both.

### Bring the creek back

Year one is playable. The longer arc below is a proposal.

- **What it is**: the map played as one long story, "Bring the creek back". It should last for **hours, over many visits**, not one evening. The free map stays next to it, and no place is ever locked there
- **How long**: a player reported 3 to 15 seconds a turn. So 300 to 400 turns are between 15 minutes and 1 hour 40, and hours of play can't come from turns alone. It takes many short missions, each with a problem of its own, and decisions that need thought
- **Shape**: a valley over several years. Each year has about 6 missions on patches that stay, and one decision for the valley after each
- **Built as a trial** (Settings, Game (beta)): year 1, with 6 missions in the Beaver pond and the Pennypack, 4 decisions with later effects, and a "Wait" button for quiet turns. See `docs/game-design.md`. In simulations a year takes about 100 turns. It counts the player's real time, to plan the next years by
- **Next, if the trial is fun**: a year for the Meadow and the woods, one for the marsh, goals that need several patches, and the tree of work for the whole map as the long arc
- **Length must come from new problems, not more turns.** Five things carry it:
  1. **Patches stay.** You look after one valley, not a row of levels. A patch that stands by itself goes on living while you work elsewhere
  2. **You come back.** Something happens in an old patch (a dry year, a new weed, deer from next door), and what you built there decides how bad it is
  3. **Goals for the valley**, met by several patches together: eels from Tinicum up to the Backyard wood, a fox that can walk from the Meadow to the woods, a hawk that nests in three places
  4. **The tree of work for the whole map** opens step by step: nursery, streams, corridors, then people
  5. **Each act teaches one new idea**, with a line on what really happens and its source

| Act | Where | What it is about | What opens |
|---|---|---|---|
| 1. Water | Beaver pond after the dam broke, then Pennypack after a flood | Beavers and living banks hold water and soil | Opening the stream |
| 2. Open land | The overgrown Meadow, then the lawn beside it | Grassland needs care, and connects places | The nursery, the corridor |
| 3. The woods | Pennypack with too many deer, then the Backyard wood | Hunters, deer, light and shade | Work with neighbors: volunteers, cats kept in |
| 4. The valley | Tinicum choked with reeds, and back to every patch | A hard year hits all of them at once | The ending: the whole creek, and what you brought back |

- **Short visits**: each act is made of steps of 15 to 25 turns with a goal, a small ending and a line of story, so that a few minutes always get somewhere
- **Losing**: a step can be tried again from its beginning. Nothing earlier is lost
- **To decide**: whether earlier choices can make a later step harder. A first version only helps
- **To watch**: the same chapters five times over would feel like work. An act may skip a chapter that teaches nothing new
- It could take the place of the learning run below, which it does better

## Next

**Who does what, in what order**, December 2026. Work that takes many tokens goes to Codex by default: research, large refactors with a clear check, many records or files. Claude keeps what is small and needs a decision about the game, writes the [tasks](tasks.md) and reviews them. Rule changes go one at a time, as each touches the same few files. A row can be done side by side.

| | Claude | Codex |
|---|---|---|
| 1 | Done: **one mode for the world**, new Long games stand alone ([step 3](game-modes.md#steps)) | [World overview and resets](tasks.md#1-world-overview-and-resets) |
| 2 | **Difficulty** that changes the game but not the cards dealt, and one level for a whole world | [Fixed games to compare with](tasks.md#2-fixed-games-to-compare-with), then the [mussel river research](tasks.md#3-mussel-river-research) |
| 3 | **Places that open as you go**. Needs the overview, and a bot test first | [Faster unit tests](tasks.md#8-faster-unit-tests), then [playable replays](tasks.md#4-playable-replays) |
| 4 | Design the chapters and dangers of **the next place**: mussel river or oyster reef, whichever the research supports | [A place without deer](tasks.md#14-a-place-without-deer) ([P4.1](#generalize-ecological-mechanisms)), then [evidence for what animals do](tasks.md#5-evidence-for-what-animals-do) and [New York Harbor species](tasks.md#10-new-york-harbor-species) |
| 5 | Review and play it | **Build the next place**: its species, sourced links and deck, from the design |

After each row, play it before going on. The other [tasks](tasks.md) can be taken at any time.

### Game modes and the Play menu

The menu is shipped: single patches, the world and the story are apart, each with its own address. New Long games no longer count for the world. See the [plan](game-modes.md) and its steps.

### World overview and reset controls

Prioritize this before adding another playable region. Today the map shows one region at a time, but **Start the map over** calls [clearLong](../app/src/lib/gameStorage.ts) and clears long games and map progress across every region. First, make the global scope explicit in the button and confirmation, even if regional resets ship later.

Propose a **World → regional map → patch** hierarchy. At `#/play/world`, show all regions together. Each region should open its map and show active patches, completed chapters, biodiversity, restoration score and progress on connections. Show the combined current world score, link to restoration achievements and label future regions separately. Keep historical bests distinct from current progress.

| Action | Where | Intended effect |
|---|---|---|
| Restart this patch | Long game → New game | Replay the same starting deal in the current mode. |
| New patch | Long game → New game | Replace that game with a fresh deal. |
| Restart map | Regional map | Clear the world games, connections and learning for the named region only. Preserve every other region. A Long game is a [single patch](game-modes.md), so it is restarted on its own page. |
| Restart world | World overview | Clear the world games of every region, corridors, stream openings, ladders and map learning. |
| Clear achievements | Settings | Clear recorded high scores and firsts while keeping all playable progress. |

Before confirming a reset, name the affected places and explain what stays. Preserve daily games, campaigns and the Life List throughout. Only Settings clears achievements.

**Acceptance check.** Start games in Pennsylvania and France, build a connection and earn an achievement. Cancel a reset and verify nothing changes. Restart one region, reload and verify the other region still plays from its saved moves. Restart the world and verify both regions are empty and achievements remain. Test clearing achievements separately with active games in both regions.

### Connect Explore and Play

Ready to pick up as a [task](tasks.md#7-from-a-species-to-the-game). Show where a species can appear in the game on its detail page. Distinguish membership in a deck from presence in the current deal.

### Life List habitat recording

The [sighting form](../app/src/components/SightingModal.tsx) currently saves location but omits habitat, so "Wide-ranging" can't be earned with new sightings ([task](tasks.md#6-habitat-in-the-life-list)). Consider a habitat selector using the existing vocabulary. Check that old records with no habitat still work and that recording two habitats can earn Wide-ranging.

### Plant traits and reproduction

Extend plant species data with human health and reproduction information:
- Add allergen classification (highly allergenic, mildly allergenic, non-allergenic)
- Document mode of reproduction (seed, vegetative, fragmentation, etc.)
- Display on species cards to help users identify allergenic plants and understand plant strategies
- Support filtering by allergen status and reproduction type
- Cross-reference with related plants using same reproduction strategy

**Impact**: Provides practical information for users with allergies; enhances understanding of plant ecology and life strategies.

### Organism type preferences

Allow users to customize which organism types to track and display:
- **Settings Page**: Add organism type toggles (Mammals, Birds, Reptiles, Amphibians, Insects, Plants, Fungi)
- **Quick Presets**: Provide preset configurations ("Birds Only", "Botanist", "Zoologist", "All Except Fungi", etc.)
- **Dynamic Filtering**: Filter species lists, forms, learn page, and life list based on enabled types
- **Smart Defaults**: Remember preferences across sessions; default to all types enabled
- **Data Preservation**: Keep sightings for disabled types; reappear when re-enabled
- **UX Guidance**: Show count of hidden sightings and helpful messages when type disabled

Review the [existing plan](plan-organism-type-preferences.md) against current regional guides and saved sightings before implementation.

**Use Cases**: Bird watchers (birds only), botanists (plants + fungi + insects), zoologists (all animals), pollinators (plants + insects + birds)

### River restoration choices

**Next, on the places we have**:
- **Barriers also keep invaders out.** The other fish ladder at Daniels Dam in Maryland was closed when northern snakeheads were found below it ([DNR](https://news.maryland.gov/dnr/?p=42711)). Opening a stream could one day let a pest in too, which would make the ladder a real choice
- **Gravel beds for fish to spawn in** (idea from a player). An action for places with a stream, for fish that bury their eggs or build nests of pebbles:
  - *What is known*: after about 14,000 cubic yards of washed gravel went into one site of the American River in California, nests went from 0 to between 700 and 1,100 in a year ([Fish and Wildlife Service](https://www.fws.gov/project/restoration-native-salmonid-conservation)). Mud undoes it: brook trout eggs survived less with more fine sediment, though not at every stage ([Forest Service](https://research.fs.usda.gov/treesearch/1514))
  - *What Mossy Earth does*, on two brooks of the River Chew in England: mostly stop the mud, with drains across farm tracks, a wetland to catch it and planned fences for cattle. The page has no results yet ([project](https://www.mossy.earth/projects/spawning-tributary-restoration))
  - *In the game*: gravel only lasts on a stream whose banks hold. Without that the next flood or muddy year covers it. So banks and hedges come first, which is what the Élorn already teaches
  - *Two things can be wrong, and the player has to see which*: fish can't get there, or they can and mud covers the gravel. From the [Mossy Earth field notes](knowledge/mossy-earth.md)
  - *Test before building*: the same patch and moves with the way open or blocked, and the gravel clean or muddy. Count young born there apart from fish that arrive. If opening the way helps just as much on muddy gravel, the choice about the land means nothing
  - *Where*: Élorn first (salmon, trout and brook lamprey already need `clean_gravel`), then the Pennypack for creek chubs, which pile pebbles over their eggs
  - *Read first*: a study of gravel added to rivers in Norway and followed for up to 18 years ([Pulg and others 2021](https://doi.org/10.1007/s10750-021-04646-2)) and a [review of many](https://doi.org/10.1186/s13750-019-0162-6). Both sites were down when we tried, and we have only seen search summaries
- A real Pennypack Creek step: Philadelphia Water plans to take out the Roosevelt dam and build a rock ramp for fish; in design when read ([project page](https://water.phila.gov/projects/p40760/))

## Simulation priorities

Proposed for review after the [P3 simulation audit](https://github.com/adrien59cadri/living-patch/pull/133). The IDs identify proposals. The rows give the suggested order within simulation work, leaving the existing [Next](#next) list in place. Effort estimates are relative. UK research can start alongside replay tools.

| Proposal | Effort | What to try and how to judge it |
|---|---|---|
| **P3.1 · Playable replays** | Medium | Let players open a URL or paste a code, step through decisions, inspect population changes and take over in a sandbox. Keep saves and achievements untouched. Export interesting audit runs as repeatable test cases and check that each opens at the expected turn, score and species counts. |
| **P7 · UK research** | Small | Prepare a separate, sourced research PR for the [UK map candidates](#uk-map-candidates). Identify a distinct restoration decision and a local species list for each promising place before selecting a world. |
| **P4 · Correctness and explanations** | Medium | Warnings now match actual losses and say why (done). Explain each dependency loss in the debug log. Test whether feeding order should change outcomes. Compare difficulty settings on identical deals and preserve old replays. |
| **[P4.1 · Generalize ecological mechanisms](#generalize-ecological-mechanisms)** | Large | Make roaming herbivores optional. Reproduce both existing deer herds with shared rules, then test a place without a herd and one with several simultaneous pressures. |
| **P9 · Regression monitoring** | Medium | Run larger simulations on a schedule outside ordinary PR checks. Compare balance, catalog coverage and runtime against previous releases. Flag dominant strategies and repeatedly unmet goals for review. Check that a flagged game can be replayed before diagnosing an impossible objective. |
| **P6 · Gameplay balance** | Medium | Compare early, delayed and skipped volunteer hires. Test culling against hunting, review chapter progression by place and try [great works](#great-works-for-a-grown-patch) as a use for surplus effort. Look for multiple viable strategies with different costs now and consequences later. |
| **P5 · Ecological depth** | Large | Test shared food limits, predator and prey cycles, habitat competition and gradual recovery. Add one interaction at a time, with a scenario showing how [seasons](seasons-plan.md), life stages, pollination, seed dispersal or habitat builders such as beavers and oysters change the outcome. |
| **P8 · Connected landscapes** | Large | Extend [map progression](#map-progression) and [river restoration](#river-restoration-choices) with downstream effects, refuges, source populations and recolonization through corridors. Try a regional objective where a player can trace a change in one patch back to an action in another. |

Start the replay library with paired examples of cascading extinction and recovery, deer pressure with and without intervention, meadow succession, invasive takeover, predator imbalance, early volunteers, blight and a thriving 60-turn patch. The [simulation guide](simulation.md#a-real-replay-move-by-move) gives a worked example for checking a replay by hand.

**Review question.** Which outcomes should stay stable across releases, and which should deliberately change when a new ecological rule lands? Agree on those expectations before using the P9 reports to judge P6 and P5.

### Generalize ecological mechanisms

**P4.1 · Proposed before expanding to new ecosystems.** A player restoring a New York oyster reef should be able to finish a chapter without hiring a deer hunter. Today each [deck](../pack-tools/lib/schema.ts) must name a `grazer`. Pennsylvania chooses white-tailed deer and the Élorn valley chooses roe deer. The catalog supplies their diets, while [the simulation](simulation.md) gives a single herd its own growth, browsing, controls and goals.

Keep the distinction between residents that depend on local food and roaming animals that can feed elsewhere and return. A herd can still visit after stripping a patch. Represent seasonal migrants separately when a scenario needs timed arrivals and departures.

#### Suggested sequence

1. **Make the herd optional.** Preserve the existing deer settings as defaults for current decks. With no herd, omit its births, damage, warnings, actions, difficulty modifiers and chapter requirements. Check the final quiet turns in particular.
2. **Share population rules.** Let a place configure reproduction, capacity, immigration and browsing pressure. Identify which limits come from local food, habitat, predation or the wider landscape. Keep the current growth and feeding order for the first comparison. Test new population dynamics separately under P5.
3. **Use evidence for behavior.** Audit `hunts_fawns`, `eats_seedlings`, `builds_dams` and `outbreaks`. Prefer a sourced predator, prey and life stage over a general fawn-hunter flag. Evidence that a predator takes young does not establish how much it slows population growth. Keep that tuning explicit. Let a species combine behaviors such as browsing and seed dispersal. Add distinct processes such as dam building or filtration only when their effects can be tested.
4. **Match actions and goals to local pressures.** Offer fencing, population control, predator recovery, habitat repair or reconnection where appropriate. Describe the cause and available response in the UI, forecast and debug log. Allow simultaneous pressures and apply combined damage once before resolving dependent losses.

#### Checks before adoption

- **Existing games.** Capture fixed daily, long and Let them come runs in Pennsylvania and France before refactoring. Compare deals, legal moves, counts, losses, chapter progress and scores turn by turn. Replay historical saves under their [original rules](implementation.md#long-games-and-replay-versions). Version intentional outcome changes.
- **No herd.** In the [New York Harbor proposal](knowledge/new-york-harbor.md), test a chapter about wild oyster settlement and survival without any deer prompts or hidden hunting requirement.
- **Overlapping pressures.** Have a roaming browser and an insect outbreak hit the same plant. Verify both causes are visible, the plant is lost only once and dependents with alternative food survive. Protecting against one threat should leave the other active.

## Research

### Catalog coverage

Keep new interactions sourced and check existing records before adding species. The [coverage review](knowledge/coverage.md) and [data guide](../pack-tools/README.md) describe the remaining work and validation.

- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: see `keystone-plants-ecoregion5.md` for the genera still missing
- **Fungi**: see `plan-fungi-support.md`

### Cats and community action

- The domestic cat is recorded in both real places (18 times at Pennypack, 7 at Tinicum), and only a feral cat of Florida is in the data. It needs its own entry for eastern Pennsylvania, with links to the birds and small mammals it kills
- [Loss, Will and Marra 2013](https://doi.org/10.1038/ncomms2380) estimate that cats kill billions of birds and mammals a year in the United States, and that cats without an owner do most of it. So keeping pets in is only part of the answer. The size of the number is disputed: say "many"
- **In the game** a cat comes from the houses next door, never as a card. It thins out small birds, chipmunks and mice a little each turn, and nothing here holds it back. The rat could work the same way, but owls, hawks and snakes do hold it back
- **The answer is with people**: talk to the neighbors, so that cats stay indoors. It costs effort once and lasts. In the tree it belongs to the People branch and helps every patch
- **Tone**: cats are loved. It is about keeping them in, for the birds and for the cat. No harm to a cat is ever an action or a picture
- Long games only, from chapter 2, with a new `LONG_RULES` number. To research first: what kinds of keeping cats in work, and by how much

### Habitat data and management

Compare sourced light, soil and moisture requirements before extending the planting guide to gardens. Evaluate how standing dead wood, leaf litter and competing land uses could change establishment. The [land plan](land-plan.md) records the earlier proposals. Check for an effect on planning relative to random play.

Before allowing direct transplants between patches, research viable source populations and collection limits. Investigate seed banks after drainage or dam failure, including which seeds remain viable. Test whether receiving patches benefit too much from existing neighbors before expanding bidirectional help.

### UK map candidates

For P7, build on the [Mossy Earth notes](knowledge/mossy-earth.md) and [European rewilding research](knowledge/rewilding-europe.md). These are questions to investigate. Pennypack remains the current focus.

- **Scottish firths.** Where could native oyster reefs and seagrass beds provide complementary nursery habitat?
- **Atlantic temperate rainforest.** How does woodland regeneration affect the humid conditions lichens need?
- **English river catchments.** Where has beaver restoration changed downstream flood peaks? What separate evidence links changes in bank habitat to water vole recovery?
- **Scottish Highlands.** When does reducing deer pressure allow woodland to reconnect naturally?
- **Peatlands.** How quickly do water levels, carbon storage and biodiversity respond to rewetting?

## Later

### Shared development tools

Build on the [pack inspectors](implementation.md#inspect-source-packs) and [shared skills](../.claude/skills/). These are suggestions for future work.

- Alongside playable replays, add a command to show the first illegal move or unexpected loss from a copied code. For scheduled runs, compare matched results across revisions and show outliers with reproduction steps.
- Check local documentation links and research source IDs, grades and duplicate citations automatically. Keep scientific interpretation in human review.
- If the task queue grows, list eligible work from [tasks](tasks.md) and flag open claims. Keep that page as the source of truth.
- When reviews recur, standardize ecological review, playtesting, documentation checks and campaign design. Extend existing skills first. Add a new one only for a distinct decision or deliverable.

### Daily goals and starting situations

Asked for by a player: more varied starting situations, and a specific goal to reach.

- **Start from more situations**, not only a few healthy plants: after a flood, overrun by an invader, heavily browsed by deer, a mown field, a pond that dried out, or a patch that is half built and missing something
- **A goal for the day** that fits the situation, such as bring the frogs back, clear an invader and keep it out, get an owl to stay, or keep every species through a dry year
- Today's patch already has a setback, invaders and a wish. The goal would replace the wish as the point of the day, with the score as how well it was done
- To check for each: it can be reached from that start, more than one way of playing reaches it, and it is not reached by ending turns. `gameVariety.test.ts` is the place
- Changes how daily patches are dealt. A day already under way needs to stay as it was

Consider additional starts for Backyard wood and Tinicum. Preserve deals already in progress.

### Learning run

- A short guided path along the map that teaches one thing at each stop, say food chains in the valley, water at the Beaver pond, then keeping the Meadow open
- Short goals and few cards, with a plain line on what happens in nature and a link to the source
- It builds on the guided first game, can be skipped, and locks no place

### Great works, for a grown patch

Late in a long game effort piles up. The [proposal](late-game.md) gives a finished patch one lasting purpose: wild, shared with people, or shelter for them. Not built.

### Map progression

**Places that open as you go** (idea from a player, December 2026; a proposal, not built). The order in which you do the map becomes a strategy. Until now no place was ever locked, so this needs care:

- **Pick where to begin**: the Pennypack, the Beaver pond or the Meadow. Each is good at something for the rest of the map: water, seeds of field flowers, or trees and birds
- **What opens the others is something nature needs too**, and each has two ways, so there is always a choice:

| Place | Opens when | Or when |
|---|---|---|
| The two you did not pick | One patch has finished chapter 1 | |
| Backyard wood | The Pennypack raises 3 kinds of forest bird | A shared nursery is learned |
| Tinicum Marsh | The Pennypack has a living bank, so that less mud flows down | The Beaver pond is full, so that it holds floods back |

- **A locked place shows what it waits for**, on the map and in the patch that can open it, like the tech tree does
- **One long goal that rewards the order**: for example eels all the way to the Backyard wood in the fewest turns, kept in the achievements
- **Nobody loses anything**: a place that was ever played stays open, and "All places open" is a setting. Daily patches and the Play page keep every place
- **Whole maps can wait too** (same player): finishing something on one map opens the next. France could open once one patch in Pennsylvania stands on its own, a salmon river in the Northwest once every river of a map runs free, and a coast with an oyster reef once Tinicum is healthy. The map then says what it waits for. It starts when France is more than a first version, since a reward has to be worth it. Anyone who already added France keeps it
- **To test first**: with a bot, that each of the three beginnings can open all five places, and that none is clearly the fastest. If one is, there is no strategy
- **To watch**: the same first chapter three times over feels like work. An opened neighbor should help the next patch enough to skip some of it

Each new station needs a sourced species list and a restoration problem that plays differently. Consider larger zones and stories spanning several lines as the map grows.

See [World overview and reset controls](#world-overview-and-reset-controls) for how regions fit together and what survives a restart.

Keep places open to new players. Each new station needs a sourced species list and a restoration problem that plays differently. Consider larger zones and stories spanning several lines as the map grows.

- **Shared deer hunt**: fewer deer at the start in every connected place, as deer do not stop at a boundary
- **Volunteer crew**: pulls out one of the first weeds in the next place
- **Effects nobody pays for**: beavers upstream soften droughts and floods downstream, and hunting birds of one patch thin out pests next door. The other way round, a patch full of ivy could send seeds. Try the good ones first, as the bad ones may feel like a punishment

- **Later, a fourth branch, People**: invite volunteers, train them, then crews that work across patches, and cats kept indoors
- **Later, steps within a patch** (dams, boxes, deer) in the tree. Basic actions are never locked, so one patch on an empty map still plays well. Not in daily patches, which stay casual
- **To watch**: whether learning feels like a chore, and whether someone who plays one place ever sees the last steps

### More regions

The Pennypack Creek valley is the focus for now. Each further region needs its own list of recorded species, like the `pennypack` deck in `pack-tools/packs/0-base.json`.

**[New York Harbor and Long Island](knowledge/new-york-harbor.md).** Try two reefs first. Can the player tell which one depends on repeated oyster deliveries? Compare wild settlement and survival at Head of Bay and Soundview before expanding to island nurseries and living breakwaters.

**A map story later: salmon in the Northwest.** Places along one river from the sea to the headwaters; each barrier that goes lets Chinook reach the next place, and what they carry upstream feeds the places above (to be sourced before building).
- After the last of four dams on the Klamath came out, an estimated 7,742 Chinook swam upstream in 2024 and 13,310 in 2025 ([USGS](https://www.usgs.gov/publications/rewilding-upper-klamath-river-basin-rapid-recolonization-chinook-salmon-following))
- In 2025 some reached the Williamson and Sprague rivers, past the dams that remain ([OPB](https://www.opb.org/article/2025/10/17/salmon-clear-klamath-dams/))
- **Down to the sea: kelp and otters** (idea from a player). The line could end in a kelp forest, where young salmon stop on their way out:
  - Off Washington there were more young salmon, small fish and plankton in kelp than in open water next to it ([Shaffer and others 2020](https://academic.oup.com/mcf/article/12/1/4/7819935))
  - Off Vancouver Island sea otters came back, urchins went down and kelp recovered. Off San Nicolas Island the effect was weak ([USGS 2025](https://www.usgs.gov/publications/dynamic-and-context-dependent-keystone-species-effects-kelp-forests)). So it should not be a sure thing in the game either
  - In the game: urchins would be a species that runs wild when nothing hunts it, which the rules already know (`outbreaks`). It needs a new kind of land, under the sea
- Still to read: the Elwha River, where two dams came out and recovery is slower ([study, 2024](https://www.frontiersin.org/articles/10.3389/fevo.2024.1241028/full))

The Loire and Allier salmon ([knowledge](knowledge/france.md)) would be the same story in France.
