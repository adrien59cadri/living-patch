# Plan: one land that changes

December 2026. A plan for [task 52](tasks.md), not built. It replaces the [first land plan](archive/land-plan.md) and uses the names of [types of land](land-types.md). Numbers such as [K98] are in [sources](knowledge/sources.md). Every number of turns is a game rule, not a fact.

**The player's later decision** (December 2026): a place is won as what it is. A meadow that becomes a wood is a loss, unless the scenario is to grow a wood. This replaces the choice at chapter 2 in part 4 ([tasks](https://github.com/adrien59cadri/living-patch/pull/339)).

## In short

- Today, letting the Meadow grow up is a dead end: 32 species at turn 60, against 92 when it is kept open
- With one ladder that goes on to a wood, letting it go ends with 80 species, against 88. **Both ways become worth playing**
- Changing your mind halfway shows the most kinds of life in one game, and loses the most
- New at the bottom: **bare ground**, for a worn-out farm field that you bring back
- From the player: a place keeps its name while the map shows what it is now, woods come in kinds, moving to a neighbor has a limit, and soil counts wherever people have changed the land

## 1. The ladder

Two questions name the land: how much has grown up, and how wet it is. This plan joins the first. Water keeps its own box.

| Step | Now | Light on the ground |
|---|---|---|
| 0 Bare ground | New | Full sun |
| 1 Open meadow | Meadow 1, and the drained pond | Full sun |
| 2 Meadow with shrubs | Meadow 2 | Sun and part shade |
| 3 Thicket | Meadow 3 | Part shade |
| 4 Young woods | Meadow 4 | Dappled |
| 5 Shady woods | Backyard wood | Deep shade |

**A gap is not a step.** It is an opening in steps 4 and 5, as in the Backyard wood: dappled, then sunny, then closed again. Only when most trees go does a wood fall back to thicket.

**One rule for who fits.** The two ladders disagree today. A field sorts by habitat, a wood by the light a plant needs (both in `land.ts`). Of 67 plants under the trees in both lists, 19 cannot live in young woods by the first rule and are at home in dappled shade by the second, among them bee balm, black-eyed Susan and cardinal flower. Proposal: **plants go by their light, animals by where they live.** Trees and shrubs keep today's rule.

**One step is too good.** "Meadow with shrubs" suits every species of both lists: 105 plants, 151 animals and fungi. So the best plan is to stop there. Life of deep woods should find less room at that step: 14 plants that never grow in sun, and up to 41 animals and fungi known only from woods or water, such as wood thrush and flying squirrel.

**Not every wood is the same** (from the player). A thicket is not a wood, and woods differ among themselves. So a wood has two labels, not more steps:

| | Says | Values to begin with | Evidence and limits |
|---|---|---|---|
| **Step** | How far it has grown | Thicket, young woods, shady woods | New Jersey old fields developed young forest [K98]; eastern old forests had canopy gaps and regrowth [K105]. Neither dates all these game steps |
| **Kind: mixed woodland** | Trees of several kinds | Mixed woods | Pennsylvania's red-oak community has several hardwoods [K265]. Brittany's forest inventory separately maps mixed, broadleaf and conifer stands [K267]; it is not a species survey |
| **Kind: wet woods** | Trees on wet ground | Swamp, floodplain | Pennsylvania describes seasonally flooded oak–hardwood forests [K266]. Along the Leyre in France, streamside gallery woodland includes alder, ash and oak [K273]; the account does not measure flooding |
| **Kind: planted rows** | A planting pattern, not a single habitat | Planted rows | At Sore, France, rows include both pure pine and pine–birch mixtures [K122]. A Landes survey recorded birds, ground beetles and spiders across 27 stands [K268]. A direct comparison with natural mixed woods in eastern North America was not found in these sources |
| **Kind: rainforest** | A regional, humid forest | Rainforest | Western Scotland's Atlantic oakwoods [K271] and the Great Smoky Mountains, which the US park service calls a temperate rainforest [K272]. A French rainforest site was not verified here; do not infer one from the Scottish example |

