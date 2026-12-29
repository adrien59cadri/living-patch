# Types of land, and how one becomes another

One shared list, for the game, the map and the species data. The player asked for it in December 2026. **The names that places use are in [`vocabulary.ts`](../pack-tools/lib/vocabulary.ts), the one source of names**: `LAND_TYPES`, `WOOD_KINDS` and `LAND_CHANGES`. This page explains them, and holds what has been read about types that no place uses yet. The game still has three separate sets of steps. The [land plan](land-plan.md) says how to join them.

## Two questions name most land

**How much has grown up?** and **How wet is it?** The answer is the type.

| | Dry or normal | Wet ground | Shallow water | Deep water |
|---|---|---|---|---|
| **Bare or mown** | Bare ground, lawn | Mud | Mudflat | Pond |
| **Open**: grass and flowers | Meadow | Wet meadow | Marsh | Pond |
| **Shrubs** | Meadow with shrubs, then thicket | Wet thicket | Shrub swamp | Pond |
| **Trees** | Young woods, then shady woods | Wet woods | Swamp | Pond with dead trees |

**A closed wood has light of its own**: deep shade, dappled shade, sunny gaps. A gap is a small opening in a wood. Only when most trees are gone does it go back to shrubs or meadow.

**What this does not name**
- **Running water**: a creek or river runs through a type of land. It is not a step
- **Tide and salt**: oyster reef, mudflat, salt marsh and freshwater tidal marsh follow the height of the tide and the salt. They have their own row below
- **Land that people keep**: farmland, garden, hedges between fields. It stays as long as the work goes on
- **Facts of a place** that a game does not change: rock, slope, acid or sandy soil

## Where today's steps fit

| Type | In the game now | Words in the species data |
|---|---|---|
| Bare ground, lawn, mud | No | `garden`, `roadside` in part |
| Meadow | Meadow step 1, pond step "Meadow", `meadow` land | `meadow`, `grassland`, `field` |
| Meadow with shrubs | Meadow step 2 | `shrubland` in part |
| Thicket | Meadow step 3 | `shrubland`, `forest_edge` |
| Young woods | Meadow step 4 | `forest_edge`, `woodland` |
| Shady woods: deep, dappled, gaps | The three steps of the Backyard wood, `woods` land | `forest` and its kinds, `woodland` for gaps |
| Wet meadow | Pond step | `wet_meadow` |
| Marsh | Pond step | `marsh`, `wetland` |
| Pond | Pond step | `pond`, `lake` |
| Wet thicket, shrub swamp, wet woods, swamp | No | `swamp`, `streamside` in part |
| Tidal marsh, oyster reef | Tinicum, Oyster reef. They have no steps | `salt_marsh`, `estuary`, `marsh` |

Two overlaps to settle: `Meadow` is a step in two ladders, and `Young woods` comes just before `Deep shade` without a link between them. The words for bogs, vernal pools, dunes and beaches need no type until a place uses them.

## What changes one type into another

"Rule" means that the game does it now. "Source" is what we have read; the numbers of turns are always game rules.

### More grows up

