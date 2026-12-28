# Water at the Beaver pond

**Prototype C first.** Show the height of the dam and the water separately. Repair before a dry spell to hold water longer. Raising the dam cannot create rain. A player can still choose a wet meadow. This is a design experiment, with no change to the game.

## What moves today

- [water.ts](../app/src/lib/water.ts) gives Meadow 0, Wet meadow 1, Marsh 2 and Pond 3. Wetland rating, habitat and form give full, reduced or no fit. A creek still runs at zero.
- [game.ts](../app/src/lib/game.ts), buildBoard, priceOf and play. Behind a dam, start at 3 unless the start says otherwise. In long play outside the dry event and its refill, with fewer than four builders, Raise the water costs 10 and Let some out costs 3. Both move one step immediately within bounds. The separate temporary creek dam has its own timer.
- At a dam break, protection or enough builders hold it (one in lasting play, otherwise four). An unprotected pond drops to 1 and other wet states to 0. A dry year instead records the current height. For six turns only water plants grow. At elapsed turns 3 and 6 water drops one unless four builders hold it. Rain adds one every two turns after that until the recorded height is met. After setbacks and dry processing, four builders raise water one every third turn outside active drought. That can overlap refill.
- Each setWater removes residents that cannot stay, reorders the deck toward newly suitable cards and refreshes blocked choices in lasting games. [Land.tsx](../app/src/components/game/Land.tsx) shows a named habitat, icon, builder count and maintenance message, legal actions, possible losses on draining, setback warning and drought progress. News announces level changes. There is no separate capacity or water budget.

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
- The creek could reuse wear and maintenance while keeping through-flow. Tinicum needs tidal exchange before assuming a rain-fed limit. For the Loire, show a flood pulse exposing or drowning sandbars, without a player-built height limit. Check [the Loire research](knowledge/france.md#spring-on-the-middle-loire-and-lower-cher).
- Decide whether the reserve is understandable, whether a lower target should persist, and whether waiting about three turns across 24 feels active. Test these with players before committing to C.

## Stored water for a dry year

Start with connected wet ground and beaver backwaters at the pond or along Pennypack, where surplus can spread onto a floodplain. The [review](https://onlinelibrary.wiley.com/doi/full/10.1002/wat2.1494) supports storage and delayed release. A vernal pool naturally dries and should keep that cycle. Do not treat it as an irrigation tank. For an isolated garden, test a separate rain-fed basin only where runoff can reach it. Leave tidal Tinicum and dry upland patches out until the supply path is clear.

In C, offer a side pond or reconnected hollow for three of six jobs before play. It starts empty. Each wet turn at capacity adds one overflow token up to two. After the dam's first dry-turn protection, automatically spend one per remaining dry step while water remains. Show “Stored 1 of 2 · next dry step covered”. This transfers water to the ground, never raises the main dam and cannot resurrect a dry pond. The passive one-turn buffer stores no spendable tokens.

In the [current rules](../app/src/lib/game.ts), Dig a pond adds habitat, temporary wet ground softens ordinary drought, and hedges can prevent drought in hedgerows. Preserve those effects. Offer storage as a separate use of overflow, with no charge when an existing protection already prevented loss. Unlike the [earlier proposal](seasons-plan.md), never cancel the whole drought.

Repeat C with planning and no builders. In 2,000 paired runs, forcing turns 13–16 dry gave 2,000 losses without storage and 960 with it. Four consecutive dry turns exhaust even a full unassisted pond by construction. Under the original weather, losses were 207 versus 195. Storage saved 115 runs but **cost 103** that otherwise survived because fewer repairs were affordable. Test price and overflow visibility before offering it. The model assumes a hydraulic connection and does not establish how many real ponds have one.