The place and what grows there decide the kind. It says which species fit and what helps. **Planted rows are not necessarily bare or single-species.** At two experimental sites, including Sore, pine–birch mixtures had less seed damage from an introduced bug than pure pine [K125]; that measures one pest, not overall biodiversity. A study of 27 Landes stands found associations between birds, ground beetles and spiders and stand and landscape variables [K268]; this is an observational comparison, not a thinning experiment. Two mature Landes pine stands had substantial understory roots [K269], not a count of understory species.

**Thinning is a choice, not a guaranteed restoration.** In six young South Carolina longleaf plantations, randomly assigned treatments included thinning and untreated controls; birds and small mammals were more abundant and diverse in thinned treatments, while reptile and amphibian captures were too few to distinguish effects [K270]. That is not a Landes trial or a comparison with natural mixed woods. A local comparison of thinning alone against no thinning, including species gains and losses and later recovery, was not found for the Landes in the sources checked. Opening mixed oak woods at Gettysburg increased herb cover in the first growing season [K39], but was not a plantation study. Letting other trees in after thinning remains a scenario to test, not a promised outcome. Add a kind only when a place uses it.

**Water beside it.** A pond that drains becomes open meadow, step 1, and then grows up like any field. On wet ground the names change (wet meadow, wet thicket, swamp), the steps do not. A pond holds no steps: trees that stand in it die [K89].

## 2. What pushes it

| | Pushes | In the game | Source |
|---|---|---|---|
| Time, when nobody mows | Up | Yes | [K98] |
| Sowing, cover crops | Bare to meadow | No | [K152] |
| Planted trees | Up, faster | No. Trees are cards only | Not found for speed |
| Jays and squirrels that bury acorns | Up | No | Not searched. Read first |
| Mowing | Down | Yes | [K116] |
| Felling, girdling | Opens a gap | Backyard wood | [K39] |
| Voles | Hold steps 1 and 2 | Yes | [Meadow](game-design.md) |
| Deer | Hold it back | No | Fewer trees on open plots than behind fences [K106]. After a clearcut, plots without a fence were still shrubs after 45 years [K101] |
| Beavers | Open gaps | No | More light, and more invasive plants [K34] |
| Storms, old age | Open gaps | No | New gaps on about 1% of old forest a year [K105] |
| Disease | Opens gaps | Trees die, the light stays | Dead hemlocks let in light, and birch came [K100] |

Deer are the best next pusher: the herd is already in the game, and too many deer would then keep a thicket from ever becoming a wood.

## 3. The trial

Code on a branch, not merged. The species of the Meadow and the Backyard wood together (256), with steps for dappled woods and deep shade after young woods. Three players: **hold** mows whenever it can, **let go** never mows, **mix** mows until turn 25 and then stops. 24 deals each, 60 turns, usual difficulty. "Let them come" gave the same picture.

| Long, average | Species at 60 | Lived here at some time | Lost | New after turn 30 | Points |
|---|---|---|---|---|---|
| Today, hold | 93 | 93 | 4 | 47 | 642 |
| Today, let go | **32** | 51 | 27 | **2** | 154 |
| Today, mix | 36 | 72 | 43 | 20 | 180 |
| Joined, hold | 88 | 89 | 16 | 42 | 420 |
| Joined, let go, a step every 4 turns | **80** | 86 | 25 | **28** | 346 |
| Joined, let go, a step every 8 turns | 80 | 90 | 36 | 32 | 348 |
| Joined, mix, every 4 | 76 | 91 | 43 | 40 | 318 |