| From → to | What does it | Rule | Source |
|---|---|---|---|
| Bare → meadow | Seeds in the soil, sowing | No | In ten abandoned New Jersey fields, annual and perennial herbs preceded shrubs and young forest [K98]. Time to a meadow, what hastens it and a failed establishment: not found in the New Jersey old-field study |
| Meadow → shrubs → thicket → young woods | Time, when nobody mows. Voles and deer can slow it | Yes, deer left out | [Game Commission](https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife). Ten fields became young woods over a 50-year study [K98], but it gives no separate duration for each step. In New York old fields, browsing reduced woody recruitment compared with fenced plots [K106]. The game's rule for voles rests on [Ostfeld and Canham 1993](https://doi.org/10.2307/1939937), read for the [meadow](game-design.md). The page shuts out scripts |
| Young woods → shady woods | Crowns close | **Missing link** | In New Jersey old fields, young forest followed herbs and shrubs over a 50-year study [K98]; that is not a measured time to canopy closure. After a Pennsylvania clearcut, fenced plots regenerated trees but unfenced plots remained shrub-covered after 45 growing seasons [K101]. Closure time, light and species gains and losses during closure: not found in these studies |
| Sunny gaps → dappled → deep shade | Crowns close over a gap | Yes | In eastern old-growth forests, old gap area closed at about 1% of total land area per year, mainly by sapling growth [K105]; this is an area-wide rate, not the lifetime of a gap. In Pennsylvania clearcuts, browsing and shrubs were associated with failure of tree regeneration after 45 growing seasons [K101], not a measurement of small-gap closure. Time to close an individual gap: not found in these studies |
| Wet meadow → wet thicket → wet woods | Less flooding after a pond drains; woody plants establish | No | At an [Alabama pond](https://twe.as.ua.edu/?p=15) rushes came first, then alder. An abstract in [Nature, 1999](https://ideas.repec.org/a/nat/nature/v400y1999i6745d10.1038_23151.html) says that a forest "can take up to 70 years". Both were read before, and the Alabama page refused scripts this time. A Colorado dam breach left a meadow with willow and aspen seedlings, not yet a thicket [K90]. At 11 Polish Eurasian-beaver ponds, alder dominated woody regeneration and dead wood provided establishment sites; the authors estimate at least 10–15 years to initiate a new stand [K99]. That is time since pond creation, **not** since drainage or time to mature wet woods. A northeastern measured pond-to-woods sequence, its duration and a failed succession: not found in the beaver-wetland studies searched |

### Less stands

| From → to | What does it | Rule | Source |
|---|---|---|---|
| Any step of a field → one step back, or open | Mowing a third, or all | Yes | Game Commission, above |
| Deep shade → dappled → gaps | Felling, girdling | Yes | [Gettysburg](https://research.fs.usda.gov/treesearch/12758) |
| The same | Storms and old trees that fall | No | [Runkle 1982](https://agris.fao.org/search/en/records/65df4287b766d82b1800ebac), abstract: new gaps on about 1% of the land a year, in old forests of the east |
| The same | Beavers that fell trees | No | [New York, 2024](https://doi.org/10.47761/sqli6534): more light, and more invasive plants |
| The same | Disease that kills a kind of tree | Trees die, the light stays | In eight Connecticut hemlock stands, adelgid damage opened the canopy and increased light; black birch established where hemlocks suffered moderate to severe mortality [K100]. Hemlock seedlings were scarce. The study does not give a time until shade returns |
| Shady or young woods → thicket or meadow | Clearing most trees, fire | **Missing link** | In central Pennsylvania, clearcutting followed by browsing left unfenced plots shrub-covered after 45 growing seasons; fenced plots regenerated trees instead [K101]. In Missouri, clearcut plots had more indigo buntings and prairie warblers after 3–5 years, but fewer ovenbirds and Acadian flycatchers; some differences persisted 13 years [K102]. A measured conversion to maintained meadow and its duration: not found in the Pennsylvania and Missouri clearcut studies searched |
| Meadow → lawn or bare | Mowing often, deer, building | No | A measured meadow-to-lawn or bare-ground conversion, its duration and species gains and losses: not found in the Pennsylvania mowing guide or meadow searches. The guide describes the reverse, lawn to meadow; it does not establish this transition |

### Wetter or drier

| From → to | What does it | Rule | Source |
|---|---|---|---|
| Meadow → wet meadow → marsh → pond | Beavers, a dam, rain | At the Beaver pond | [Maryland](https://news.maryland.gov/dnr/2021/01/01/leave-it-to-beavers-keystone-species-provides-nature-based-restoration): dams make wetland |
| Pond → marsh → wet meadow → meadow | A dam that breaks, an outlet, dry years | At the Beaver pond | [Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver); a Colorado dam breach left a meadow [K90]. In Alberta, wetlands without active beaver lodges were drier in the drought of 2002 ([Hood and Bayley 2008](https://doi.org/10.1016/j.biocon.2007.12.003)). Timing of each step: not found in these sources |
| Woods → swamp → pond with dead trees | A dam floods a wood | No | Pennsylvania's account says trees die within a few years and snags house cavity nesters [K89]. A Colorado flood drowned vegetation, then willow and aspen seedlings colonized after the dam broke [K90]. Separate timing, species changes and a counterexample for each step: not found in the Pennsylvania account and Colorado flood study |
| Pond → marsh | Mud and plants fill it over time | No | An Oregon pond trapped sediment [K96], but this does not establish when or whether it became marsh. Pond-to-marsh timing, species changes and a counterexample: not found in the Oregon sediment study and wetland succession searches |

### Tide and salt

| From → to | What does it | Rule | Source |
|---|---|---|---|
| Tidal marsh → open water | Sea-level rise, subsidence and insufficient sediment | No | At Maryland's Blackwater River, aerial images from 1938–2010 show vegetation converting to pools which expand [K103]; USGS attributes loss there to sea-level rise, land movement and sediment deficits [K104]. The observation window is not a time for an individual marsh to disappear. Species gains and losses, timing per patch and a contrasting marsh: not found in these sources |
| Low dry land → tidal marsh | The marsh moves inland | No | [Delaware](https://dnrec.delaware.gov/watershed-stewardship/wetlands/marsh-migration/) |
| Bare bottom → oyster reef | Shell, then young oysters | Counts of oysters, no steps | [New York Harbor](knowledge/new-york-harbor.md) |
| Marsh → reed-dominated marsh | Freshening after tidal exchange is restricted can favor *Phragmites* | No | Massachusetts [K91]. The native and introduced reeds are different [K97]. Time to spread, a counterexample and changes in other species: not found in the Cape Cod study abstract |

### Other places to investigate

These are not new game steps. Their evidence is not interchangeable with Pennsylvania's first map.

| Change | Evidence and limits |
|---|---|
| Drained bog → rewetted bog | In a UK blanket bog, ditch blocking did not measurably change most vegetation measures after 1, 4 or 5 years [K94]. This is a setback, not a time to recover. Species gains and losses and a successful recovery: not found in the UK study abstract |
| Beach → dunes; dunes → thicket or beach | On two Virginia barrier islands in 2020–22, sand accumulation differed by site and dune grass; some dunes on Metompkin became beach [K92]. At Island Beach, New Jersey, heath decreased and woody thicket increased between 1957 and 2020 [K93]. Neither comparison gives a universal transition time |
| Pine woods → burned pine woods | In New Jersey, prescribed burns removed litter and understory; canopy and understory foliage averaged 85% of preburn levels the following growing season [K95]. This is not a recovery time for individual species. Gains, losses and a fire that did not go as planned: not found in the New Jersey prescribed-burn study abstract |

## Rules for the list
1. **One name for one type**, on the map, in a game and in the text
2. **One step at a time**, announced turns ahead, with who gains and who would leave
3. **Two questions on screen at most**: how grown, and how wet
4. **A real cause for each change**, with a source. Without one it is not built
5. **No best type.** Each has life that the others lack
6. **Species keep their own words** (`habitat`, light, wetland rating). The type is worked out from them, never stored with a species
7. **A place starts as one type** and lists the changes that can happen there. So a tidal marsh never turns into a dry wood

## Where it lives
In [`vocabulary.ts`](../pack-tools/lib/vocabulary.ts), beside `HABITATS` and `LANDS`: each type with its answers, and each change with its steps, cause and source. In a pack, each land of a place may say:

| Field | Says | Example, the Meadow |
|---|---|---|
| `begins_as` | The type at the usual start | `meadow` |
| `wood` | What kind of wood it is or becomes | `mixed` |
| `changes` | What can change it | `grows_up`, `mown_in_part`, `mown` |

`npm run pack:validate` refuses an unknown word, and a change that can never begin there. `npm run map:inspect -- northeast_pa` lists what each place can be. Creek land has no type, as running water is not a step.

**Adding a type or a change**: only when a place uses it and a source supports it. A [test](../app/src/lib/__tests__/landTypes.test.ts) plays games and compares what happens with the list.

[`land.ts`](../app/src/lib/land.ts) names each step of a field and a wood after its type. Water keeps its own steps in `water.ts`. No rule reads the changes yet.
