# Water in every patch

**Built in [#194](https://github.com/adrien59cadri/living-patch/pull/194), with the [changes below](#changes-from-the-review).** Start with **new Long and Let them come games** under a new rules number. Leave daily games alone until both modes have been played. Replay every earlier save with its original rules, including the weather trial. Retire the trial switch for new starts. The [earlier pond experiments](#water-at-the-beaver-pond) below explain the trade-offs. The separate overflow pond stays deferred.

## Changes from the review

These win over the text that follows. [Balance decision for rules 23](https://github.com/adrien59cadri/living-patch/pull/194) — meadow and old field now hold three. An announced drought lasts the base storage limit in Long and one fewer turn in Let them come. The dry year keeps the alternating pattern below. The original test table uses the earlier capacities.

1. **A dry year is not six dry turns.** With the table below, six in a row empty every land, and even a full pond with beavers ends as a meadow. Today a dry year leaves a wet meadow, and four beavers hold the pond. So a dry year is dry, steady, dry, steady, dry, steady. A full pond then ends at 1 without beavers
2. **Beavers slow the loss.** With four builders, the pond skips the air demand of the first dry turn and of every second one after it. In a dry year a full pond then stays at 3. In a rare run of six dry turns it falls to 1, so they do not hold back everything
3. **A tidal marsh does not dry out.** The tide returns whatever the weather is, so Tinicum never falls below 2. Its trouble stays the flood
4. **An empty soil gives a warning first.** The first turn at zero stops growth, as planned. The second turn in a row does what a drought does today to the same plants, and what protects them now still does. Otherwise dry woods would have nothing to fear
5. **A dug hollow holds 2 units and empties last**, after the soil around it. With one unit, a single dry turn would take every pond species
6. **One picture.** Draw the box with the look of today's pond picture: water in blue, arrows with numbers, and the sentence. The sum in digits goes under "How this works"
7. **Check two rows of the table.** For the creek and the hedges, normal starts at 1, so "below normal" and "empty" must be equal. They say 809 and 564. A second count gave 796 for the creek, both times

Also report how often the box **changes what a good player does** in each land. If the woods are nearly always full, say so. Then their numbers need work, not the picture.

## Read the box

One unit is a game counter. A turn covers a spell of weather. These are design values. The [University of Minnesota](https://extension.umn.edu/natural-resources/conservation/agricultural-soil-and-water/soil-properties) explains how soil pores and texture affect storage and drainage. [USGS](https://www.usgs.gov/water-science-school/science/evapotranspiration-and-water-cycle?page=1) combines evaporation and plants’ water use as evapotranspiration. The [pond sources](#what-the-evidence-allows) support upstream flow, leaks, repairs and managed outlets. [NOAA](https://oceanservice.noaa.gov/facts/saltmarsh.html) illustrates tidal flooding and drainage in salt marshes. Use just that exchange for Tinicum, a **freshwater** tidal marsh in the base pack. No salinity assumption. None of these sources assigns a capacity, rate or threshold to a deck.

| Weather | Rain from above | Demand to air | Extra runoff from uphill on connected land |
|---|---:|---:|---:|
| Rain | 2 | 0 | 1 |
| Steady | 1 | 1 | 0 |
| Dry | 0 | 1 | 0 |

| Land | Left input in addition to rain | Storage | Start / limit | Normal at end | Reserved out |
|---|---|---|---|---|---|
| Woods | 0 | Wood soil | 2 / 3 | 1–3 | 0 |
| Meadow | 0 | Meadow soil | 2 / 2 | 1–2 | 0 |
| Creek | 1 + runoff | Creek | 2 / 3 | 1–3 | 1 downstream |
| Marsh | 2 + runoff | Wet hollows | 3 / 3 | 2–3 | 2 ebb |
| Old field | 0 | Meadow soil | 1 / 2 | 1–2 | 0 |
| Shady woods | 0 | Deep soil | 3 / 4 | 1–4 | 0 |
| Hedges and stream | 1 + runoff | Stream | 2 / 3 | 1–3 | 1 downstream |
| Beaver pond | Runoff | Basin behind crest | 4 / 4 | 3–4 | 0 |

The marsh row is for a tidal site. Omit both tidal terms at inland sites. Show the high stage before ebb even on a dry turn. Through-flow stays in the stream even when its banks are dry. Later, replace the runoff input with upstream discharge where connected. Never count both.

## Resolve once per turn

1. Show wear and the next two spells using the existing independent weather stream. Preview the current spell, first with automatic builder work, then with each proposed action included before payment. Recompute after each choice. Keep the chosen outlet open through repairs.
2. Add stored water, rain and left input. Set aside reserved out. Subtract air demand up to the water remaining. The rest is available to store.
3. Limit = crest or soil capacity minus damage, capped by the outlet. Split excess into leakage (above damaged height up to crest), controlled release (above outlet up to damaged height) and spill (above crest). **Out = reserved + those three. Next = stored + rain + left − air − out.** Damage already lowers the limit. Never subtract it again.
4. Apply habitat fit once, before next turn’s offers. Show losses before confirming End turn. Record the resulting water alongside the matching counts in Graphs, with the local names below. Forecast, undo and replay use the same step.

![Dry woods use the last stored unit](../water-woods.svg)
![A full pond spills three](../water-pond.svg)
![A leak lowers the usable crest by one](../water-leak.svg)
![A creek passes one and spills two](../water-creek.svg)

## Replace the overlapping rules

- **Local fit.** Keep existing land eligibility. A full soil store still means woods or grassland. At zero suppress one turn of moisture-dependent plant growth, with drought-tolerant plants exempt. Creek banks follow soil, stream residents retain flow. Tidal residents keep their habitat through ebb. Use the existing [fitAt](../../app/src/lib/water.ts) matrix only for standing-water habitat. Pond storage 0, 1, 2, 3–4 means Meadow, Wet meadow, Marsh and Pond respectively. The fourth unit replaces the trial’s free first dry turn. It must refill. Keep edge and running-water exceptions.
- **Events.** Replace drought and dry year with announced dry spells (two and six turns). Replace flood with a rain turn and two extra incoming units. Show flooded banks when spill reaches two on stream land. Apply the existing vulnerable-plant check there once, honoring living banks. Keep ordinary spill harmless elsewhere. Replace dam break with one visible point of damage before work. Weather checks still count toward chapters. Retire direct drops, forced refill, extra growth penalties and automatic beaver water gains. Keep unrelated blight and runoff checks.
- **Work.** Remove Raise the water. On streams, dam adds one temporary bank-storage slot for the existing timer. Expiry spills excess. Dig a pond adds one empty hollow slot to soil, enabling pond cards only while that slot is filled. For that hollow alone use the pond fit, leaving the surrounding soil unchanged. Drain lowers the target by one until closed. Outlet caps storage at two. Mend removes one leak, build restores one lost crest step up to four. Wear follows the trial (leak first, then lower crest, minimum usable height one). Four builders repair every third turn as in the trial. Hedges or existing drought protection retain one unit by reducing air demand once during the spell. Display the adjusted number. Each intervention changes one term, with no second protection roll.

## Matched weather test outside the game

Python 3, one Random(seed) per run for seeds 0 through 999, reset for each row. Take 24 successive randrange(100) draws. Below 40 means rain, 40–81 steady, otherwise dry. Apply steps 2–3 with the table above. No jobs, events, wear or builders. The last row starts full at four with a persistent one-unit leak. Counts are **turns out of 24,000**. Empty is included in low. Spill here counts turns with any excess including leaks.

| Land | Below normal | Empty | Excess |
|---|---:|---:|---:|
| Woods | 840 | 840 | 8,473 |
| Meadow | 2,134 | 2,134 | 8,736 |
| Creek | 796 | 796 | 9,253 |
| Marsh | 2,134 | 621 | 9,321 |
| Old field | 2,647 | 2,647 | 8,538 |
| Shady woods | 267 | 267 | 8,407 |
| Hedges and stream | 796 | 796 | 9,253 |
| Beaver pond | 2,166 | 197 | 9,318 |
| Pond with leak | 6,917 | 594 | 9,757 |

The [trial comparison](https://github.com/adrien59cadri/living-patch/pull/175) saw losses rise from 113 to 134 in Let them come (+19%) and 43 to 91 in Long (+112%). This test measures exposure only. I expect smaller increases with a sound pond because a single dry turn from full keeps pond fit. Long still risks repeated losses, especially in a six-turn drought. A persistent leak more than triples time below normal. Mend **before** rain, close the outlet, and delay open-water species if the preview crosses below Marsh. A full pond cannot survive six dry turns intact by repairs alone. Offer shore plants and show which residents will leave. In woods and fields expect slower growth before outright losses.

Before shipping, compare losses per land and mode on matched deals and equal turns with the same player policy. Include an idle run and a forecast-aware run. Stop for review above a quarter more losses in any land, or any increase from zero. Check old fixed games unchanged. The reviewer should first check the local fit boundaries, especially the six-turn drought and the price of losing a hollow.

---

## Water at the Beaver pond

**Prototype C first.** Show the height of the dam and the water separately. Repair before a dry spell to hold water longer. Raising the dam cannot create rain. A player can still choose a wet meadow. This is a design experiment, with no change to the game.

## What moves today

- [water.ts](../../app/src/lib/water.ts) gives Meadow 0, Wet meadow 1, Marsh 2 and Pond 3. Wetland rating, habitat and form give full, reduced or no fit. A creek still runs at zero.
- buildBoard in [deal.ts](../../app/src/lib/deal.ts), priceOf in [prices.ts](../../app/src/lib/prices.ts) and play in [game.ts](../../app/src/lib/game.ts). Behind a dam, start at 3 unless the start says otherwise. In long play outside the dry event and its refill, with fewer than four builders, Raise the water costs 10 and Let some out costs 3. Both move one step immediately within bounds. The separate temporary creek dam has its own timer.
- At a dam break, protection or enough builders hold it (one in lasting play, otherwise four). An unprotected pond drops to 1 and other wet states to 0. A dry year instead records the current height. For six turns only water plants grow. At elapsed turns 3 and 6 water drops one unless four builders hold it. Rain adds one every two turns after that until the recorded height is met. After setbacks and dry processing, four builders raise water one every third turn outside active drought. That can overlap refill.
- Each setWater removes residents that cannot stay, reorders the deck toward newly suitable cards and refreshes blocked choices in lasting games. [Land.tsx](../../app/src/components/game/Land.tsx) shows a named habitat, icon, builder count and maintenance message, legal actions, possible losses on draining, setback warning and drought progress. News announces level changes. There is no separate capacity or water budget.

## What the evidence allows

- [US restoration guidebook](https://www.fws.gov/sites/default/files/documents/The-Beaver-Restoration-Guidebook-v2.02.pdf) (C, PDF pp. 99, 101–104). Human-built analogues can initially pass water through woven material. Monitoring and repair depend on project aims, flow paths and whether beavers take over. A structure can need extension or fail. Treat maintenance as recurring.
- [Montana technical bulletin](https://fwp.mt.gov/binaries/content/assets/fwp/conservation/land-owner-wildlife-resources/tech-bulletin_no-5_lowres.pdf#page=7) (C, PDF p. 7). A pond leveler uses a pipe for controlled outflow through an intact dam. A visible notch can attract repair. Offer a managed outlet for a deliberate lower target, distinct from a breach.
- [Hydrology review](https://onlinelibrary.wiley.com/doi/full/10.1002/wat2.1494) (A, hydrology sections) and guidebook PDF pp. 17, 20 (model comparison). Storage can delay storm runoff and sustain flow during drought. A leaky barrier retains less. Rainfall upstream, previous storage, infiltration and downstream discharge all matter. Neither every shower raising the level nor a sound dam preventing drought follows. Use **net wet or dry spells**, with a forecast. No season calendar. Every probability and step below is invented.

## Three choices

All start full. Each turn show now and the next two spells, apply wear, let builders work, accept one crew job, then resolve weather and spill. Recompute habitat once after resolution. Preview any species at risk before confirmation.

1. **A · immediate work.** Keep today's direct raise and drain. Add forecast, a step lost on damage and a step gained or lost with wet or dry weather. Easy to explain but a crew can still summon water.
2. **B · height limit.** The requested idea. Start with capacity 3. Wear lowers usable height one, minimum 1 in the experiment. A repair recovers one step, building higher restores missing height up to 3. A notch lowers it. Builders improve it automatically. After rain +1, dry −1 or neutral 0, spill everything above capacity. No refill without water. Repeated dry turns can overwhelm even a prepared player.
3. **C · brief reserve.** As B, but at capacity 3 ignore the first dry step in each continuous dry spell. Subsequent dry turns still draw down. Model a managed outlet as a lower spill target until closed. Let builders repair damage without overriding that target. During waits, plant the exposed edge, protect the next refuge or repair before the next shower. Show time to the next known wet turn, or “no rain in view”.

## Throwaway test

Python Random seeds 0–1999, 24 turns each. Draw 26 independent spells with choices([wet, steady, dry], weights=[40,35,25]), then 24 wear rolls below 0.18. Same draws throughout. With builders, add one every third turn before work. Six jobs per run. A job raises water in A, usable height in B/C, only when below 3. Late acts below marsh. Planning also acts in rain or if dry appears now or within two turns. No elective releases. Record a loss if any turn ends at 0. Wait counts end turns below usable capacity (3 in A), even if other work is possible.

| Rules | Builders | Late loss | Planned loss | Mean wait turns late → planned | Jobs late → planned |
|---|---|---:|---:|---:|---:|
| A | No | 19.1% | 40.0% | 11.14 → 10.86 | 4.13 → 5.90 |
| A | Yes | 5.6% | 7.2% | 9.20 → 8.07 | 2.11 → 5.08 |
| B | No | 79.5% | 51.6% | 13.13 → 11.85 | 3.72 → 4.08 |
| B | Yes | 64.2% | 50.1% | 12.95 → 12.06 | 1.21 → 2.57 |
| C | No | 57.8% | 10.3% | 9.52 → 3.42 | 3.64 → 4.06 |
| C | Yes | 25.9% | 7.0% | 6.86 → 3.37 | 0.79 → 2.51 |

In A, early work exhausts the budget. In C, planning keeps the reserve available but uses more jobs. These are policies with different spending, without food webs, effort income, outlet choices or animal losses. Check equal spending and test deliberately lowering water before choosing balance.

## One card at 360 px

Use one of these states at a time. Each block is a static text alternative too. Filled cells show water, dots spare room and crosses unavailable height. The forecast arrow names the next state after End without work.

```text
Pond          [###] 3/3
Now wet       Next dry, dry
Sound         → full, spill
Reserve ready

Marsh         [##x] 2/2
Now dry       Next wet, steady
Small leak    ↓ wet meadow
Mend to hold this turn

Wet meadow    [#xx] 1/1
Now wet       Next wet, dry
Large leak    → spill at 1
Mend to catch rain

Meadow        [..x] 0/2
Now wet       Next steady, wet
Small leak    ↑ wet meadow
Creek still flowing
```

In the marsh example this is the first dry turn. Announce both height and limit in words and expose the forecast after each proposed action. Never depend on animation.

## Boundaries and decisions

- Keep daily patches and existing saves on current behavior. Future long and wild starts need a new LONG_RULES version, deterministic weather from a separate seed stream, recorded work and matching forecast, replay and undo tests. Replace overlapping dry and break events in the new model.
- The creek could reuse wear and maintenance while keeping through-flow. Tinicum needs tidal exchange before assuming a rain-fed limit. For the Loire, show a flood pulse exposing or drowning sandbars, without a player-built height limit. Check [the Loire research](../knowledge/france.md#spring-on-the-middle-loire-and-lower-cher).
- Decide whether the reserve is understandable, whether a lower target should persist, and whether waiting about three turns across 24 feels active. Test these with players before committing to C.

## Stored water for a dry year

Start with connected wet ground and beaver backwaters at the pond or along Pennypack, where surplus can spread onto a floodplain. The [review](https://onlinelibrary.wiley.com/doi/full/10.1002/wat2.1494) supports storage and delayed release. A vernal pool naturally dries and should keep that cycle. Do not treat it as an irrigation tank. For an isolated garden, test a separate rain-fed basin only where runoff can reach it. Leave tidal Tinicum and dry upland patches out until the supply path is clear.

In C, offer a side pond or reconnected hollow for three of six jobs before play. It starts empty. Each wet turn at capacity adds one overflow token up to two. After the dam's first dry-turn protection, automatically spend one per remaining dry step while water remains. Show “Stored 1 of 2 · next dry step covered”. This transfers water to the ground, never raises the main dam and cannot resurrect a dry pond. The passive one-turn buffer stores no spendable tokens.

In the [current rules](../../app/src/lib/game.ts), Dig a pond adds habitat, temporary wet ground softens ordinary drought, and hedges can prevent drought in hedgerows. Preserve those effects. Offer storage as a separate use of overflow, with no charge when an existing protection already prevented loss. Unlike the [earlier proposal](../archive/seasons-plan.md), never cancel the whole drought.

Repeat C with planning and no builders. In 2,000 paired runs, forcing turns 13–16 dry gave 2,000 losses without storage and 960 with it. Four consecutive dry turns exhaust even a full unassisted pond by construction. Under the original weather, losses were 207 versus 195. Storage saved 115 runs but **cost 103** that otherwise survived because fewer repairs were affordable. Test price and overflow visibility before offering it. The model assumes a hydraulic connection and does not establish how many real ponds have one.

## Meadow drought decision (task 51)

**Keep the clearer warning. Test a short establishment period with players before changing any rule.** Rules 24 check habitat, not wetland rating, for deaths. A second consecutive empty turn can remove wet-ground specialists. None of the Meadow's 43 plants qualifies. Empty soil still suppresses positive growth for plants other than dry-ground and pond plants. Protection saves the first evaporation of each announced drought.

### What might change near Philadelphia?

[Penn State on native meadows](https://extension.psu.edu/roadside-guide-to-clean-water-native-meadows) describes grass and flower habitat for butterflies. Established [bluestems](https://extension.psu.edu/add-grasses-to-your-landscape-with-big-bluestem-and-little-bluestem) tolerate drought with deep roots. Even with native plants, "a new planting must be watered until it is established" ([Penn State](https://extension.psu.edu/native-groundcovers-can-solve-tough-challenges-in-the-landscape)). In a [rain exclusion experiment](https://pubmed.ncbi.nlm.nih.gov/29652102/) (abstract read), two of three flowers held nectar less often, the third had fewer flowers, and every plant mix flowered less. That grassland experiment supports a possible food shortage. It does not measure Philadelphia bee mortality. The quantities below are design probes only.

### Matched trials

Care, usual pace, long-p3100 through long-p3147 per mode, 50 turns through chapter breaks. Buy the named protection before other work as soon as legal and affordable in purchase runs. In separate temporary trials on the first empty turn of each spell, reduce by one individual, never below one, after normal play. Count a grass or wildflower planted this turn or the preceding two for **young**. For **flowers**, use bees with a resident wildflower food link as a coarse proxy for reduced recruitment. No purchase in those trials. Means in each cell are Long / Let them come.

| Meadow | Empty turns | Individuals removed by probe | Total species losses | Species at 50 |
|---|---|---|---|---|
| Current | 7.44 / 4.40 | — | 4.02 / 11.92 | 81.96 / 78.83 |
| Buy protection | 4.38 / 2.81 | — | 4.98 / 14.75 | 76.90 / 74.40 |
| Young | 7.44 / 4.40 | 1.00 / 2.15 | 3.88 / 11.92 | 82.15 / 78.81 |
| Flowers | 7.44 / 4.40 | 5.15 / 3.23 | 4.02 / 11.92 | 81.96 / 78.92 |

Spending early also changes which cards care can afford. The flower probe touches more individuals but a food link cannot tell us when flowers bloom. Prefer a visible rooting period and a choice to delay planting or mulch. Neither experiment yet justifies a lasting change. If approved, use a new rules number for new games only and test existing codes unchanged.

### Other warnings

Same 48 deals per place and mode, Pennypack split by land (21 woods, 14 meadow, 13 creek). Count direct loss reasons separately from unrelated losses. A zero in these runs cannot establish impossibility.

- **Élorn.** All 96 baseline droughts had hedges. They stop first evaporation and exclude victims through plantsAtRisk. Earlier dry spells still matter. All 22 turns with drought deaths preceded the first announced drought. Even trying to buy protection, all 21 such turns preceded purchase. Only 16 Long and 10 Let them come games bought it. Mean drought losses changed from 0.42 to 0.42 and 0.33 to 0.29. Four gravel species can suffer runoff. Buying the strip reduced direct runoff losses from 0.08 / 0.06 to zero.
- **Flood.** Creek losses fell from 11.31 / 5.08 to zero with bank work. Tinicum also spilled at all 192 baseline floods, but had a living bank at 187 and no susceptible plant present at any before ending. Three deck plants meet the flood test. Payment showed no direct benefit in this sample. Show actual exposure before recommending work.
- **Blight** removed plants on every scheduled land in at least one mode. A mixed patch can lose numbers without losing a species. No paid shield.
- **Beaver pond.** A break wears the dam before work. A dry year changes six weather turns. Neither has a direct protect purchase or a reliable matching loss label. Inspect crest, leaks, level and habitat departures instead. **Reef** poor settlement blocks wild recruitment for a turn, meaningful only when recruits could otherwise come. Shell and surveys do not cancel it.