**What it says**
- **Late in the game**: joining is what brings new life to a land that grows up. A meadow that is held gains nothing from it, so [the late game](late-game.md) still needs its own answer there
- **The species list matters as much as the steps.** With both lists and today's four steps, letting go reached 58, not 80
- **A longer list costs the meadow.** Its points fell by a third and its losses rose from 4 to 16, as cards for the woods turn up in a meadow. Deal forest life only from the thicket on
- **Losses are high.** 25 to 48 species leave a land that changes, over both speeds. That may feel like failure, though it is what really happens

**What it does not say**: whether it is fun. The players are simple, and a goal that forbids a thicket had to be bent so that "let go" could pass its chapter. It did not measure the pond, deer or bare ground.

## 4. A choice, not a slide

At chapter 2, when mowing is learned, the game asks what this land should be. The answer sets the goals and can change later.

| | Goal | Life that only it has |
|---|---|---|
| **Keep it open** | Grasses and flowers, no thicket | Monarch, milkweed beetles, meadow vole, killdeer |
| **Let it grow** | A closed wood with plants under it | Spring flowers of the woods, wood thrush, flying squirrel |
| **Keep a mix** | Cut a third in turn, or open gaps | Fewer of each, more kinds in all |

Those who leave are named turns ahead. A species that a neighbor place has room for **moves there** and is not counted as lost.

**With a limit** (decided by the player). One rich place in the middle of a map must not fill all the others for free. A first proposal, to test on the map before it is built:
- **Room**: each place has room for so many kinds that arrive this way. When it is full, or the land or food does not suit, the species is **lost**, and the game says why
- **A way across**: only along the lines of the map, and only as that species travels
- **Few at a time**: at most two kinds in a chapter for each place, from all its neighbors together
- **They arrive few**, and must find food like any other. They give no points for the move

The trial compares a map with one strong place in the middle against the same map without moves. If the neighbors finish their chapters much sooner, the limit is too loose. Help for a new game today counts in the same trial.

## 5. Bare ground: the worn-out farm field

The player's idea. An invented Pennypack watershed field after its last crop: a proposed bare-soil start with weed seeds in it, separate from the Meadow. Local post-farming worm and insect counts were not found in the sources checked. Intended to be harder than the Meadow, as two things must recover: **what grows, and the soil**.

**What we have read**
- After ploughing stops, plants come back slowly. In Minnesota, 91 years later, fields "still had only three quarters of the plant diversity and half of the plant productivity" of land never ploughed. The authors call for active help [K150]
- In Midwest fields sown with perennial grass, carbon in the top 10 cm rose across a 40-year sequence; the projected 55 to 75 years to match unploughed prairie is not a measured recovery time [K151]
- **Buckwheat** as a cover crop will "shade out and outcompete" what grows there. Sown meadow plants spend the first year on roots, need mowing against weeds, and stand by the third year. Or simply stop mowing: goldenrod, asters and milkweed "will come in on their own" [K152]
- In ten New Jersey fields the share of plants from elsewhere fell only after 20 years or more, and vines and shrubs among them were moving into the shade [K153]

**How it could play**

| Phase | What to weigh |
|---|---|
| 1 Cover the soil | **Buckwheat** first (weeds down, soil up, but some turns without a meadow), **sow at once** (faster, and weeds fight back), or **let it come** (free, weeds first) |
| 2 Hold the meadow | Mow against weeds without cutting the young flowers. Soil life lets in more kinds |
| 3 Choose the land | Hay meadow, thicket for birds, or a wood, as in part 4 |
| 4 Leave it | It holds without weeding |

**Scenarios on the same field**: a dry first summer on bare soil; a slope where rain takes the soil into the creek below; deer that eat every young tree; one half in meadow and one in wood.

**Soil** is one bar with three states (worn out, mending, alive), in the box with water. Poor soil means less room for each kind, and more for weeds. No source gives a rate in turns.

**Where soil counts** (decided by the player): in every place that people have changed and that needs to be brought back, not only the farm field. Wild places do not show it. The starting states below are proposals, not measured soil-health categories. Carbon, nutrients and soil organisms are different measures; none alone establishes a game's bar.

