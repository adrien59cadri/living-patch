# What the old patches are good for

Design for [task 163](tasks.md#163-what-each-old-patch-is-good-for), not a change to the game. Start with **Pennypack Creek**, then choose the next map. The generated list requested in task 174 does not exist yet; this inventory uses the ten non-campaign deck IDs in the source packs and the named planned nodes. Reconcile it with that generated list when available. Named ideas have no ID in the pack; do not make one up here.

The [balance review](balance-review.md) tested nine patches on rules 26, 24 deals each, 90 turns, using a simple scripted player, not people. The reef was read, not simulated. The [player's three longer games](late-game.md) showed empty card rows and continued legal jobs after the last observations; they do not prove every later turn is empty. Results below are historical: some goals have since changed. A number of 0/24 means this bot failed, not that a person cannot win.

Those player logs concern the pond, Meadow and Backyard wood; no comparable player finding was found for the other patches.

## One map: Pennypack Creek

**Recommendation:** follow the creek through **three reaches**, not every nearby patch. The route and the choices are a design, not new campaign data.

| Reach, upstream to downstream | Candidate from the old world | Job and link to establish |
|---|---|---|
| Preserve, upper and middle creek | `upper_pennypack` | Manage browsing and restore young woods. Establish a specific streamside boundary; the current deck represents a wider forest, not a mapped upstream reach. |
| Creek through Pennypack Park | `pennypack` | Plant a living bank. Pennypack Creek runs from the Preserve through the park toward the Delaware; place the selected banks on that course before claiming one selected patch drains into another. |
| Pennypack mouth | `pennypack_mouth` | Care for a bank by the old dump, with the tide at the confluence. Separate this job from the upstream living bank; local species and feasible treatment remain to be checked. |

Pennypack Creek joins the Delaware at the mouth; water runs downstream along the creek, while tide also affects the lower creek. See the [watershed draft](maps.md#pennypack-creek-from-the-preserve-to-the-mouth) and [mouth sheet](sheets/pennsylvania.md#pennypack-mouth). A downstream arrow says **water**, not that a particular fish, beaver or bird traveled between these selected patches. There is no measured upstream-to-downstream game effect yet. Check boundaries and an observable water consequence before making a link a rule; do not turn an old map connector into a claimed real route.

Keep the invented `beaver_pond`, `meadow`, `backyard_wood` and `worn_field` out of this three-reach line until their locations and drainage are established. They can still be Skirmish places or candidates for another map. The player's [first campaign map](story-campaign.md#map-1-the-starting-level-two-patches) is a separate invented creek and dry creek; this proposal does not add a third patch to it.

## Existing deck IDs

**Save rule for every row:** leaving the old ID, deck, starts, rules and archive links intact preserves the existing game in its slot. A different start or species list on the same ID can change old seeded deals and replay; make a separate campaign copy with its own ID for a changed patch, and preserve the original. A map-only presentation move does not by itself migrate a game. Old world help, streams, corridors, learned work, copied maps, scores and in-progress games require their own migration decision and replay tests before the archive is removed ([task 164](tasks.md#164-take-the-old-world-away), [implementation](implementation.md#long-games-and-replay-versions)). No row authorizes replacing or deleting a save.

**Fit** is a recommendation, not approval to build. Campaign means a candidate on a later map; Skirmish means the old standalone patch remains available. A changed campaign version is a copy, not a replacement.

| Old ID and place | What it teaches | Measured or player-observed problem | Remap or link; recommended fit | Save consequence |
|---|---|---|---|---|
| `pennypack` · Lower Pennypack | Plant a living bank after a flood. | On rules 26 the no-land-work bot finished 24/24; Hard finished 0/24. | Trace the creek reach and downstream link to the mouth; distinguish it from the mouth's bank. **Both.** | Keep the old valley and its other starts under this ID; changed reach uses a new ID. |
| `upper_pennypack` · Upper Pennypack | Manage deer so young woods can establish. | No-land-work bot 24/24; Hard 6/24. The deck borrows `pennypack` life. | Locate its streamside reach and trace water to the lower creek; measure a distinct woodland job. **Both.** | Retain ID and borrowed life for old games; a different deck/start needs a copy, not an edit to either shared list. |
| `pennypack_mouth` · Pennypack mouth | Restore an eroding bank at the creek's tidal mouth. | Rules-26 bot 24/24 without land work, 0/24 on Hard; the review found 99% list overlap with Lower Pennypack. Development deck lacks local species and measured results. | Map the confluence and distinguish waste-constrained bank work from the upstream bank; do not assume excavation is feasible. **Both, after research.** | Keep both existing starts under the ID; a newly surveyed campaign deck needs its own ID. |
| `beaver_pond` · Beaver pond | Keep beavers fed and water held. | Under rules 26, 24/24 deliberately drained games won; ordinary care ended as pond in 16/24. The player chose a pond-specific goal later. A played pond emptied after 25 turns [late game](late-game.md). | The exact pond-to-creek route is unverified. Keep an independent pond until a real catchment link is found. **Skirmish; campaign only after siting.** | Preserve normal, broken-dam and reed starts; a new creek location or species deal is a separate ID. |
| `meadow` · Meadow | Time mowing to keep open land. | The rules-26 bot stopping mowing in chapter 4 won as thicket in 11/24; a later goal was chosen, but gradual meadow-plant losses remain unbuilt. A player's game had long planting gaps. | Site and trace runoff before adding a creek link; grazing evidence has [local gaps](knowledge/rewilding-europe.md#what-keeps-a-meadow-open). **Both, subject to a distinct map role.** | Keep meadow, lawn and overgrown starts; a new grazing scenario needs a separate ID and versioned rules. |
| `worn_field` · Worn-out farm field | Let a former field recover or sow it. | In the review its end state was 97% like Meadow; local soil recovery and early residents are not measured. | Invented field: locate drainage and establish a soil choice before a campaign map. **Skirmish in development; campaign later.** | Preserve both current starts and ID; new soil/deck scenario is a copy. |
| `backyard_wood` · Backyard wood | Open light while weighing trees, shelter and weeds. | No-land-work bot 0/24; the gap plan was the only tested winning approach. A player's game had long planting gaps. | Invented garden; its creek and route to Upper Pennypack are not traced. Give any campaign copy a specific location and meaningful gap choice. **Both, subject to siting.** | Keep ID and current deal; copy for changed location, start or species. |
| `tinicum` · Tinicum Marsh | Freshwater tide and marsh habitat. | No-land-work bot 24/24; Hard 0/24. Creek-to-Tinicum dam opening had no play effect in the review. | Darby Creek enters the Delaware; it is not downstream on Pennypack Creek. Give it a distinct marsh job on a Delaware map, not a fictional Pennypack fish link. **Both, after design.** | Preserve its existing ID and old path history; use a copy for changed campaign conditions. |
| `elorn` · Élorn valley | Hedges retain soil and protect clean-water life. | No-land-work bot 22/24; long late idle periods in the review. The development deck has no connections to other French patches. | Trace the Élorn and bay reaches, then check a distinct hedge or fish-passage choice. **Both, after development review.** | Keep its French ID and current save; copy any different river reach or deal. |
| `oyster_reef` · Oyster reef | Shell, stocked oysters and wild settlement are different steps. | The review did not simulate it; its distinctive survey chapter needs player feedback. Currents, salt and individual sites are missing. | Site it within a New York Harbor map; connect only checked water routes. **Both, after development review.** | Preserve its coastal-guide ID and old saves; a specific new reef/deck gets its own ID. |

The shared review also found six of nine patches could be won with the same generic recipe. It cannot say whether people found the recipes fun. The player's [walk notes](notes/2026-12-30-walk.md) propose creek, pond, meadow and corridor choices and a later coastal map; those are ideas to verify, not observed links or approval for this map.

## Named ideas without deck IDs

These are planned old-world nodes, not playable saves. **Campaign later** below is a research destination, not a decision to add a place to the archive. Every idea needs its own documented location, distinct choice and species before a deck or Skirmish game; none has a saved game under an idea ID to migrate. If made playable, use a new ID and leave all existing games and paths alone. Consult the linked [Pennsylvania sheets](sheets/pennsylvania.md), [French sheets](sheets/README.md) and [map drafts](maps.md) for sources and uncertainty.

| Named node | Candidate lesson and map; what still needs work | Fit |
|---|---|---|
| Upper Neshaminy | Dam removal on Neshaminy; completion, barriers and fish counts. | Campaign later |
| Neshaminy mouth | Tidal marsh on Neshaminy; find a job distinct from Tinicum. | Campaign later |
| Silver Lake and Delhaas Woods | Wet wood and corridor; trace drainage and treatment results. | Campaign later |
| Mussel river | Lower Schuylkill fish hosts and young mussels; local host and recruitment evidence missing. | Campaign later |
| Cramer Hill waterfront | Delaware landfill shoreline; local life, outcomes and distinct choice missing. | Campaign later |
| Washington Avenue Pier | Delaware intertidal edge; local life, outcomes and distinct choice missing. | Campaign later |
| Mountain brook | Cold brook and fish passage; post-removal fish counts missing. | Campaign later |
| Oyster reef | Same named idea as the `oyster_reef` development deck above, not a second patch. | Both via existing deck |
| Pine Barrens | Fire and open ground; source the effect and pick a site. | Campaign later |
| Loire and Cher | Sandbanks and nesting birds; choose a reach and check response and local life. | Campaign later |
| Nord–Pas-de-Calais | Spoil heap; choose a river and check timing of vegetation change. | Campaign later |
| Sologne and Tronçais | Ponds and old forest are separate questions; check drainage and local life. | Campaign later |
| Chartreuse | Old trees and dead wood; identify the forest's river and local species. | Campaign later |
| Bay of Arcachon | Tidal bay and Graveyron; check measured response and species. | Campaign later |
| Les Landes | Pine and birch near Sore; check drainage and local wildlife. | Campaign later |
| Vercors | Young forest and old-tree habitat; check river, species and long-term response. | Campaign later |
| Écrins | Alpine grazing and wetland; check river, local species and response. | Campaign later |
| Basque Country | Grazing and gorse; pick a catchment and check animals. | Campaign later |
| Marshes of the Adour | Flood meadow and fish spawning; check fish counts and water connection. | Campaign later |
| Camargue | Salt ponds and the Rhône delta; research the particular site and trade-off. | Campaign later |

## Decisions for the player

1. After the starting level, should the next campaign map follow the three Pennypack reaches above? Recommendation: yes, after boundaries and a water effect are checked.
2. Should the invented Meadow and Beaver pond remain Skirmish-only until their routes are established? Recommendation: yes; do not invent a physical connection.
3. Should the next map after Pennypack be the Delaware at Philadelphia, with Tinicum, before the Élorn? Recommendation: yes, once at least three distinct connected patches have evidence.

No player decision here authorizes changing old saves or implementing a rule. The reviewer can split the research and replay work into later tasks.
