# Living Patch Roadmap

## Planned Features (Next Priority)

### After the home page
The app now opens on a home page with both sides, Explore and Play. Still to do: a species' page could say where in the game it lives.

### 1. Plant Trait Expansion: Allergen & Reproduction Info
Extend plant species data with human health and reproduction information:
- Add allergen classification (highly allergenic, mildly allergenic, non-allergenic)
- Document mode of reproduction (seed, vegetative, fragmentation, etc.)
- Display on species cards to help users identify allergenic plants and understand plant strategies
- Support filtering by allergen status and reproduction type
- Cross-reference with related plants using same reproduction strategy

**Impact**: Provides practical information for users with allergies; enhances understanding of plant ecology and life strategies.

### 2. Organism Type Preferences & Settings Page
Allow users to customize which organism types to track and display:
- **Settings Page**: Add organism type toggles (Mammals, Birds, Reptiles, Amphibians, Insects, Plants, Fungi)
- **Quick Presets**: Provide preset configurations ("Birds Only", "Botanist", "Zoologist", "All Except Fungi", etc.)
- **Dynamic Filtering**: Filter species lists, forms, learn page, and life list based on enabled types
- **Smart Defaults**: Remember preferences across sessions; default to all types enabled
- **Data Preservation**: Keep sightings for disabled types; reappear when re-enabled
- **UX Guidance**: Show count of hidden sightings and helpful messages when type disabled

**Status**: Full implementation plan in `plan-organism-type-preferences.md`; ready for development (5.5d estimated effort)

**Use Cases**: Bird watchers (birds only), botanists (plants + fungi + insects), zoologists (all animals), pollinators (plants + insects + birds)

### 3. Data still to fill in
- **Relationships without a source**: `npm run pack:validate` prints how many are left
- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: see `keystone-plants-ecoregion5.md` for the genera still missing
- **Fungi**: see `plan-fungi-support.md`

### Build a Patch: a more fun daily patch (later)

**Done, December 2026**: daily patches are calmer (slower deer, slower woods in the Meadow, an easier first star). See "Principles" in `game-design.md`. What follows builds on that, and has to keep it casual.

Asked for by a player: more varied starting situations, and a specific goal to reach.

- **Start from more situations**, not only a few healthy plants: after a flood, overrun by an invader, heavily browsed by deer, a mown field, a pond that dried out, or a patch that is half built and missing something
- **A goal for the day** that fits the situation, such as bring the frogs back, clear an invader and keep it out, get an owl to stay, or keep every species through a dry year
- Today's patch already has a setback, invaders and a wish. The goal would replace the wish as the point of the day, with the score as how well it was done
- To check for each: it can be reached from that start, more than one way of playing reaches it, and it is not reached by ending turns. `gameVariety.test.ts` is the place
- Changes how daily patches are dealt. A day already under way needs to stay as it was

### A slower game, with more depth (idea from a player, December 2026; to think through)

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

### Rivers as the map's natural corridors (idea from a player, December 2026)
**Built**: the map draws the water between places, dashed where a dam or a pipe blocks it, and counts the rivers reconnected.