| Start | Proposed soil | What was found |
|---|---|---|
| Former woodland | Alive: much humus | Not established for a cleared site. Across northeastern studies, conversion to agriculture or development was associated with lower soil carbon, while forest harvest alone had no statistically significant overall effect [K274]. Maryland regrown forests still showed effects of past agriculture and grazing [K275] |
| Land full of native plants | Alive or mending | Midwest native prairie had more organic carbon in the upper 50 cm than long-cultivated land [K276]. A general soil state for all native vegetation was not found |
| Land with only invasive plants | A little worse than the same land with natives | Not established as a general ranking. Stiltgrass-invaded plots had less particulate organic carbon in one comparison [K278]; across 94 studies, a synthesis found higher average soil ammonium and nitrate in invaded ecosystems [K279]. Neither makes every invader's soil simply worse or better |
| Backyard, turf | Worn out | In 12 New England clusters, yard soil carbon was lower than adjacent mown fields to 40 cm and second-growth forests to 60 cm, after accounting for site history; management varied [K277]. This does not establish that every lawn is worn out or compacted |
| Farm field | Worn out | Northeast forest-to-agriculture comparisons found lower soil carbon [K274]; Midwest former fields under perennial grass accumulated carbon [K151]. Soil health and recovery vary by site and management, not just the label |

**Turf** is a proposed scenario of its own: a short-mown lawn or playing field, perhaps compacted. What to weigh: mow less, dig up, or sow into it. A local soil or compaction measurement for the proposed site was not found.

**Missing**: buckwheat, oats, ragweed, foxtail and earthworms are not in the Pennsylvania guide. Small and others' first-year New Jersey study is now available [K156]; see the [farm-field sheet](sheets/pennsylvania.md#worn-out-farm-field) for the plants and the limits of applying them locally. Worms need care: many in the north are not native.

## 6. On the map, the screen and in saves

- **Map**: a place has **a name that stays and a state that changes** (decided by the player). The name, links and neighbors never change. The picture in the circle and the line below show the land today, such as "Meadow" with 🌳 "now a young wood". The box of the place says what it was, what it is and what the player chose. A name that describes land, such as Meadow, may puzzle once it is a wood: give such places a proper name, such as "Miller's meadow". What opens a place never asks for a type of land
- **Screen**: the strip of steps shows three at a time: before, now, next. Water, and soil where it counts, stay in their one box
- **Saves**: a new rules number, for new games only. Rules 24 keep both old ladders

## 7. Steps, each merged alone

1. **Join the code** (done). One `land.ts` for both ladders, with the steps from the [shared list](land-types.md#where-it-lives). No game changes: `parity.ts` against `main`, fixed games untouched
2. **The Meadow goes on to a wood** (the fifth step in [#331](https://github.com/adrien59cadri/living-patch/pull/331), then tasks 148 and 149), for new games: steps 4 and 5, one rule for who fits, forest life from the thicket on, goals for each choice
3. **Moving instead of losing** ([task 83](tasks.md#83-species-that-move-to-a-neighbor-with-a-limit)), between places of one map, with the limit of part 4
4. **Deer hold the wood back**
5. **The farm field**: species first, then a paper trial of the three ways to begin, then soil, then soil in the other places that people have changed
6. **The drained pond grows up**, with wet names

Stop after step 2 and let the player try it.

## 8. Questions for the player

All answered (December 2026):

1. **The Meadow can become a wood.** The map shows its name and its state (part 6)
2. **Speed**: a step every 4 turns up to the thicket, then every 8. A game of 60 turns sees it all, and the wood gets time
3. **Species may move to a neighbor, with a limit** (part 4)
4. **The worn-out farm field is a place of its own**, late in the first map and the hardest there
5. **Soil counts in every place that people have changed** (part 5)
