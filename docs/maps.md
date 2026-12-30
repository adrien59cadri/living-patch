# The maps we want to draw

> **Archive direction (the player, December 2026).** The world map of today becomes an archive and goes away in the end. The game is the [story campaign](story-campaign.md) and Skirmish. This page stays as the stock of places and evidence for campaign maps and Skirmish, not as a plan to build.

One page for all map ideas, so that each region gets a whole map with real choices, and not a list of places. A **draft** from December 2026: nothing here is approved unless it says built. Facts and sources are on the linked pages. What a place asks of the player is a design idea.

[What makes a good map](#what-makes-a-good-map) · [Delaware](#1-from-the-mountains-to-the-marsh) · [Coast](#2-the-coast) · [France](#3-france) · [Northwest](#4-a-salmon-river-in-the-northwest) · [United Kingdom](#5-the-united-kingdom) · [Place sheet](#place-sheet) · [Decisions](#decisions-for-the-player)

## What makes a good map

1. **One place, one land, one start.** Another condition is another place, if it plays differently enough ([plan](world-plan.md#1-places))
2. **Each place asks one thing that no other place asks, and is fixed its own way** (decided by the player). The same volunteers must not solve every place ([ideas](world-plan.md#9-different-ways-to-fix-a-place))
3. **More places than you need.** About ten on a map, with its goal reached after about six. So the player chooses
4. **Helping one neighbor means not helping another yet** ([task 55](tasks.md#55-a-map-with-real-choices))
5. **The land can become something else**, and more than one end is good. Each place lists its possible changes from the [types of land](land-types.md)
6. **Links are real**: water runs one way, birds fly, others walk. A place offers only the work that exists there
7. **The first place is short.** Later ones start with more life, thanks to their neighbors
8. **A place without a source for its main rule stays an idea**

## One map after another

An earlier decision, replaced by the note at the top: **the world map is the campaign.** Maps open one after another. The first is the easiest, and each later one adds new actions and new kinds of places. [The plan](campaign-map.md) works it out. A draft of the order:

| | Map | New for the player | Playable now |
|---|---|---|---|
| 1 | Pennsylvania | The basics: planting, weeds, deer, water, light | Six places |
| 2 | French Atlantic | Hedges, tides, holding water at the right time, grazing | One, in development |
| 3 | The coast | Building the ground itself, salt, fire | One, in development |
| 4 | The rest of France | Floods that help, old forests, a short summer | None |
| 5 | A salmon river | Reaches that open one by one, and the sea | None |

- **More special features as you go** (decided by the player). A special feature is something most places lack, such as a dam, a reef or a spawning bed. A game begins by showing those of its place, and a map shows all of its own. Early places have one or two, later ones more (table below)
- **Special features today** ([features.ts](../app/src/lib/features.ts) works them out from the rules of each place)

  | Map | Place | In the game | Planned |
  |---|---|---|---|
  | Pennsylvania | Meadow | 🌾 Growing field | It can become a wood |
  | | Beaver pond | 🦫 Beaver dam | |
  | | Backyard wood | 🌤️ Light in the wood | |
  | | Lower Pennypack | 🐟 Blocked stream, 🌊 Floods | Gravel beds |
  | | Upper Pennypack | 🦌 Too many deer | |
  | | Tinicum Marsh | 🌙 Tides, 🌊 Floods | |
  | | Worn-out farm field | | Bare soil to cover |
  | French Atlantic | Élorn valley | 🌿 Hedges, 🟤 Clean gravel | Gravel beds |
  | The coast | Oyster reef | 🦪 Oyster reef, 🌙 Tides | |

  So Pennsylvania has seven, one or two a place. **Not growing yet**: the later places also have two. Each later place needs a third, or it brings nothing more than the first map
- **Always open**: single patches, daily patches and Practice, in every region. A place that someone began stays open
- **A map is locked only when it is worth the wait**: three or four finished places. Until then, nothing locks

### Four stages

An idea of the player (December 2026): the campaign asks for a new kind of care at each stage.

| Stage | What the player learns | What we have | Where it fits |
|---|---|---|---|
| 1. **More life** | Plants first, then the animals that need them | Chapters 1 and 2 everywhere | The first places of Pennsylvania |
| 2. **Stand up to bad events** | Flood, drought, pests and disease, and life that softens them | Setbacks, living banks, beaver ponds | The later places of Pennsylvania |
| 3. **Mend what people broke** | Dams, drained marshes, worn-out fields, a lost reef | Blocked streams, corridors, the reef, the farm field to come | France, and the coast |
| 4. **Fight pollution** | Stop it, catch it, clean the water | Muddy runoff only. [Research](knowledge/pollution.md) | A late map, with a harbor |

A stage adds to the ones before and takes nothing away. **To settle**: today the first map already has a blocked stream and too many deer, which belong to stage 3. They can stay as a first taste, or wait. [The plan](campaign-map.md) works that out.

### One map, one watershed

The player's decision (December 2026): **each map is one river that a person can walk along**, with the land around it. Water, fish and mud then join the places by themselves, and what you do upstream shows downstream. Pennypack Creek is the model for the size: it belongs to the Delaware, yet it is a map of its own. A bay with the small rivers that end in it is a map too, like New York Harbor. So **France becomes several maps**.

**When a map lacks a place**
1. Look in the same watershed first: a reach, a side stream, the mouth, or the land beside it
2. Nothing found? **Invent one that could be there**, on a kind of land that the watershed has, with species that live there and causes that have a source. Its sheet and its page in the app say "Invented place". Never give it the name, the results or the numbers of a real site
3. Five or six places are enough. Fewer than three is not a map yet

**Draft of the maps**, from the places that we have:

| Map | Places we have, from the springs down | To look for | State |
|---|---|---|---|
| **Pennypack Creek** | Meadow, Beaver pond, Upper Pennypack, Lower Pennypack. Worn-out farm field and Backyard wood (invented) | The mouth: an old dump and a stabilized bank [[K168](knowledge/sources.md)]; check the pond location | [Draft below](#pennypack-creek-from-the-preserve-to-the-mouth); not all locations are established |
| **The Delaware at Philadelphia** | Mussel river (Schuylkill), Tinicum Marsh (Darby Creek); possible riverfront sites | Check the riverfront and the boundaries with Rancocas and Delaware Bay | [Draft below](#the-delaware-at-philadelphia); one to play |
| **New York Harbor** | Oyster reef, Hudson marshes, Gowanus street and canal | Check distinct choices and site-level pollution effects | [Draft below](#new-york-harbor); Shinnecock is a separate bay |
| **Wading and Mullica** | Cedar swamp, Pine Barrens on the coast side | The bay at the mouth | Two researched |
| **Élorn and the bay of Brest** | Élorn valley, Drennec, Kérigeant and the estuary | A locally measured hedge result and distinct estuary choice | [Draft below](#élorn-and-the-bay-of-brest); Mignonne is a separate river |
| **Leyre and Arcachon Bay** | Sore and the river delta; Graveyron on the bay | Confirm the plantation's drainage and distinct tidal choices | [Draft below](#leyre-and-arcachon-bay); connected by the bay, not one straight sequence |
| **Bay of Mont-Saint-Michel** | None yet | The Sélune above its two former dams, the Sée and the Couesnon, the salt meadows, the sandbanks with the seals. [First facts](#three-french-coasts-to-look-at) | Idea of the player, **and the best evidence so far** |
| **Marais poitevin** | None yet | The Sèvre niortaise, wet meadows, the mudflats of the bay | Idea of the player |
| **Rance** | None yet | The river, the basin behind the tidal power station, the mouth | Idea of the player |
| **Adour** | Marsh of Saint-Vincent-de-Paul | Upstream, and the mouth | One researched |
| **Small Basque rivers** | Rhune–Choldocogagna | A river valley, the mouth | One researched |
| **Loire at Beaugency** | Sandbanks | Side arms, wet woods | One researched |
| **Marmande and Sologne, Tronçais** | Tronçais forest and ponds | Confirm forest patch drainage; Beaumont's outlet remains unverified | [Draft below](#marmande-and-sologne-at-tronçais); one forest candidate researched |
| **Drôme, Isère or Guiers** | Vercors, Écrins, Chartreuse | Confirm drainage of each forest and lake | [Guiers Mort draft below](#guiers-mort-a-first-mountain-valley); separate basins |
| **Camargue** | The old salt ponds | Upstream on the lower Rhône | Idea |
| **Savannah** | Tybee Island | Upstream. We have no species list for Georgia | Idea |
| **Klamath** | Five reaches | | Researched |

- The spoil heaps of Nord–Pas-de-Calais join the map of the river that drains them, or stay a single patch
- Some maps will stay small ideas. **Finish one map before the next**, research and building (the player, December 2026): Pennypack Creek, the Delaware at Philadelphia, then the [Élorn](#élorn-and-the-bay-of-brest), which has a playable place, a removed weir and a fish counter
- A saved game belongs to its place, not to its map, so places can move to another map without losing a game. [The plan](campaign-map.md) checks this
- What each map still lacks is a small task of its own, from [109](tasks.md#109-one-waterfront-for-the-delaware) to [114](tasks.md#114-the-guiers-mort-before-and-after)

### Pennypack Creek: from the preserve to the mouth

The [Philadelphia Water Department](https://water.phila.gov/watersheds/pennypack/) describes headwater springs and wetlands, a middle stretch through towns, then Pennypack Park, and a broad mudflat where the creek meets the Delaware. The table groups places by drainage, **not by a proven order along one stream**. It is a proposal for the player, not a change to the playable map.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Meadow, Raytharn analogue | Former farm grassland | When to mow while retaining cover | Watershed runoff toward Pennypack Creek; a direct route to another selected patch is not established | Built; the [Trust's mowing comparison](https://pennypacktrust.org/about/land-protection/current-projects/) is ongoing, not a measured result |
| Worn-out farm field | Bare ground after the last crop | Sow now or let the ground recover | Watershed runoff; a route to the Meadow is not established | Invented place, separate from the Meadow; local early-field life and soil recovery need evidence |
| Beaver pond | Pond and wooded bank | Keep water in or accept a wet margin | Pond-to-creek route and ordering: not found in the [local beaver abstract](https://geoapps.geosociety.org/abstracts/paper/374471) | Built; an active lodge was observed, but the game pond's exact location is provisional |
| Backyard wood | Shady garden woodland | Open a gap without giving weeds the light | A creek connection is imagined, not traced | Built; **invented place**, not a second documented Preserve site |
| Upper Pennypack, the woods | Forest with browsing pressure | Control deer or plant first | Creek water flows downstream through the watershed; drainage from this particular game patch is not mapped | Built; Preserve restoration is an analogue, not a measured outcome for this patch |
| Lower Pennypack, the creek | Eroded creek bank | Repair the bank quickly or plant for lasting cover | Pennypack Creek continues toward its Delaware mouth | Built; the exact flood-start reach is hypothetical |
| Pennypack mouth | Mudflat and bank near the Delaware | Stabilize a bank containing old trash first, or investigate excavation before rebuilding it | Pennypack water enters the Delaware; tides also affect the lower creek | Real location, new idea only; a nearby bank was stabilized [[K168](knowledge/sources.md)]. The [sheet](sheets/pennsylvania.md#pennypack-mouth) still lacks a bank inventory and an excavation feasibility assessment |

Water connects the watershed to the Delaware, but runoff from a field is not proof that it passes through another selected patch. The [Montgomery County inventory](https://docslib.org/doc/8804480/pennypack-creek-conservation-landscape) describes tidal influence near the mouth. A fish or bird tracked between any two of these selected places: **not found** in the watershed overview, local beaver abstract or [Pennsylvania sheets](sheets/pennsylvania.md). Do not treat water flow as proof of animal movement.

The mouth is a real candidate rather than an invented gap. Near the confluence, the state report [K168] records 175 feet of bank stabilized with rock jetties and native planting at an old dump; the project partner says the waste constrained ordinary regrading [K169]. Sediment reductions are projected, not measured. As a different approach, at Camden's Cramer Hill landfill, the project engineer reports redistributing waste and soil, adding a clean cap and stabilizing the shoreline [K170]. That is not removal of all waste. On the Housatonic, contaminated sediment and bank soil were excavated and the channel rebuilt [K171]; it was an industrial contamination site, not a Pennypack dump. These are completed works, not a controlled comparison, and no comparable measured ecological outcome for the two choices was found in the reports checked. Whether excavation is safe and feasible at Pennypack is not established.

The [mouth sheet](sheets/pennsylvania.md#pennypack-mouth) checks three named park taxa; the repaired bank's starting species and overlap with the existing creek and Tinicum still need checking. A [city stream project](https://water.phila.gov/projects/p50225/) on Sandy Run is under construction, not evidence that the mouth has already recovered. Keep the invented farm field separate from the Meadow, and the broken dam and overgrown field as alternative starts; the field, pond and backyard connections remain provisional.

### What joins places, on three levels

The player's idea (December 2026): **places on one map are truly connected. The world map joins maps, by birds for example.** And a species is safe only when several places are healthy.

| Level | What joins | Example | What the player learns |
|---|---|---|---|
| **A patch** | Who needs whom | A caterpillar and its plant | Life needs its food and shelter |
| **A map** | Water, and animals that need more than one place | Salmon from the bay to the springs. A bear, a wolf pack | One good place is not enough for a large animal |
| **The world** | Birds and fish that travel far | An eel, a wader that rests on two coasts | A species can lose its home in one country and vanish from another |

- **A population is healthy when several of its places are.** One place may have a bad year, and animals from the others come back. The bay of Mont-Saint-Michel shows it twice: its salmon are [one population in several rivers](https://u3e.rennes.hub.inrae.fr/Media/dossier-de-presse-selune), and explorers from the neighbors came up the Sélune once its dams were gone (pp. 12–13). Its seals are known by their coats, and [the same ones are seen at other sites](https://montsaintmichel.gouv.fr/medias/2025-synthese-phoques-epmsm-8053.pdf)
- **On the map**: a species of the map shows how many of its places are healthy, for example "Salmon: 2 of 4 rivers"
- **On the world map**: a line for a journey, only when a source shows it. It explains first, and changes no game. A later step could let a healthy resting place bring more birds to the next
- **Wolves in the Écrins, bears on the Klamath**: wolves have come back to the Écrins. For bears that eat salmon on the Klamath, a first search found no study
- [Task 101](tasks.md#101-species-that-need-several-places) works this out

## 1. From the mountains to the marsh

The Delaware basin in eastern Pennsylvania. Six places are built. Details in [places](places.md).

```mermaid
flowchart TD
  pond[Beaver pond] -.-|unverified| creek[Lower Pennypack, the creek]
  brook[Mountain brook] --> lehigh((Lehigh))
  lehigh --> delaware((Delaware))
  creek --> delaware
  mussel[Mussel river] --> delaware
  delaware <-->|Darby Creek and tide| tinicum[Tinicum Marsh]
  farm[Worn-out farm field, invented]
  meadow[Meadow]
  meadow -.-|unverified| wood[Backyard wood]
  wood -.-|unverified| deer[Upper Pennypack, the woods]
  deer -->|Pennypack Creek| creek
```

Arrows follow water, not observed fish journeys. The Lehigh and Delaware join the creeks and are not places to play. Dotted lines are alternative conditions or proposed connections, **not evidenced animal travel**. Our Beaver pond is a made-up spot. See the [place sheets](sheets/pennsylvania.md) for what was observed and what was not found.

| Place | Land at the start | What it can become | The choice it asks | State |
|---|---|---|---|---|
| Beaver pond | Pond | Marsh, wet meadow | Feed the beavers, or mend the dam yourself | Built |
| After the dam broke | Wet meadow | Pond again, or thicket and wet woods | Bring the water back, or let it grow up | Stays in single patches |
| Meadow | Meadow | Thicket, young woods | How much to mow, and when | Built |
| Overgrown field | Thicket | Meadow, or young woods | Open it again, or help the wood along | Stays in single patches |
| Worn-out farm field | Bare soil | Meadow, thicket or a wood | Cover the soil, sow at once, or let it come | [Invented place](sheets/pennsylvania.md#worn-out-farm-field); local evidence still needed |
| Backyard wood | Shady woods | Sunny gaps | Where to let light in before the weeds | Built |
| Upper Pennypack, the woods | Shady woods with too many deer | Woods with young trees, or bare ground | Deer first, or planting first | Built |
| Lower Pennypack, the creek | Creek after a flood | Living banks | Hold the bank quickly, or plant what lasts | Built |
| Mountain brook | Shady wood with a cold stream | Warmer and more open if the hemlocks die | Shade first, or the way for fish first | Idea |
| Mussel river | River | Clearer water with plants | Fish first, as they carry the young mussels | [Researched](knowledge/mussel-river.md): not yet for a deck |
| Tinicum Marsh | Freshwater tidal marsh | Open water, or reed | Reed out, or room for water birds | Built |

The broken dam and the overgrown field are no places of their own, as the player wants fewer near copies: they are 89% the pond and 96% the Meadow ([world plan](world-plan.md#1-places)).

**Goals that pull apart**: the most kinds of species, a way for eels from the marsh to the brook, or the fewest turns. The eel route is an old proposal, not a recorded journey; the brook and marsh may belong to separate maps.

### The Delaware at Philadelphia

The original six-place draft spans tributaries from the Lehigh to Delaware Bay. That is a basin, not one walkable river map: the Philadelphia Water Department describes the Delaware basin as extending more than 330 miles [[K172](knowledge/sources.md)]. **Propose a smaller tidal-river map around Philadelphia**, with side streams entering the river; the boundaries and whether each choice is distinct still need the player's review. Rows are grouped by tributary and riverfront, not a claim that one patch drains through the next.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Mussel river, lower Schuylkill | Freshwater tidal river | Protect a bed from sediment or open a route for host fish | Schuylkill water enters the Delaware; tide also moves water upstream | Idea; wild local hosts and recruitment remain missing in the [mussel research](knowledge/mussel-river.md) |
| Tinicum Marsh, Darby Creek | Freshwater tidal marsh | Keep room for marsh and water birds while controlling reed | Darby Creek joins the Delaware; tides affect the marsh | Built; [dike and channel work](https://www.fws.gov/locations/john-heinz-national-wildlife-refuge-tinicum/projects-and-research) is ongoing or planned, not a measured recovery |
| Cramer Hill waterfront, Camden | Former landfill and tidal shoreline | Clean up or contain old waste while restoring the bank | Water at the waterfront meets the Delaware; tides move both ways | Real candidate, not built; [project engineer](https://www.cdmsmith.com/en/projects/breathing-new-life-into-the-delaware-river-shoreline) reports waste redistribution, a cap and stabilized shoreline, not a measured ecological comparison |
| Washington Avenue Pier, Philadelphia | Former industrial pier and tidal edge | Make room for wetland and public access on a working waterfront | The pier meets the Delaware; tides move both ways | Real candidate, not built; the waterfront organization reports intertidal plantings, not a monitored outcome [[K173](knowledge/sources.md)] |

Water connects these places through the Delaware, not necessarily through the other rows in table order. A fish or bird tracked between two of these particular sites: **not found** in the [Pennsylvania sheets](sheets/pennsylvania.md), the two riverfront project accounts or the [mussel research](knowledge/mussel-river.md). Neither shared tide nor a species recorded in the region proves a journey.

**Upstream along the Delaware** (from the player, December 2026). Pennypack Creek and Neshaminy Creek both reach the Delaware, a few miles apart. The [place sheets](sheets/pennsylvania.md#upper-neshaminy) distinguish checked findings from gaps.

| Place | Land | What it could ask | Found so far |
|---|---|---|---|
| [Upper Neshaminy, Tyler State Park](sheets/pennsylvania.md#upper-neshaminy) | Creek with a dam | Assess sediment and protect wildlife while opening passage | Removal was underway in September 2026 [K246]; completion, downstream barriers and fish response are not confirmed |
| [Neshaminy mouth, Neshaminy State Park](sheets/pennsylvania.md#neshaminy-mouth) | Freshwater tidal marsh | Protect an exposed edge or control invasive plants | The 2002 survey suggested wake erosion without testing the cause [K248]; a distinct measured response is missing |
| [Silver Lake and Delhaas Woods, Bristol](sheets/pennsylvania.md#silver-lake-and-delhaas-woods) | Coastal plain forest, lake and bog | Protect a wet wood or focus work on its lake | The center reports cleanup and conservation [K249]; the wood's exact drainage and ecological results remain uncertain |
| Bristol Marsh | Small tidal marsh in a town | Not distinct enough from the other marshes | The [Nature Conservancy](https://www.nature.org/en-us/get-involved/how-to-help/places-we-protect/bristol-marsh-preserve-the-nature-conservancy/) describes conservation and tidal plants, but a separate playable choice is **not found** there or in the [local stewardship overview](https://www.watershedalliance.org/awe-centers/bristol-marsh/) |

**A five-place candidate:** Tinicum, the mussel river, Pennypack mouth, Upper Neshaminy and Silver Lake/Delhaas Woods offer marsh care, mussel recruitment, an eroding waste-bearing bank, passage after sediment assessment, and a wet wood. Only Tinicum is built; the others need the evidence in their sheets. Set Neshaminy mouth aside until its erosion choice can be distinguished from Tinicum, and drop Bristol Marsh from this draft rather than repeat a marsh. Including Upper Neshaminy extends the boundary beyond the tidal river and needs review. Water joins the Neshaminy and the Mill/Otter watershed to the Delaware [K247, K250]; a route from Delhaas Woods itself and animal journeys between the chosen places remain unverified.

**What to do with the other four:** keep the [Mountain brook](sheets/pennsylvania.md#mountain-brook) with the Lehigh headwaters, and investigate a Rancocas map for [Pine woods](sheets/coast.md#pine-barrens) instead of assuming its headwaters fit on this urban reach. Put [Second reef](sheets/coast.md#second-reef) and [Brackish marsh](sheets/coast.md#brackish-marsh) in a Delaware Bay candidate, not beside the mountain brook on one small map. These are research groupings, not changes to games or saved places. A real riverfront has been found, so no additional invented place is proposed. Four candidates are not four playable games: only Tinicum is built, and the two new sites need species, outcomes and a comparison with Pennypack's trash-bearing mouth.

## 2. The coast

### New York Harbor

This draft keeps a lower Hudson estuary, harbor and Gowanus branch, **not** a single sequence of patches. The tidal Hudson reaches the harbor, while street runoff in Gowanus enters a different drainage branch; both exchange water with the harbor. Piermont is an upstream Hudson candidate, and the Gowanus Canal connects to Upper New York Bay through Gowanus Bay [[K189](knowledge/sources.md)]. A direct journey of pollution from this street to the Brooklyn reef was **not found**. Shinnecock's clam bay is a separate lagoon, not a harbor neighbor established by the [coast sheet](sheets/coast.md#clam-bay).

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Piermont Marsh | Brackish tidal marsh | Protect an eroding marsh edge or leave it to change | Hudson estuary water moves toward the harbor; tides move both ways | Real candidate: a 2022 pilot tested shoreline structures; results of a treatment comparison were not found [[K184](knowledge/sources.md)] |
| Gansevoort Peninsula | Planted Hudson salt marsh and submerged structures | Protect an urban marsh edge while providing submerged habitat | Hudson estuary exchanges water with the harbor | Real candidate: the park installed a marsh and habitat structures in 2022; biological monitoring is under way [[K185](knowledge/sources.md)] |
| Second Street, Gowanus | Paved street and rain garden | Capture runoff before it reaches the sewer or canal | Runoff is intercepted at the canal-side Sponge Park; overflow routes vary with the system | Real candidate: the local conservancy describes a completed rain garden, not a measured pollution reduction [[K186](knowledge/sources.md)] |
| Gowanus Canal | Industrial canal with contaminated sediment | Remove or isolate old contamination while controlling new inputs | Canal connects to Gowanus Bay [K187]; tidal water also moves upstream | Real cleanup: upper-section construction completed in 2024; later work continues [K187]. No ecological recovery comparison found |
| Brooklyn Bridge Park oyster reef | Harbor bottom with restored oysters | Add oysters now or reserve effort for another place | Harbor water is tidal; a direct route from the canal to this reef is not established | Playable analogue: repeated additions sustain the site; wild recruitment remains below mortality across monitored sites [[K188](knowledge/sources.md)] |

Water joins these places at estuary scale, not necessarily through each row in order. A fish, bird or oyster larva tracked between any two selected sites: **not found** in the Piermont, Gowanus and oyster-monitoring accounts checked. Gansevoort and the Brooklyn reef both use oyster habitat; keep them separate only if future work establishes different decisions. Piermont is upriver, so check whether that extent fits the player's harbor-sized map before treating it as a place on it.

New York Harbor and the Pine Barrens are not in the Delaware creeks above, so they would get a map of their own. The reef would then move there from the first map.

The [coast sheets](sheets/coast.md) compare real sites and recommend separate watershed candidates, not an assumed biological connection along the whole coast: the Delaware with Rancocas Creek, New York Harbor with Long Island, and the Wading and Mullica rivers by themselves.

| Place | Land at the start | What it can become | The choice it asks | State |
|---|---|---|---|---|
| Oyster reef | Bare bottom with shell | Reef that renews itself | Bring young oysters, or wait for wild ones | [In development](knowledge/new-york-harbor.md) |
| A second reef | Bare bottom | The same, or it fails | Which reef gets the next boat | [Researched](sheets/coast.md#second-reef) |
| Clam bay | Bare sand | Seagrass | Close it to fishing, or keep it open | [Researched](sheets/coast.md#clam-bay). **The best next one here** |
| Brackish marsh | Reed and cordgrass | Open water, or cordgrass | Reed out over years, while the sea rises | [Researched](sheets/coast.md#brackish-marsh). Too few species yet |
| Pine Barrens | Pine woods on sand | Oak woods, or open pine | How often to burn | [Researched](sheets/coast.md#pine-barrens). Missing: what too much or too little fire does |
| Cedar swamp | Wet woods | Marsh, if salt comes in | Water first, or trees first | [Researched](sheets/coast.md#cedar-swamp). Missing: how many planted trees live |

**Tybee Island, Georgia** (idea of the player). A beach and its dunes, at the mouth of the Savannah. About 93,000 native plants went in there, 77,000 of them sea oats ([NOAA](https://coast.noaa.gov/states/stories/tybee-island.html)). The question could be how to catch sand before the next storm. We have no list of species for Georgia.

## 3. France

Eleven places in [places in France](places-france.md), and the Camargue below. They lie too far apart for one map with real links. An earlier draft grouped them into the three lines below. **[Several river maps](#one-map-one-watershed) replace it.**

| Line | Places | What joins them | What is new |
|---|---|---|---|
| **The Atlantic** | Élorn valley (in development), Arcachon, Les Landes, marshes of the Adour, Basque Country | Eels use the Élorn and the wider Certes–Graveyron estate, not a proven journey between them. Élorn and Adour are separate basins; the Lanton reaches Arcachon Bay. See the [research](sheets/france-atlantic.md#connections-and-outstanding-work) | Hedges, tides, one kind of tree everywhere, water let back in, grazing |
| **The Loire** | Loire and Cher, Sologne, Tronçais | The river, then beavers and otters | Sandbanks that need floods, ponds that close in, old oaks |
| **The mountains** | Chartreuse, Vercors, Écrins | Animals that move up and down, and vultures | Dead wood, a young forest without holes, a short summer |

**The Camargue** (idea of the player) would end the Rhône. Since 2011 the old salt ponds of Salin-de-Giraud are no longer pumped full of seawater, and the wall along the sea is left to give way. Salt marsh and water plants came back, while some neighbors struggled to accept it ([Climate-ADAPT](https://climate-adapt.eea.europa.eu/en/metadata/case-studies/adaptive-restoration-of-the-former-saltworks-in-camargue-southern-france)). The question it asks: hold the line, or let the sea in?

### Élorn and the bay of Brest

The Élorn rises in the Monts d'Arrée and reaches Landerneau [[K178](knowledge/sources.md)]. The Drennec reservoir receives the Élorn and Mougau [[K179](knowledge/sources.md)]; the Élorn estuary opens to the bay [[K182](knowledge/sources.md)]. The Mignonne joins the separate Daoulas estuary [K178], so its hedge farm is not an upstream Élorn site. The table follows the river broadly; side-land sites are not necessarily in a proven sequence.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Drennec at Sizun | Reservoir and upper river | Balance stored drinking water and summer flow against a barrier to fish | Élorn water leaves the reservoir for the river below | Real dam, not a proposed removal: it supports summer flow [K179], while salmon cannot reach the upper river and Mougau [[K129](knowledge/sources.md)] |
| Élorn valley hedges | Farm fields and hedges | Where to protect or reconnect field boundaries | Runoff within the basin can reach the Élorn; a route from a particular game field is not mapped | Playable; 37.5 km of banks and hedges were created across priority sectors, but a local biological comparison is missing [[K118](knowledge/sources.md)] |
| Cleusdrein, Ploudiry | Wet heath and peatland | Reopen encroached ground while retaining some cover | The site is in the Élorn Natura 2000 area; its specific drainage route to another selected site is **not found** | Real candidate: 4.76 ha were reopened in 2026; no measured biological response reported [K183] |
| Kérigeant, La Roche-Maurice | River and former mill weir | Restore passage and banks at a disused barrier | Élorn continues downstream toward Landerneau | Real candidate: a weir was removed in 2025 [K180]; post-work fish counts and measured recovery were not found |
| Kerhamon, Plouédern | River and counting station | Monitor the fish crossing a pass rather than assume passage | The station is just upstream of Landerneau at the tidal limit [K181] | Real monitoring site, not yet a distinct playable choice; counting does not establish a journey between selected places |
| Élorn estuary and mouth | Salt marsh, mud and eelgrass | Choose a small cordgrass patch to cover or remove, then watch the salt marsh | Élorn estuary opens into the bay; tides move water in both directions | The estuary inventory records invasive cordgrass [K182]; a bay project reports removing it [K244]. A measured Élorn restoration result is **not found** |

Salmon migrate up the Élorn, but the Drennec blocks access to headwaters [K129]. Kerhamon records fish passing one station [[K130](knowledge/sources.md), K181]; it does not track the same fish between these proposed patches. The map can show water connections without inventing a fish journey or assuming all farm runoff passes through a selected patch.

**A choice at the mouth:** The Élorn inventory describes invasive smooth cordgrass in the salt marsh [K182]. The Parc d'Armorique reports covering a patch in Plougastel and eliminating the grass there, and says 6,000 m² was eliminated by covering across its work in 2021–2025 [K244]. This is the park's account, not a controlled comparison or a measured return of native plants or birds. A player could choose where to cover or remove a patch, then monitor it and the surrounding marsh; the cost, delay and outcome would be hypotheses, not numbers from the report. The Plougastel account does not locate the intervention within the Élorn estuary; a measured result there is **not found**. Check a current site survey, permissions and effects on protected life before proposing work.

**After the works:** The Kérigeant weir was removed in early October 2025 [K180]. Kerhamon's 2024 salmon indicator was 213, adjusted for possible passage during video outages [K213]; the 2025 annual review reports 112 observed salmon and 247 shad [K214]. The measures differ, and 2025 includes both before and after the work. Salmon have been falling at all of Brittany's counting stations since 2021, and shad are rising on several rivers [K214], so neither number says anything about the weir. A completed post-work annual comparison and evidence attributing any change at Kerhamon to the removal were **not found** in the station's 2024 indicator, 2025 review, or published monitoring update [K130, K213, K214]. Monitoring continues, but current-season reporting is suspended for fish protection [K130].

The Élorn hedge programme reports work done, not a measured local biological response [K118]. At four sites elsewhere in Brittany, new hedges supported similar numbers of plant and animal species to traditional field margins [K215]; the project names butterflies and ground beetles and describes the new hedges as about 15 years old [K216]. This is a comparison, not a local before-and-after result or a measured runoff reduction.

**Recommendation:** finish Élorn before Leyre. It already has a playable patch, a documented real weir removal, an operating fish counter and an upper-river water trade-off. The Leyre draft has a real delta project and the Sore experiment, but the latter's drainage to the Petite Leyre is unconfirmed and its delta reconnection is a proposal rather than a measured result ([#284](https://github.com/adrien59cadri/living-patch/pull/284)). Neither map yet has a locally measured outcome for every choice; compare again after the missing site evidence is found.

### Guiers Mort: a first mountain valley

The Guiers Mort rises at Saint-Pierre-de-Chartreuse, passes Saint-Laurent-du-Pont and meets the Guiers Vif at Entre-deux-Guiers [[K190](knowledge/sources.md)]. It is a candidate mountain map, not evidence that every forest in Chartreuse drains to this reach. The rows group the river and neighboring land; the precise order of the side sites is not established.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Guiers Mort source | Karst spring and upper river | Protect cold headwaters before downstream work | The Guiers Mort flows toward Saint-Laurent-du-Pont [K190] | Real river reach; a distinct intervention and local measurements still needed |
| Grande Chartreuse monastery forest | Fir woodland and a public edge | Remove dangerous trees near people while retaining deadwood away from them | Drainage of the selected forest patch to the Guiers Mort is **not found** in ONF or park accounts | Real forest work [[K191](knowledge/sources.md)]; a map connection is provisional, not proven |
| Saint-Pierre old dump | Former dump near the river | Stop rubbish reaching water during floods | The park reports rehabilitation within the Guiers Mort project [K190]; the exact route to another selected patch is not mapped | Real cleanup candidate; amount removed and measured ecological response not found in the park account |
| Antonins and Laiterie weirs | Former river barriers | Open a barrier to sediment and fish rather than retain it | Guiers Mort carries water downstream; the two former sites are grouped, not two proven separate games | The park reports both weirs removed [K190]; a tracked fish journey between selected places was not found |
| Entre-deux-Guiers | River confluence | Protect the joining reach rather than work only upstream | Guiers Mort meets Guiers Vif [K190] | Real confluence, candidate only; a distinct local restoration and intervention not found |

Water flows down the named river. The park reports improved passage after barrier removal, but the account gives no tracked fish moving among these proposed sites; do not infer one. Local species, distinct choices and outcomes need checking before any place is built.

**Recommendation for the first mountain valley:** start with the Guiers Mort. It has a named headwater-to-confluence river and several documented actions alongside the Chartreuse forest choice, even though the forest's own drainage is still unverified. The [Die forest](sheets/france-inland.md#vercors) has an explicit management agreement and baseline, but the drainage of its Vassieux site is not established; [Lac Labarre](sheets/france-inland.md#écrins) has a grazed-wetland intervention but its outlet is also unconfirmed. Keep all three as separate candidates, not connected mountain places.

### Marmande and Sologne at Tronçais

The Marmande crosses the Tronçais area and joins the Cher; the Sologne is a tributary of the Marmande [[K192](knowledge/sources.md)]. This Sologne is a river at Tronçais, **not** evidence that Étang de Beaumont in the Sologne region drains to it. The forest includes more than one valley, so the water route of the selected old-oak reserve still needs verification. The pond rows are different branches, not a proven upstream order.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Tronçais oak forest | Old managed woodland and reserves | Retain old and dead trees or harvest timber | The wider area drains through the Marmande and Sologne toward the Cher; the selected reserve's route is **not found** [K192] | Researched analogue; the [forest manager](https://www.onf.fr/foret-exception/troncais-foret-dexception/+/8c6::troncais-foret-dexception-une-chenaie-prestigieuse-au-coeur-du-territoire.html) describes old stands, not a treatment comparison |
| Étang de Pirot | Dammed pond on the Marmande | Manage a retained fishing pond while considering its river connection | Marmande continues toward the Cher [K192]; the pond was built on it [[K193](knowledge/sources.md)] | Real candidate and stocked fishery, not a documented restoration comparison |
| Étang de Tronçais | Dammed pond on the Sologne | Another pond-versus-running-water choice; may duplicate Pirot | Sologne joins the Marmande [K192]; the pond was created by damming it [[K194](knowledge/sources.md)] | Real candidate, not yet a distinct playable place; fish use and restoration results need checking |
| Marmande–Cher confluence | River confluence | Protect the joining reach rather than work only in the forest | Marmande enters the Cher [K192] | Real river connection, but a specific local restoration and distinct choice were **not found** |

Water connects these branches to the Cher; neither pond is evidence that fish or birds traveled between the proposed patches. A tracked journey was **not found** in the geography or fishing accounts checked. Keep the two ponds as alternatives until a distinct choice and local outcomes are found. Beaumont's receiving river remains **not found** in the [site manager's account](https://www.cen-centrevaldeloire.org/les-actions-du-conservatoire/le-reseau-de-sites-preserves/les-sites-du-loir-et-cher/letang-de-beaumont/) and [inland sheet](sheets/france-inland.md#sologne-and-tronçais).

### Remaining French drainage checks

These are checks of existing place candidates, **not** a new shared map. A place name or nearby river does not establish a water connection, especially on karst or where a pond's plumbing has changed.

| Place | What the sources establish | Receiving river or remaining gap |
|---|---|---|
| Tronçais | The Marmande and its tributary the Sologne cross the forest area and drain to the Cher ([geography account](https://books.openedition.org/feracf/2497), section 1.1) | The particular old-oak reserve's route is **not found** in that account or [forest sheet](sheets/france-inland.md#sologne-and-tronçais). Other forest sectors may drain differently |
| Étang de Beaumont | The [manager](https://www.cen-centrevaldeloire.org/les-actions-du-conservatoire/le-reseau-de-sites-preserves/les-sites-du-loir-et-cher/letang-de-beaumont/) describes the pond; a 2025 scientific opinion mentions a decided disconnection from an unnamed watercourse and asks for a study of future water supply [[K196](knowledge/sources.md)] | Receiving river and whether the disconnection was completed: **not found** in those accounts. The regional name Sologne does not prove a connection to the separate Tronçais river of that name |
| Grande Chartreuse forest | ONF reports work by the monastery; the park describes the Guiers Mort in Chartreuse ([sheet](sheets/france-inland.md#chartreuse)) | Drainage of the actual forest patch: **not found** in those two accounts |
| Lac Labarre | The [park](https://www.ecrins-parcnational.fr/nos-actions/collaborer-entre-espaces-proteges/des-initiatives-pour-preserver-les-zones-humides-des) identifies a wetland at the outlet; its [route](https://destination.ecrins-parcnational.fr/trek/903970-Lac-Labarre) crosses the Fayolle torrent | The park pages do not name the lake's receiving river. A [walking account](https://www.fred-38.fr/pages/topos/ecrins/lac-labarre-rando-1114-m-l-4-8-km-ign-3336-et.html) mentions an outlet torrent but does not clearly name it; **not found** |
| Die communal forest | The [project](https://rewilding-france.com/foret-communale-de-die/) places the agreement site at Vassieux-en-Vercors | River draining its specific plots: **not found** in the project or [sheet](sheets/france-inland.md#vercors). Do not assign it to the Drôme by the owning town's name |
| Pinchonvalles | The [manager](https://eden62.fr/espaces-naturels-a-decouvrir/les-espaces-naturels-sensibles-2/terril-du-pinchonvalles/) describes the spoil heap across three communes | Receiving river: **not found** in that account or the [sheet](sheets/france-inland.md#nordpas-de-calais); nearby Souchez is not proof of drainage |

For unresolved sites, a site-scale drainage or karst study would be needed before drawing an edge. None of these searches proves that no connection exists.

### Three French coasts to look at

Ideas of the player (December 2026), with what a first search found. Sheets: [Mont-Saint-Michel](sheets/france-coasts.md). The others are tasks 115 and 116.

- **Bay of Mont-Saint-Michel, and the Sélune.** Two dams came out, in 2019–2020 and 2022–2023. Before, 200 to 700 adult salmon a year were counted below them. In 2023 a few young salmon, born there, were found above ([press file of the science program](https://u3e.rennes.hub.inrae.fr/Media/dossier-de-presse-selune), p. 12). **Seals: yes.** 118 harbor seals and 15 gray seals were told apart in 2025, with 23 births, and they rest along the channels of the Couesnon, the Sée and the Sélune ([count of 2025](https://montsaintmichel.gouv.fr/medias/2025-synthese-phoques-epmsm-8053.pdf)). Three rivers, one bay, a dam removal with results: **a map that explains itself**
- **Marais poitevin.** A drained marsh and wet meadows, with the bay of Aiguillon at its end. Many birds rest there on their way, so it suits the world map. The choice could be how long to keep water on the meadows. Numbers still to be checked
- **Rance.** A tidal power station has closed the mouth since the 1960s, and mud gathers behind it ([Tethys](https://tethys.pnnl.gov/project-sites/la-rance-tidal-barrage)). The dam stays, so the choice is how to let the tide through. It lies close to Mont-Saint-Michel, but it is a river of its own

Nord–Pas-de-Calais stands alone. Its bare spoil heaps are the best place to show **bare ground becoming a meadow**, which no other place does.

### Leyre and Arcachon Bay

The [Petite Leyre runs through Sore](https://www.sore.fr/le-village/bienvenue-a-sore); it joins the Grande Leyre at Moustey [[K174](knowledge/sources.md)]. Below that confluence the Leyre reaches its delta and Arcachon Bay [[K175](knowledge/sources.md)]. Graveyron is on the bay, not established here as a downstream reach of the Leyre itself. The two upper branches are alternatives above their confluence, not a row-by-row river journey.

| Place | Land | What it asks that the others do not | What runs down to the next place | State |
|---|---|---|---|---|
| Sore mixed plantation | Pine and birch on sand | Mix trees or retain a single crop | The village is on the Petite Leyre; drainage of the experimental plots to it is **not found** in the [INRAE site description](knowledge/sources.md) [K122] | Researched; the experiment measures seed damage, not recovery of a river [[K125](knowledge/sources.md)] |
| Plata marsh, Sore | Wet meadow, peat and riverside wood | Protect wet ground and its water supply rather than convert it | Petite Leyre flows past the site toward the confluence | Real candidate; the [municipality](knowledge/sources.md) [K176] describes protection and land management, not a measured treatment comparison |
| Pissos, Grande Leyre | Wooded river with a former threshold | Open a barrier or protect habitat along the reach | Grande Leyre joins the Petite Leyre at Moustey | Real candidate; a threshold was removed, making upstream passage possible, but a counted post-removal fish journey was not found [[K174](knowledge/sources.md)] |
| Leyre wooded corridor below Moustey | Shaded river with fallen wood | Clear obstacles for safe travel or leave wood and disturbance habitat | Leyre flows downstream toward the delta | Real reach, candidate choice; 2026 maintenance is documented, but its ecological trade-off was not measured [[K177](knowledge/sources.md)] |
| Île de Malprat, Biganos | Former enclosed fishponds and wet grassland | Repair water controls or make room for the returning tide | Delta channels connect the Leyre with the bay; tides move both ways | Real candidate; a second dike and gradual reconnection are described as a project, not a measured result [[K175](knowledge/sources.md)] |
| Graveyron, Arcachon Bay | Tidal marsh and managed pools | Keep a barrier, or leave an existing breach open | The estate exchanges water with the bay; the Lanton is a separate freshwater input | Researched; salt marsh is reforming at the breach, but a quantified outcome remains missing [[K120](knowledge/sources.md)] |

Water connects the Leyre and its delta to the bay; a tidal site does not necessarily drain through the next one. The park reports that removing the Pissos threshold made more upstream river accessible to sea lamprey [K174]; it does **not** document a tagged fish moving between these particular places. A fish or bird tracked between any two selected sites: **not found** in the park, municipal, Conservatoire or [French Atlantic sheet](sheets/france-atlantic.md) accounts checked. Keep the existing separate-basin qualification for Graveyron.

No invented place is needed to fill this draft: the marsh, river reach and delta project are real candidates, not approved games. Several overlap in management and need local species, outcomes and distinct choices. **Provisional comparison:** Leyre offers several real river and tidal candidates alongside the measured Sore plantation experiment; Élorn already has a playable place but its [sheet](sheets/france-atlantic.md#élorn-valley-hedges) still lacks a local measured hedge result. Compare both after the Élorn reaches have been researched before choosing which map to build.

## 4. A salmon river in the Northwest

One river from the sea to its springs. See [the Klamath research](knowledge/salmon-river.md), with five reaches, and [rivers](river-ideas.md).

- **The choice**: open the next reach upstream, or make the open ones better, so that the young survive the trip back
- **A ladder is only for a dam that stays**, and salmon need water that is deep enough ([task 53](knowledge/fish-passage.md))
- **At the sea**: a kelp forest with otters and urchins, where the effect is not a sure thing
- The Tribes lead this work. Their review comes before any public story

## 5. The United Kingdom

[Five candidates](knowledge/uk.md), each a map of its own and not one. The river catchments and the Highlands are closest to rules that we have: beavers, water, deer and young woods. The peatland would add **drained ground becoming a bog**.

## Place sheet

Fill this in for each place, in one page per region: `docs/sheets/<region>.md`. Short words, a source for each fact, and "not found" where there is none. Before it is ready, go through the [sheet review](../.claude/skills/sheet-review/SKILL.md).

**Show it in the app too.** The same pull request puts the place on the map of its region, in `planned` of the pack, or on its deck: `research` with `step` (`started`, or `done` with a link to the sheet) and `says`, the verdict in one or two plain sentences. In French as well for France. A region without a map yet waits for [The plan](campaign-map.md).

| | |
|---|---|
| **Where** | A real site, who works there, and since when |
| **Land** | Its type at the start and what it can become, in the words of [types of land](land-types.md) |
| **What changes it** | Each cause, with how fast. A study, or "not found" |
| **What people do** | The work, how long it lasts, one result that worked and one that failed |
| **The choice** | Two sensible ways to begin, and what each gives up |
| **Links** | Water, air or on foot, to which place, and which species use it |
| **Life** | How many recorded species we have and lack, ten that carry the story, and what they need |
| **New rule** | None, or the smallest one it needs |
| **Verdict** | Ready, missing something (say what), or drop it |

## Decisions for the player

Nobody builds on these before an answer.

| | Question | Recommended |
|---|---|---|
| 1 | Finish a map after about six of ten places, or only after all? | Six. Then the order is a choice, and the rest is a bonus |
| 2 | One gift per finished chapter, to one neighbor? | Yes |
| 3 | May the player choose what the land becomes, with two good endings? For example a field that stays open, or grows into a wood | Yes. This is the heart of changing the land |
| 4 | Only the changes listed for a place, or any land into any other? | Only the listed ones, so it stays true |
| 5 | Give the harbor and the Pine Barrens a map of their own? | **Decided:** the harbor yes. The Pine Barrens go by their river |
| 6 | Which map comes after Pennypack? | The Delaware: it is next door, has six places and uses the same species |
| 7 | Three lines in France, or one big map? | **Decided:** several maps, [one for each river](#one-map-one-watershed) |
| 8 | [Effort that can't be hoarded](tasks.md#54-effort-that-cant-be-hoarded): keep at most 15, big jobs over turns, more for many cards at once? | Yes, all three, after a trial together |
| 9 | A drought that hurts new plants in the meadow? | Not yet, only clearer words |
| 10 | An optional summary when the plants run out? | Yes |
| 11 | Is the reef's first chapter calm or boring? | Only the player can say |
| 12 | The Florida draft has 206 species and no links. Keep it? | Leave it out of the work until a map needs it |
| 13 | One map for each watershed? | **Decided:** yes, or for a part of one. Pennypack is a map of its own |
| 14 | [When the yearly hunt opens](learning-tree.md#when-the-yearly-hunt-opens) | As today: chapter 2 in Long, from the start elsewhere |
