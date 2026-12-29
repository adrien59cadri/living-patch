# Mossy Earth field notes for LivingPatch

**The most useful distinction for Play is between making a place suitable, seeing a species arrive and seeing it reproduce.** A player can finish the work on a pond without knowing whether newts will breed there. The same distinction helps Explore explain why a species belongs in a regional guide but may be absent from a particular patch.

## Scope and evidence

The [project directory](https://www.mossy.earth/projects) in December 2026 listed **75 projects**. Its status fields marked 29 in progress, 13 in post-project monitoring and 33 done. Its overlapping habitat tags included 30 forest, 26 freshwater, 10 grassland, eight marine, eight coastal and four dryland projects. These counts describe the directory, not the number of successful restorations.

The review followed the directory into 57 standalone projects, 13 projects across four Wilder hubs and five entries on the [Innovation Programme](https://www.mossy.earth/science/innovation-programme) page. It included 22 distinct project updates, hub timelines and the 17 membership reports linked below. The examples here prioritize mechanisms that existing LivingPatch decks can represent. Older links sometimes broke or duplicated newer routes. One legacy ranger-salaries link remained unavailable. No directory entry depended on it.

Under the [knowledge base grades](README.md#grades), treat first-hand field observations as **C**. Proposals and expected benefits are leads only. Even a quantified comparison on a project page needs a study or agency source before it can set a game parameter. A sighting overseas cannot establish a Pennsylvania or French occurrence.

## Three scenarios worth testing first

### 1. Élorn valley — fish passage and spawning habitat

The [River Chew project](https://www.mossy.earth/projects/spawning-tributary-restoration) in England describes two separate obstacles. Weirs can prevent access to spawning reaches. Sediment from the banks can cover the gravel even where fish can swim through. The team reports a March 2026 survey of spawning nests, invertebrates and river condition. The [management plan, p. 4](https://mossyearth.cdn.prismic.io/mossyearth/7ec9d377-06f6-400f-abfd-f26e014f9893_River+Chew+Spawning+Tributary+Restoration+Management+Plan.docx.pdf#page=4) calls for repeated corridor surveys and volunteer monitoring. The [final report](#what-they-published) has numbers for insects and mud, not for spawning.

**Game proposal.** Let fish pass an opened barrier. In a reach vulnerable to runoff, use the existing hedge and clean-gravel rules to decide whether the next generation can establish. Show the player which condition is missing. Test four cases by crossing open or blocked passage with clean or silted gravel. Count locally produced young separately from arrivals. Keep this a scenario test until there is local evidence for the species and river.

**Catalog check.** The Élorn deck already includes Atlantic salmon, brown trout and freshwater pearl mussel. The catalog records the mussel's dependence on a fish host through `shelters_in`. The [Scottish pearl mussel survey](https://www.mossy.earth/projects/freshwater-pearl-mussels) illustrates the limits of detection. DNA carried downstream can reveal presence upstream without locating the mussel bed. Avoid automatically adding mussels to a patch just because a host fish arrives.

### 2. Beaver pond — what happened after digging?

In [Shropshire's pond update](https://www.mossy.earth/projects/great-crested-newt-pond-restoration/restoring-ponds), the pond grew from 25 to 80 m², became deeper and had better water quality. The team's habitat suitability index rose from 0.26 to 0.68. Frogs and toads were reported spawning. The update did not confirm great crested newt breeding. The [management plan, p. 2](https://mossyearth.cdn.prismic.io/mossyearth/Zkyj-yol0Zci9UiX_RewildingmanagementplanShropshirePond.docx.pdf#page=2) also identifies introduced fish and fragmented land around the pond as threats.

**Game proposal.** In Let them come, give immediate feedback for restoring water and a separate milestone for a resident population that breeds. Use the nearby list to explain why the animal has yet to arrive. Test a suitable pond with no source population and a connected pond that dries before reproduction. Neither should earn a breeding milestone. This also gives the map a trade-off. A passage useful to migratory fish may be unsuitable for an isolated amphibian breeding pond.

**Catalog check.** `amphibian_great-crested-newt` is in the catalog. The Élorn deck uses `amphibian_palmate-newt`. Keep the names distinct and check local records before selecting a target for either region. The English suitability score cannot supply a Pennsylvania threshold.

### 3. Meadow and Tinicum — what fills the gap?

The [Slovak flooded-forest update](https://www.mossy.earth/projects/restoring-wetlands/monitoring-2025) reports four plots. In **one** plot invasive cover fell from nearly 100% in 2020 to 20% in 2025, and in the other three giant goldenrod strongly declined or nearly disappeared. In two plots another introduced aster began occupying space left by giant goldenrod. Flooding and vegetation management both changed. The report cannot separate their effects.

**Game proposal.** Compare pulling weeds alone with pulling and establishing suitable native cover. In a later campaign visit, check what occupies the opening. Use an invader already supported by that deck and a plausible source of arrival. Preserve the lasting benefit of volunteers. A new threat should come from a visible ecological condition.

**Catalog check.** The Slovak report names *Solidago gigantea* and *Symphyotrichum lanceolatum*. Neither is interchangeable with the catalog's broad `plant_goldenrod` or its New England aster. Keep ecological status regional. Never assign a genus an invasive label from this observation.

## Other lessons for existing mechanics

| Field example | What to try in LivingPatch | Evidence boundary |
|---|---|---|
| [Glassie Farm, Scotland](https://www.mossy.earth/projects/riparian-restoration-glassie-farm/riparian-restoration-glassie-farmupdate-june-2024) reports storm damage and reinforced reconstruction of artificial dams. [Upper Poudre, Colorado](https://www.mossy.earth/projects/reviving-the-upper-poudre-watershed) combines structures, riparian planting and livestock exclusion. | Start a campaign mission **after** a washout. Let players rebuild and establish woody cover for a longer-term solution. | An artificial structure and a maintained beaver dam behave differently. Keep the existing promise that a purchased long-game dam lasts. |
| [Wet sedge meadow monitoring](https://www.mossy.earth/projects/restoring-wet-sedge-meadows/insect-monitoring-2025) found a moss carder bee and reported two to three times as many pollinators as in an adjacent field. [Butterfly habitat work](https://www.mossy.earth/projects/restoring-rare-butterfly-habitats) targets larval host plants. | Give the Meadow a goal that keeps a larval host through mowing. Show the difference between feeding an adult and raising young on a plant. | The neighboring field is a comparison, not a before-and-after estimate. Verify a named plant and insect pair before adding `raises_young_on`. |
| [Wilder Mira nursery](https://www.mossy.earth/projects/wilder-mira?subproject=native-plant-nursery) identifies common alder and narrow-leaved ash. [Saving endemic fish](https://www.mossy.earth/projects/wilder-mira?subproject=saving-endemic-fish) describes water withdrawal alongside invasive species and pollution. | Match nursery stock to the receiving habitat. A connected stream can still lack water in a dry year. | *Alnus glutinosa* matches the Élorn alder. Portugal's *Fraxinus angustifolia* differs from the deck's *F. excelsior*. Match Latin names before reusing records. |
| [Scotland's forest fungi trial](https://www.mossy.earth/projects/restoring-forest-fungi) proposes splitting 150 downy birches between inoculated and comparison groups. [Aspen fieldwork](https://www.mossy.earth/projects/restoring-aspen/aspen-fieldwork-2026) describes nursery expansion and sourcing across seed zones. | In Backyard wood, compare sapling establishment at similar light levels. In slower games show when nursery stock will be ready. | A trial design supplies a comparison to run. It gives no measured growth bonus for these trees. |
| [Yasuní canopy bridges](https://www.mossy.earth/projects/wilder-yasuni?subproject=rope-canopy-bridges) test different crossings. [Wilder Firths](https://www.mossy.earth/projects/wilder-firths?subproject=seagrass-baseline-planting-trials) surveys site conditions before planting. [Wilder Reefs](https://www.mossy.earth/projects/wilder-reefs) targets damaged rubble areas. | Show which animals can use each map connection. Before restoration, record the starting condition so the final story can compare it with the result. | Transfer the questions about access and baseline conditions. Keep marine and tropical species out of the current decks. |

### A missing sighting can change the story

In the [Cromarty seagrass trial, PDF p. 25](https://mossyearth.cdn.prismic.io/mossyearth/aSCPT2GnmrmGqH_H_CromartySeascape_SeagrassRestorationTrialsFinalReport.pdf#page=25), observers could see no unsupported transplants at either site two weeks after planting. A later visit found two shoots at Clachnaharry West. Most plants may still have been lost. For the Life List, show **last observed** and preserve older records when a species goes unseen. For a monitoring mission, let players revisit a site before declaring a loss.

## What they published

From their [list of publications](https://www.mossy.earth/science/open-rewilding), read in December 2026 in the copies on their own site.

| Paper | Who | What it found | Use for us |
|---|---|---|---|
| Final report on two brooks of the River Chew, England, 2026 [[K197](sources.md)] | Bristol Avon Rivers Trust, paid by Mossy Earth | Brushwood banks and wood in the water. Families of insects and other small animals that count for the score went from 13 to 22 in one brook and from 17 to 21 in the other, in two years. One sample a year in each, and no brook left alone to compare. Two fish nests in winter 2024–25, and floods stopped the next count | **The best one for the Élorn and the Pennypack.** Mud and insects answer in a year or two. Nothing yet on fish |
| Tree seedlings on hard crusted soil, Benin, 2026, not yet reviewed by peers [[K198](sources.md)] | University in Kétou, with Tiago de Zoeten | 180 round pits against 180 half-moon banks, 18 months. More seedlings lived in the half-moons, and one kind died in both | How a hollow that holds rain helps a planting, for the worn-out field |
| Seeds of five trees from the same land, 2026 [[K199](sources.md)] | The same team | Soaking for three days raised sprouting of three kinds, for example from 25% to 45%. Two kinds needed none | Little |
| Giant land snails of São Tomé and Príncipe, 2026 [[K200](sources.md)] | University of Lisbon and others. Mossy Earth helped to pay | 65 snails: the smaller island holds 20 of the 22 genetic types | An example of a species that is safe only if several places are |
| How funders can ask for tests, 2026 [[K201](sources.md)] | 25 funders and researchers with Cambridge, with Tiago de Zoeten | Eleven ways to build a test into a project | None in the game |

**Their biologists.** The [team page](https://www.mossy.earth/about-us) names Tiago de Zoeten (head of rewilding strategy, author of three of these papers), João Rodrigues, Chloë Strevens and Matt Fynes among others. João Rodrigues took the pictures for a student's thesis on counting cliff plants with a drone. We found no paper with the others as authors, and did not search each name.

## How to test the ideas

Start with the Élorn case. It uses fish, gravel and hedges already in the deck. Keep the proposed barrier hypothetical until a local source identifies a real obstruction. Compare the same starting patch and moves across the four cases, then repeat across seeds. Track arrivals, turns with suitable gravel and locally born young. If every outcome improves just by opening the channel, the habitat decision has no effect.

For a campaign debrief, record the original condition, work completed and what changed on a later visit. Mark a species as unobserved when a survey is missing. Keep simulated observations out of the player's Life List. In Explore, show the field source separately from any simplified game rule.

## What the membership reports add

The quarterly reports describe funding decisions. Their opening summaries give the amounts below for rewilding or impact, rounded to the nearest pound. They do not measure habitat restored or give the cost of an individual game action.

- [Q3 2022, p. 7][early] distinguishes quarterly spending from income. For a campaign, let unspent effort carry forward and show what was actually completed.
- [Q1 2026, p. 4][staff] separates project work and management. [Q3 2026, p. 3][van] describes funding transport for volunteers in Portugal. A useful People branch could unlock shared travel for a trained crew. Track visits made and invasive plants removed separately.
- [Q2 2026, p. 6][change] explains a change from spreading annual and gift contributions over time to allocating them in the quarter received. Q3 also separates targeted contributions from membership funds. Avoid treating the series as a consistent measure of field effort. The Q3 membership paragraph refers to April–June, so its member growth is excluded here.

| Report and source PDF | Headline rewilding allocation |
|---|---:|
| [2022 Q3](https://prismic-io.s3.amazonaws.com/mossyearth/6ceeedf0-2fb3-4c3f-bcba-87444114f254_Mossy+Earth+Q3+2022+Report.pdf) | £140,010 |
| [2022 Q4](https://prismic-io.s3.amazonaws.com/mossyearth/243039ce-17bb-4a5a-9909-030870f79d75_Mossy+Earth+Q4+2022+Report.pdf) | £196,064 |
| [2023 Q1](https://prismic-io.s3.amazonaws.com/mossyearth/79384954-1864-43c4-b84b-ef5da973e600_Mossy+Earth+Membership+Report+Q1+2023.pdf) | £216,197 |
| [2023 Q2](https://prismic-io.s3.amazonaws.com/mossyearth/7ee48b38-eb2e-4381-98ae-16c12998ef85_Mossy+Earth+membership+report+Q2+2023.pdf) | £246,833 |
| [2023 Q3](https://prismic-io.s3.amazonaws.com/mossyearth/2781febf-315e-4f3e-9f31-dfe6fa3d81f6_Mossy+Earth+Q3+2023+Membership+Report.pdf) | £283,931 |
| [2023 Q4](https://prismic-io.s3.amazonaws.com/mossyearth/c65a4220-1e48-4f8e-a8e6-6c027c3c2d51_Mossy+Earth+Membership+Report+Q4+2023.pdf) | £332,220 |
| [2024 Q1](https://mossyearth.cdn.prismic.io/mossyearth/ZkTUGyol0Zci9K_u_MembershipQuarterlyReportQ12024.pdf) | £299,405 |
| [2024 Q2](https://mossyearth.cdn.prismic.io/mossyearth/ZtriV7zzk9ZrXGEL_MembershipQuarterlyReportQ22024.pdf) | £323,333 |
| [2024 Q3](https://mossyearth.cdn.prismic.io/mossyearth/Z1hU3ZbqstJ98Q7Y_MossyEarthMembershipReportQ32024.pdf) | £364,757 |
| [2024 Q4](https://mossyearth.cdn.prismic.io/mossyearth/Z7XXtJ7c43Q3f937_MossyEarthMembershipReportQ42024.pdf) | £385,566 |
| [2025 Q1](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2025_Q1.pdf) | £353,520 |
| [2025 Q2](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2025_Q2.pdf) | £369,230 |
| [2025 Q3](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2025_Q3.pdf) | £382,575 |
| [2025 Q4](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2025_Q4.pdf) | £454,257 |
| [2026 Q1](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q1.pdf) | £408,420 |
| [2026 Q2](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q2.pdf) | £440,821 |
| [2026 Q3](https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q3.pdf) | £450,891 |

[early]: https://prismic-io.s3.amazonaws.com/mossyearth/6ceeedf0-2fb3-4c3f-bcba-87444114f254_Mossy+Earth+Q3+2022+Report.pdf#page=7
[staff]: https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q1.pdf#page=4
[van]: https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q3.pdf#page=3
[change]: https://www.mossy.earth/membership-reports/MossyEarthMembershipReport-2026_Q2.pdf#page=6