**Next, on the places we have**:
- Built: a choice of how to get past a barrier, a fish ladder or taking it out. On three East Coast rivers with fishways, less than 3% of American shad got past all the dams ([Yale e360 on a 2013 study](https://e360.yale.edu/features/blocked_migration_fish_ladders_on_us_dams_are_not_effective))
- **Barriers also keep invaders out.** The other fish ladder at Daniels Dam in Maryland was closed when northern snakeheads were found below it ([DNR](https://news.maryland.gov/dnr/?p=42711)). Opening a stream could one day let a pest in too, which would make the ladder a real choice
- **Gravel beds for fish to spawn in** (idea from a player). An action for places with a stream, for fish that bury their eggs or build nests of pebbles:
  - *What is known*: after about 14,000 cubic yards of washed gravel went into one site of the American River in California, nests went from 0 to between 700 and 1,100 in a year ([Fish and Wildlife Service](https://www.fws.gov/project/restoration-native-salmonid-conservation)). Mud undoes it: brook trout eggs survived less with more fine sediment, though not at every stage ([Forest Service](https://research.fs.usda.gov/treesearch/1514))
  - *What Mossy Earth does*, on two brooks of the River Chew in England: mostly stop the mud, with drains across farm tracks, a wetland to catch it and planned fences for cattle. The page has no results yet ([project](https://www.mossy.earth/projects/spawning-tributary-restoration))
  - *In the game*: gravel only lasts on a stream whose banks hold. Without that the next flood or muddy year covers it. So banks and hedges come first, which is what the Élorn already teaches
  - *Where*: Élorn first (salmon, trout and brook lamprey already need `clean_gravel`), then the Pennypack for creek chubs, which pile pebbles over their eggs
  - *Read first*: a study of gravel added to rivers in Norway and followed for up to 18 years ([Pulg and others 2021](https://doi.org/10.1007/s10750-021-04646-2)) and a [review of many](https://doi.org/10.1186/s13750-019-0162-6). Both sites were down when we tried, and we have only seen search summaries
- A real Pennypack Creek step: Philadelphia Water plans to take out the Roosevelt dam and build a rock ramp for fish; in design when read ([project page](https://water.phila.gov/projects/p40760/))

**A map story later: salmon in the Northwest.** Places along one river from the sea to the headwaters; each barrier that goes lets Chinook reach the next place, and what they carry upstream feeds the places above (to be sourced before building).
- After the last of four dams on the Klamath came out, an estimated 7,742 Chinook swam upstream in 2024 and 13,310 in 2025 ([USGS](https://www.usgs.gov/publications/rewilding-upper-klamath-river-basin-rapid-recolonization-chinook-salmon-following))
- In 2025 some reached the Williamson and Sprague rivers, past the dams that remain ([OPB](https://www.opb.org/article/2025/10/17/salmon-clear-klamath-dams/))
- **Down to the sea: kelp and otters** (idea from a player). The line could end in a kelp forest, where young salmon stop on their way out:
  - Off Washington there were more young salmon, small fish and plankton in kelp than in open water next to it ([Shaffer and others 2020](https://academic.oup.com/mcf/article/12/1/4/7819935))
  - Off Vancouver Island sea otters came back, urchins went down and kelp recovered. Off San Nicolas Island the effect was weak ([USGS 2025](https://www.usgs.gov/publications/dynamic-and-context-dependent-keystone-species-effects-kelp-forests)). So it should not be a sure thing in the game either
  - In the game: urchins would be a species that runs wild when nothing hunts it, which the rules already know (`outbreaks`). It needs a new kind of land, under the sea
- Still to read: the Elwha River, where two dams came out and recovery is slower ([study, 2024](https://www.frontiersin.org/articles/10.3389/fevo.2024.1241028/full))

The Loire and Allier salmon ([knowledge](knowledge/france.md)) would be the same story in France.

### 4. Build a Patch: shape the land (later)
**The plan is in [land-plan.md](land-plan.md)**: light and water decide what a place is, and both can change.

See `game-plan.md` for how this fits the short, mid and long term.

Let players change the soil and land itself, so that species which could not live there before can move in.
- **Already there**: each puzzle is set in woods, meadow or by the creek, and species from elsewhere cost more (see `game-design.md`)
- **Land that changes**: let one patch hold more than one kind of land, so shaping it makes new species cheaper
- **Actions that cost a turn**: for example dig a pond, leave dead wood, let leaves lie, or stop mowing
- **New species open up**: a pond lets in frogs, dragonflies and duckweed; dead wood lets in woodpeckers and carpenter ants
- **Species change the land too**: beavers make ponds, and trees bring shade
- **Data**: `pack-tools/lib/vocabulary.ts` groups `habitat` into three kinds of land. Soil needs are not recorded yet and would need sources

**Letting in light** (built as the Backyard wood, December 2026; see `game-design.md`). What was noted then:
- Take out a tree because it is invasive, or because its shade keeps the undergrowth down. Shade would be a state of the land, in steps, like water at the Beaver pond and trees in the Meadow
- **Needs data on light first**: each place should say its light (full sun, part shade, shade), moisture and ground (such as a rocky slope), and each plant the light it takes. Today moisture is covered in part by `wetland_rating` (101 of 113 Northeast PA plants), and light only by the `shade_tolerant` word (7 of them). One source for all plants, such as the USDA or a native plant database, would keep it consistent
- With that, the Plant page could also match plants to a real garden's light and moisture
- Leaving it as dead wood, standing or lying, fits "nature's way first" better than hauling it off
- Light helps weeds as well, so a gap has to be planted or watched
- First use: a shaded backyard wood with a creek, see `places.md`

**Impact**: Teaches that habitat comes first, and gives players something to plan beyond which card to add. Check by simulation that planning still beats random play.

### 5. Patches that are neighbors (later)
In the Beaver pond, life comes over from the creek and from other ponds. Those neighbors are written in the deck (`neighbors`). Later, the player's own patches could be neighbors too.

**Start with patches played one after another** (a map of patches comes later, if at all)
- What thrived in a finished patch is a reservoir for the next one, say further down the same creek
- Only what can travel comes by itself (`arrives`): fish with the stream, insects through the air, duckweed on water birds
- **Transplanting**: what travels poorly could be moved from an earlier patch at a lower cost, if it has many there. Real projects do this with care, so check sources first on which plants, how many and where from
- Why: a patch keeps mattering after its last chapter, and it shows that one healthy place helps restore the next

**To decide**
- What counts as thriving, for example a number of individuals, so that a lucky arrival does not spread
- How much it helps: each place keeps modest neighbors of its own, and the player's patch adds a few species, one at a time
- A new game copies the list when it starts and saves it, so that changing the earlier patch cannot break its replay
- A map with patches helping each other both ways is richer, but much more work to build and to balance

**First trial**: two places along the same creek, the first feeding the second. Play the Beaver pond's neighbors first, to see whether free arrivals feel good.

**Related ideas**
- **A way in**: a blocked stream keeps fish out, and opening it lets them come
- **Seeds in the soil**: a short list per place, shown beforehand and at most two at a time, that comes up after a dam break or draining. Needs sources on which seeds last

**A map of places, drawn like a metro map** (first version built, `/play/map`: four places on a water line and a meadow line)
- **Zones** are big areas (the Delaware valley, the Pine Barrens, the coast), **lines** are stories with a color, **stations** are places to play, and **links** say what can travel between two places. A place on two lines gets species from both
- Schematic, so it needs no real geography, but only link places that something can plausibly get between. Check each connection before drawing it
- No locked stations: a finished neighbor only gives extra help
- Next: zones and a world level, once there are more places
- Each station needs its own researched species list and a problem that plays differently, so grow it one place at a time

**Starting situations** (built, December 2026): six other ways to begin a long game. See `game-design.md`. Next: for the backyard wood and Tinicum, and as goals for the daily patch

**A campaign** (idea from a player, December 2026; year 1 is built as a trial)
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

**A learning run** (idea)
- A short guided path along the map that teaches one thing at each stop, say food chains in the valley, water at the Beaver pond, then keeping the Meadow open
- Short goals and few cards, with a plain line on what happens in nature and a link to the source
- It builds on the guided first game, can be skipped, and locks no place

**World actions** (idea from a player; the first two are built, December 2026)
- What a patch does for the whole map, so that spare effort late in a long game has a use. Bought in one patch, felt in new games elsewhere. The rule: help is fixed when a new game starts, and an empty map stays fair
- Built: **share the nursery** and **open a blocked stream**. See `game-design.md`
- **Shared deer hunt**: fewer deer at the start in every connected place, as deer do not stop at a boundary
- **Volunteer crew**: pulls out one of the first weeds in the next place
- **Effects nobody pays for**: beavers upstream soften droughts and floods downstream, and hunting birds of one patch thin out pests next door. The other way round, a patch full of ivy could send seeds. Try the good ones first, as the bad ones may feel like a punishment

**A tech tree for the whole map** (idea from a player, December 2026). **First version built**: three branches on the map page, each with something to learn first in a patch. See [game design](game-design.md)
- **Later, a fourth branch, People**: invite volunteers, train them, then crews that work across patches, and cats kept indoors
- **Later, steps within a patch** (dams, boxes, deer) in the tree. Basic actions are never locked, so one patch on an empty map still plays well. Not in daily patches, which stay casual
- **To watch**: whether learning feels like a chore, and whether someone who plays one place ever sees the last steps

**Cats, a problem people can solve** (planned)
- The domestic cat is recorded in both real places (18 times at Pennypack, 7 at Tinicum), and only a feral cat of Florida is in the data. It needs its own entry for eastern Pennsylvania, with links to the birds and small mammals it kills
- [Loss, Will and Marra 2013](https://doi.org/10.1038/ncomms2380) estimate that cats kill billions of birds and mammals a year in the United States, and that cats without an owner do most of it. So keeping pets in is only part of the answer. The size of the number is disputed: say "many"
- **In the game** a cat comes from the houses next door, never as a card. It thins out small birds, chipmunks and mice a little each turn, and nothing here holds it back. The rat could work the same way, but owls, hawks and snakes do hold it back
- **The answer is with people**: talk to the neighbors, so that cats stay indoors. It costs effort once and lasts. In the tree it belongs to the People branch and helps every patch
- **Tone**: cats are loved. It is about keeping them in, for the birds and for the cat. No harm to a cat is ever an action or a picture
- Long games only, from chapter 2, with a new `LONG_RULES` number. To research first: what kinds of keeping cats in work, and by how much

### 6. More regions for the game
The Pennypack Creek valley is the focus for now. Each further region needs its own list of recorded species, like the `pennypack` deck in `pack-tools/packs/0-base.json`.
