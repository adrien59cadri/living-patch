# LivingPatch roadmap

[Next](#next) · [On trial](#on-trial) · [Simulation](#simulation) · [Ideas](#ideas) · [Research](#research) · [Built](#built)

December 2026. What comes next, and what is still open. Work that is ready to pick up is in [tasks](tasks.md). How things work today is in [game design](game-design.md), the [simulation guide](simulation.md) and the [Life List](life-list.md). Nothing here has a date.

## Next

Work that takes many tokens goes to Codex by default: research, large refactors with a clear check, many records or files. Claude keeps what is small and needs a decision about the game, writes the tasks and reviews them. Rule changes go one at a time, as each touches the same few files. A row can be done side by side.

| | Claude | Codex |
|---|---|---|
| **Now** | **Places that open as you go** ([plan](#map-progression)), with a bot test first | [Fixed games to compare with](tasks.md#2-fixed-games-to-compare-with), and beside it [New York Harbor species](tasks.md#10-new-york-harbor-species) |
| **Then** | Choose and design **the next place**: oyster reef, or a small mussel trial | [A place without deer](tasks.md#14-a-place-without-deer), and beside it [playable replays](tasks.md#4-playable-replays) |
| **After** | Review and play it | **Build the next place**: its species, sourced links and deck, from the design |

After each row, play it before going on. The other [tasks](tasks.md) can be taken at any time.

## On trial

Turned on in Settings. Each needs someone to play it and say what they think.

| Trial | What to find out |
|---|---|
| [Slower pace](slower-pace.md): two species a turn, and plants take time to grow | Is each species remembered? Is waiting for a tree fun? |
| [Bring the creek back](campaign.md): year one of a story, six missions | Is it fun enough for a second year? |
| France: the Élorn valley near Brest ([places](places-france.md)) | Does it play differently enough from Pennsylvania? |

## Simulation

From the [audit](simulation-audit.md), in the suggested order.

| Proposal | Size | What to try |
|---|---|---|
| **P3.1 · Playable replays** | Medium | [Task 4](tasks.md#4-playable-replays). Open a code, step through it, and go on in a sandbox |
| **P4 · Explanations** | Small | Say in the debug log which need was lost. Test whether the order of feeding should matter |
| **P4.1 · Places without deer** | Large | [Below](#generalize-ecological-mechanisms), and [task 14](tasks.md#14-a-place-without-deer) |
| **P9 · Regression monitoring** | Medium | [Task 9](tasks.md#9-scheduled-simulation-runs). Compare balance and speed with earlier versions on a schedule |
| **P6 · Balance** | Medium | Hiring volunteers early, late or never. Culling against hunting. A use for spare effort late in a game ([great works](late-game.md)) |
| **P5 · Ecological depth** | Large | Shared food, cycles of predator and prey, slow recovery, [seasons](seasons-plan.md). One at a time, each with a scenario that shows the difference |
| **P8 · Connected landscapes** | Large | Effects downstream, refuges and return through corridors. A change in one patch can be traced to an action in another |

**To agree on before P5 and P6**: which outcomes should stay the same between versions, and which may change when a new rule lands.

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

## Ideas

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

**Help between patches, later**

- **Shared deer hunt**: fewer deer at the start in every connected place, as deer do not stop at a boundary
- **Volunteer crew**: pulls out one of the first weeds in the next place
- **Effects nobody pays for**: beavers upstream soften droughts and floods downstream, and hunting birds of one patch thin out pests next door. The other way round, a patch full of ivy could send seeds. Try the good ones first, as the bad ones may feel like a punishment

- **Later, a fourth branch, People**: invite volunteers, train them, then crews that work across patches, and cats kept indoors
- **Later, steps within a patch** (dams, boxes, deer) in the tree. Basic actions are never locked, so one patch on an empty map still plays well. Not in daily patches, which stay casual
- **To watch**: whether learning feels like a chore, and whether someone who plays one place ever sees the last steps

### Daily goals and starting situations

Asked for by a player: more varied starting situations, and a specific goal to reach.

- **Start from more situations**, not only a few healthy plants: after a flood, overrun by an invader, heavily browsed by deer, a mown field, a pond that dried out, or a patch that is half built and missing something
- **A goal for the day** that fits the situation, such as bring the frogs back, clear an invader and keep it out, get an owl to stay, or keep every species through a dry year
- Today's patch already has a setback, invaders and a wish. The goal would replace the wish as the point of the day, with the score as how well it was done
- To check for each: it can be reached from that start, more than one way of playing reaches it, and it is not reached by ending turns. `gameVariety.test.ts` is the place
- Changes how daily patches are dealt. A day already under way needs to stay as it was

Consider additional starts for Backyard wood and Tinicum. Preserve deals already in progress.

### Cats and community action

- The domestic cat is recorded in both real places (18 times at Pennypack, 7 at Tinicum), and only a feral cat of Florida is in the data. It needs its own entry for eastern Pennsylvania, with links to the birds and small mammals it kills
- [Loss, Will and Marra 2013](https://doi.org/10.1038/ncomms2380) estimate that cats kill billions of birds and mammals a year in the United States, and that cats without an owner do most of it. So keeping pets in is only part of the answer. The size of the number is disputed: say "many"
- **In the game** a cat comes from the houses next door, never as a card. It thins out small birds, chipmunks and mice a little each turn, and nothing here holds it back. The rat could work the same way, but owls, hawks and snakes do hold it back
- **The answer is with people**: talk to the neighbors, so that cats stay indoors. It costs effort once and lasts. In the tree it belongs to the People branch and helps every patch
- **Tone**: cats are loved. It is about keeping them in, for the birds and for the cat. No harm to a cat is ever an action or a picture
- Long games only, from chapter 2, with a new `LONG_RULES` number. To research first: what kinds of keeping cats in work, and by how much

### Smaller ideas

- **[Rivers](river-ideas.md)**: gravel beds for fish to spawn in, barriers that also keep invaders out, and a real dam removal on the Pennypack
- **Which organisms to show**: birds only, plants only and so on, with presets. See the [plan](plan-organism-type-preferences.md), to be checked against today's guides first
- **More about plants**: whether they cause allergies, and how they spread (seed, runners, pieces), on their pages and as filters
- **[Great works](late-game.md)** for a grown patch: one lasting purpose for the effort that piles up

## Research

### Catalog coverage

Keep new interactions sourced and check existing records before adding species. The [coverage review](knowledge/coverage.md) and [data guide](../pack-tools/README.md) describe the remaining work and validation.

- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: see `keystone-plants-ecoregion5.md` for the genera still missing
- **Fungi**: see `plan-fungi-support.md`

### Habitat data and management

Compare sourced light, soil and moisture requirements before extending the planting guide to gardens. Evaluate how standing dead wood, leaf litter and competing land uses could change establishment. The [land plan](land-plan.md) records the earlier proposals. Check for an effect on planning relative to random play.

Before allowing direct transplants between patches, research viable source populations and collection limits. Investigate seed banks after drainage or dam failure, including which seeds remain viable. Test whether receiving patches benefit too much from existing neighbors before expanding bidirectional help.

### UK map candidates

[Task 12](tasks.md#12-uk-research). For P7, build on the [Mossy Earth notes](knowledge/mossy-earth.md) and [European rewilding research](knowledge/rewilding-europe.md). These are questions to investigate. Pennypack remains the current focus.

- **Scottish firths.** Where could native oyster reefs and seagrass beds provide complementary nursery habitat?
- **Atlantic temperate rainforest.** How does woodland regeneration affect the humid conditions lichens need?
- **English river catchments.** Where has beaver restoration changed downstream flood peaks? What separate evidence links changes in bank habitat to water vole recovery?
- **Scottish Highlands.** When does reducing deer pressure allow woodland to reconnect naturally?
- **Peatlands.** How quickly do water levels, carbon storage and biodiversity respond to rewetting?

### More regions

The Pennypack Creek valley is the focus for now. Each further region needs its own list of recorded species, like the `pennypack` deck in `pack-tools/packs/0-base.json`.

**A mussel river, the lower Schuylkill.** The [research](knowledge/mussel-river.md#decision) says not yet for a full deck. A small trial could come first: eastern elliptio, whose young depend on the American eel.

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

### Shared development tools

- A command that shows the first illegal move or unexpected loss of a copied code
- Broken links between documents are found by a script ([task 17](tasks.md#17-links-between-documents)). Judging what a source says stays with a reader
- When the same review keeps coming back, extend a [shared skill](../.claude/skills/) before adding a new one

## Built

| Area | What is there |
|---|---|
| **Explore** | A daily food chain, guides by region, relationship and loss views, what to plant, and your sightings. Links between species need a source |
| **Play** | A menu that tells single patches, the world and the story apart. Today's patch, practice, Long game with four chapters, Let them come. Three levels of difficulty on the same cards, and achievements that outlast the map |
| **Places** | Ponds and dams, water at the Beaver pond, succession in the Meadow, light in the Backyard wood, marsh at Tinicum, hedges in the Élorn valley |
| **World** | An overview of all regions, neighbors that arrive, seed, a shared nursery, streams, fish ladders, corridors, a tech tree, and [restarts](game-modes.md#restarting) by patch, map or world |
| **Behind it** | Simulation audit, pack inspectors, shared skills, and unit and browser tests split over several jobs |
