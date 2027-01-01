# Different ways to fix a place

[Task 88](https://github.com/adrien59cadri/living-patch/pull/434). This is research and a baseline, not a game rule. Proposed help needs a source, a distinct trade-off and a paired trial before it can be built.

## What is known

The [Pennypack Trust](https://pennypacktrust.org/support/volunteer-opportunities-old/) organizes monthly vine-cutting days from October to April and a separate volunteer program caring for forest plots. Neither establishes the cost, the outcome of a single visit or permission to work independently.

At Pennypack's mouth, [Riverfront North](https://riverfrontnorth.org/trail-closures-at-pennypack-on-the-delaware/) describes designed rock vanes and native planting at a bank containing municipal waste. The 2024 account describes the planned intervention, not measured ecological recovery. Its contractors and equipment are a possible contrast with a volunteer day, not evidence that either is appropriate at another place. The [restoration work review](knowledge/restoration-work.md) identifies more options and missing costs.

## Existing strategies: baseline only

Expectation: without volunteer groups, the same simple player finishes fewer Meadow deals. At `89f7f18`, rules 24, base and France packs, `npm run --silent audit:ways` ran 24 seeds per place and policy for 60 turns, Let them come, in 20.7 seconds. A two-deal Beaver pond smoke run preceded it. The table counts games reaching the end of chapter 4; medians are species remaining at turn 60.

| Place | Early groups: finished / 24, median species | No groups: finished / 24, median species |
|---|---|---|
| Lower Pennypack | 22, 107 | 19, 97 |
| Tinicum | 22, 77 | 24, 80 |
| Beaver pond | 23, 93 | 22, 98 |
| Meadow | 24, 87 | 15, 76 |
| Backyard wood | 22, 95 | 12, 85 |
| Upper Pennypack | 24, 103 | 21, 101 |
| Pennypack mouth | 19, 88 | 17, 87 |

The Meadow result is consistent with the expectation for this bot and sample, not proof about people or all deals. These are matched seeds, not identical subsequent moves: changing work changes decisions and random streams. Pennypack mouth is in development. The audit also ran Élorn, outside this first-map table. Its late-turn affordable moves are not the same as work the bot actually chose.

## What the baseline player actually did

After adding move counts to the audit, a two-deal Meadow smoke test passed. At `bae5edc` with that instrumentation, the same command ran 24 seeds per place and policy for 60 turns, rules 25, Let them come, base and France packs, in 22.4 seconds. The table counts jobs actually chosen by the early-groups, hunting policy across its 24 games; it does not count cards or chapter transitions. The full command also prints the choices of the other seven policies. The new worn-out field is fictional and in development.

| Place | Jobs chosen, total over 24 games |
|---|---|
| Lower Pennypack | Invite volunteers 48; hunt 24; pull weeds 69; train crew 24; dig pond 24; nursery 24 |
| Tinicum | Invite volunteers 48; hunt 24; pull weeds 92; train crew 24; nursery 24 |
| Beaver pond | Invite volunteers 48; hunt 24; pull weeds 53; train crew 24; nursery 24 |
| Meadow | Invite volunteers 48; hunt 24; pull weeds 72; mow a third 87; train crew 24; yearly mowing 24; nursery 24 |
| Backyard wood | Invite volunteers 48; hunt 24; pull weeds 81; cut a tree 56; train crew 24; keep gaps open 24; nursery 24 |
| Upper Pennypack | Invite volunteers 48; hunt 24; pull weeds 48; train crew 24; dig pond 24; nursery 24 |
| Pennypack mouth | Invite volunteers 48; hunt 24; pull weeds 90; train crew 24; nursery 24 |
| Worn-out field | Invite volunteers 48; hunt 24; pull weeds 81; mow a third 107; train crew 24; yearly mowing 24; nursery 24 |

This is what the bot chose, not every job available or a recommendation for a person. Its no-groups policy still trains the weed crew: it only declines additional volunteer groups. The cards-only policy chose no jobs. These runs do not test proposed new help or establish which help is best.

## Job inventory by rule

This is the current long-game rule inventory for the eight Pennsylvania **proxy decks**, checked against `priceOf` and their dealt boards at rules 34. A place named below has the relevant board capability; a job can still require a later chapter, a species, enough effort or another move first. This is not a claim that every job was reached in the sampled games, nor a proposed campaign tool list. The action names in parentheses are the move IDs.

| Jobs | Places with the relevant capability and principal condition |
|---|---|
| Invite groups (`volunteer`), pull weeds (`pull`), train crew (`crew`), cull (`cull`), yearly hunt (`hunt`), fence a plant (`fence`), deer fence (`deer_fence`), nursery (`nursery`), choose what it raises (`raise`) | All eight have deer, invaders and chapters. The relevant deer, non-pest weed, browsed plant or chapter must be present; a crew or nursery cannot be trained twice. |
| Nest box (`box`) | All eight have species that can use boxes in the sampled deals; a suitable species must be present, on offer or nearby. |
| Protect from a setback (`protect`) | All eight were observed offering this in at least some games. It depends on the current setback, exposure and existing protection. |
| Dig pond (`pond`) | Lower and Upper Pennypack: after going on, with pond life available. The two marshes have pond species but their tidal profile excludes this action. |
| Build, mend, open outlet, close outlet and drain (`build`, `mend`, `outlet`, `close`, `drain`) | Beaver pond, where the board has a water level. Each needs the corresponding dam, leak, outlet or stored-water state. For example, closing requires a previously opened outlet. |
| Dam creek (`dam`) | Lower Pennypack has both a stream profile and wet-ground life; the action also depends on the chapter and dam state. Upper Pennypack has wet-ground life but not a stream profile. |
| Mow part, mow all, arrange mowing (`mow_part`, `mow`, `mow_plan`) | Meadow and worn-out field, as their land grows in; mowing all needs at least a thicket, and a plan needs a later chapter. |
| Girdle, fell, keep gaps open (`girdle`, `fell`, `gap_plan`) | Backyard wood, subject to light, pending work and chapter. |
| Collect seed (`seed`), share nursery (`share`) | All eight were observed pricing both. They require a map game and a later chapter; seed needs an established plant, and sharing needs a nursery. |
| Open stream (`open`), fish ladder (`ladder`) | Lower Pennypack and Tinicum have configured opening destinations; Lower Pennypack also has a ladder destination. Destinations, rules versions and previous work matter. |
| Wildlife corridor (`corridor`) | Lower Pennypack, Beaver pond, Meadow, Backyard wood and Upper Pennypack have configured roads; later chapter and destination state matter. |
| Brush wall (`wall`) | None of these long games: the wall is for non-lasting games. |
| Step back (`stepBack`) | None of these dealt boards has the valley trial enabled. |
| Oyster shell, stock and survey (`shell`, `stock`, `survey`) | None of these eight has an oyster settlement; these are settlement-specific jobs elsewhere. |
| Change wish and find different species (`wish`, `swap`) | All eight were observed pricing both; these are choices rather than restoration work. |

`add`, `end` and `goOn` are game progression, not restoration jobs; `event` is a recorded inter-visit event, not an offered button. The sampled action totals for all eight policies are reproduced by the command below. See [prices](../app/src/lib/prices.ts), [water work](../app/src/lib/waterBudget.ts) and [settlement](../app/src/lib/settlement.ts) for the precise predicates; an exhaustive proof of reachable states would require a separate state-space search.

## Current jobs: sampled inventory

At `30b0b05` plus this branch's inventory instrumentation, rules 34, base and France packs, `OFFERS=1 DEALS=24 npm run --silent audit:ways` took 23.6 seconds with other work running. It used the same 24 numbered deals for each of the eight policies at each place, Let them come, for 60 turns. A two-deal Meadow smoke test came first. All 24 results were present for every policy and place. Turning on inventory left the baseline results unchanged.

The inventory counts whether the engine gave a job a price at least once in each **early-groups** run, before or after a chosen move. It does not require the player to afford it, and map jobs may still need learning in the UI. A job not observed may become available under another policy or state; this is **not** an exhaustive list of every possible button. The other seven policies' chosen actions are printed by the command. These old-world places are proxies for future campaign design, not places to retrofit.

In all 24 runs at each Pennsylvania place below, the engine priced inviting volunteers, pulling, training a crew, culling, a yearly hunt, fencing an individual plant, a deer fence, a nursery, selecting what it raises, collecting seed and sharing nursery stock. It also priced changing the wish and looking for different species in every run. Nest boxes were priced in 24/24 runs at each place except the pond, where they appeared in 22/24. The early-groups bot actually chose two volunteer groups, one yearly hunt, one crew and one nursery in every run; it chose none of the other common jobs except pulling.

| Place | Additional jobs priced at least once | Early-groups finishes / 24 | Other jobs the bot chose |
|---|---|---:|---|
| Lower Pennypack | Protect, dig pond, dam creek, open stream, fish ladder, corridor: each 24/24 | 23 | Pond 24 |
| Tinicum | Open stream 24/24; protect 12/24 | 23 | None |
| Beaver pond | Build or mend dam, open outlet, drain, corridor: each 24/24 | 22 | None |
| Meadow | Protect, mow a third, annual mowing and corridor: each 24/24; mow all 16/24 | 24 | Mow a third 75; annual mowing 24 |
| Backyard wood | Protect, girdle, fell, gap plan and corridor: each 24/24 | 23 | Fell 49; gap plan 24 |
| Upper Pennypack | Protect, dig pond and corridor: each 24/24 | 24 | Pond 24 |
| Pennypack mouth | Protect 24/24 | 21 | None |
| Worn-out field, development | Protect, mow a third, mow all and annual mowing: each 24/24 | 22 | Mow a third 94; annual mowing 24 |

These are counts of games in the availability column and total actions across games in the last column. For example, the pond's outlet can be closed after opening it, but the bot never opens it; a missing `close` observation is not evidence that closing is impossible. The no-groups policy still trains a crew. No result here shows whether an unused job would help a player.

## Starting points for a choice

These are leads, not a finished place-by-place design. The sources describe different sites and do not establish game prices, outcomes, or permissions. Who would do work at the fictional Backyard wood: **not found**. Do not decide whether hunting is offered there until the player answers.

| Place | Work described by the source | Possible distinction to test |
|---|---|---|
| Meadow | Pennypack Trust staff rotate mowing and staff and volunteers monitor birds in the Raytharn grasslands ([Trust](https://pennypacktrust.org/about/land-protection/current-projects/)). State guidance warns about nesting-season mowing ([Game Commission](https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife)). | Repeated partial mowing versus leaving cover for wildlife. Timing and effort in a game would be choices, not measured outcomes. |
| Backyard wood | At a different site, Trust volunteers free trees from vines and care for forest plots ([Trust](https://pennypacktrust.org/support/volunteer-opportunities-old/)). State game-land managers use and inspect deer exclosures ([Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer/forest-habitats-and-deer-deterrent-fencing)). Neither source documents this fictional wood. | Small repeat visits versus a fence that lasts but needs inspection. Cost and eligibility here are **not found**. |
| Beaver pond | Researchers observed an active beaver lodge and tree cutting near a Pennypack Preserve pond ([abstract](https://geoapps.geosociety.org/abstracts/paper/374471)). A local account of people repairing this pond's dam or feeding its beavers is **not found** in that abstract. | Let beavers work versus human maintenance is a lead only; the two actions and their effects still need evidence. |
| Lower Pennypack | Philadelphia Water Department describes construction crews, engineers and scientists working on streams elsewhere in Pennypack Park ([city](https://water.phila.gov/blog/explore-the-restoration-projects-in-pennypack-park/)). Trust Streamkeepers report monthly observations across the watershed ([Trust](https://pennypacktrust.org/become-a-streamkeeper/)). Neither documents this game's hypothetical flood start. | Organized planting or monitoring visits versus engineered work. Monitoring is not itself a repair; local results and the game effect are **not found**. |
| Upper Pennypack | State foresters and biologists use habitat sampling to select deer-management areas on state land ([DCNR](https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management)); Trust volunteers monitor streams across the Pennypack watershed ([Trust](https://pennypacktrust.org/become-a-streamkeeper/)). Neither establishes who works at this particular game patch. | Managed hunting versus protection of selected plants is a possible contrast; site permissions and outcomes need checking. |
| Tinicum | The refuge describes a construction crew reinforcing a dike and replacing a water control structure, and a separate planned channel project in Henderson Marsh ([refuge](https://www.fws.gov/locations/john-heinz-national-wildlife-refuge-tinicum/projects-and-research)). Completed ecological outcomes are not reported there. | A short drawdown for construction versus a longer water-control investment; suitability and effects in a game are untested. |
| Pennypack mouth | Riverfront North and partners describe designers and contractors installing rock vanes and native planting at a waste-containing bank ([project](https://riverfrontnorth.org/trail-closures-at-pennypack-on-the-delaware/)). They say ordinary regrading was unsuitable there. | A major engineered bank treatment versus smaller planting work. Neither game cost nor post-work ecological outcome is established by the account; do not assume excavation is safe. |
| Worn-out field | The field is fictional; its local workers and history are **not found**. The Trust describes planted grasses and later mowing at a different former farm, Raytharn ([Trust](https://pennypacktrust.org/about/land-protection/current-projects/)). | Seeding versus waiting for plants already present is a question, not a local treatment comparison; costs and outcomes are **not found**. |

## Paper hypotheses for later campaign places

The following are distinct questions to test, **not approved goals or actions**. The first-map campaign still has its own existing tools. Worker, cost, duration and ecological results are unknown where the cited source does not say them; higher effort and lasting benefits below are possible game choices, not estimates. Source IDs and grades are in the [knowledge index](knowledge/README.md).

| Place proxy | Main work and a longer investment | Possible late observation | Evidence and missing model |
|---|---|---|---|
| Lower Pennypack | Volunteers plant banks; a designed floodplain project takes specialist work | Bank vegetation survives a later flood | Organized planting [K231] and work at other Pennypack tributaries are analogues, not results for this start. The present protection and bank goal do not measure a built floodplain. |
| Tinicum | Observe water levels; replace water-control infrastructure after a drawdown | Tidal water reaches a restored channel | The refuge describes construction, lowered water and channel work [K115], not measured ecological recovery. Monitoring is not itself a repair; channels and construction delays are not modeled. |
| Beaver pond | Protect plants used by beavers; mend a damaged dam | Beaver food persists while the water stays up | A 2022 abstract reports an active lodge and cut trees at a preserve pond; it does not document people repairing that dam. The sources do not establish this fictional pond's food supply or intervention costs. |
| Meadow | Mow part at a time; maintain a rotating mowing plan | Open ground and an unmown refuge coexist | Staff rotate areas and monitor birds [K108]; state guidance discusses leaving cover [K116]. A single meadow-wide land step cannot yet represent distinct unmown parcels. |
| Backyard wood | Cut vines in visits; protect a regenerating plot | Young trees establish in a plot with enough light | Organized vine cutting and forest-plot care [K231] are analogues, not evidence for the fictional wood. Its hunting offer still waits for the player; a plot-level experiment is missing. |
| Upper Pennypack | Protect individual seedlings; install and inspect a larger exclosure | Browsed plants regenerate beyond deer reach | State foresters monitor plots and use fences [K234]; this does not establish a result or cost at the game patch. Individual fences and a whole-patch fence exist, but inspection and later removal do not. |
| Pennypack mouth | Plant a terrace; commission a bank design that avoids disturbing buried waste | A planted tidal bank remains intact | The project partner describes a design for a waste-containing bank [K169], not measured recovery. Contaminated soil, engineered terraces and their cost are not represented. |
| Worn-out field | Sow native plants; establish a persistent-cover plan | Vegetation remains while soil recovers | Raytharn is a former farm, not this fictional field [K108]. Soil recovery lacks a supported setting; do not assume planting alone causes it. |

### Paper-only options and exclusions

These are **proposals for tests**, not the current action menu, verified permissions or evidence of comparative cost. A group may work only when the site and authorities allow it. The proposed investment uses more game effort and lasts longer than the main option by design; no source below establishes those prices or game durations.

| Place proxy | Main help and possible shape | Longer investment and possible shape | Do not offer in this proposal |
|---|---|---|---|
| Lower Pennypack | An organized planting day adds selected vegetation once [K231]. | Specialist-designed bank work takes more effort and time before a lasting change; the cited city projects are at other sites. | Unsupervised channel or bank construction: neither volunteer planting nor a project at another site establishes permission or suitability here. |
| Tinicum | A proposed observation visit precedes a short managed drawdown; observation alone repairs nothing. The refuge describes a drawdown, not its ecological impact [K115]. | A crew replaces water-control infrastructure after a construction delay [K115]. | Permanent drainage as a restoration choice for this wetland: it contradicts the water-management aim and is not supported by the project account. |
| Beaver pond | Protect selected food plants, requiring repeat attention; a local human worker is **not found**. | A lasting repair would need a responsible worker and maintenance model, neither established for this pond. | Artificial feeding or human dam repair presented as local practice: evidence was not found. |
| Meadow | Staff mow part at a time, leaving a refuge [K108, K116]. | A rotating plan maintains different parcels over time; the present game cannot represent them. | A new nesting-season whole-field mowing offer in the proposal: the wildlife guidance warns of nesting impacts. This does not claim that today's existing mowing action is disabled. |
| Backyard wood | An organized group cuts vines on repeat visits [K231]; this is an analogue, not this fictional site's worker. | A maintained exclosure protects a plot over years [K234]; site cost and operator are **not found**. | An independent volunteer construction offer with assumed permission: neither source establishes permission here. Hunting eligibility still waits for the player. |
| Upper Pennypack | Protect individual browsed plants with separate visits; the cited state program concerns plots, not this fictional site's worker [K234]. | An inspected exclosure lasts longer but needs maintenance [K234]. | An exclosure that works forever without inspection: the cited program revisits plots and does not establish a permanent, maintenance-free effect. |
| Pennypack mouth | Under an approved design, plant the bank; a standalone volunteer treatment is **not established** [K169]. | Specialists design and construct rock and native-plant terraces for this waste-containing bank [K169]. | Ordinary regrading as a generic independent job: the project account says it was unsuitable for this bank. |
| Worn-out field | A group sows native plants, using Raytharn only as an analogue [K108]; local workers are **not found**. | A persistent-cover plan would need a soil model and monitoring, neither established for this fictional field. | A treatment claimed to restore its soil by a known amount: neither a local soil baseline nor a modeled response is available. |

These shapes are not yet comparable helpers: several need state the game lacks, and the same underlying action may appear in more than one place. The paired trials must test which is useful where, including a no-help control, rather than assuming these labels produce distinct strategies.

### Paper-only goal definitions

These are **trial thresholds**, not ecological measurements or approved rules. Count consecutive Ends, not turns spent waiting without checking. The generic-care comparison may invite groups, hunt, pull and train a crew, but cannot take the site-specific action under test. Run the same 24 deals for each candidate and its generic-care control; a candidate that generic care meets is not a distinct job. A goal also fails if the specific action cannot reasonably achieve it. The thresholds and any missing quantities need their own model before they can be measured.

| Place proxy | Candidate late goal | Specific work to compare | What is missing |
|---|---|---|---|
| Lower Pennypack | After turn 30, the same three bank-holding plant kinds remain through an unprotected scheduled flood. | Planting visits versus a larger designed bank intervention. | **Reject this candidate:** generic care meets it in the trial below. The model does not distinguish an engineered bank. |
| Tinicum | Water reaches a reopened tidal channel for three consecutive Ends after construction. | A short managed drawdown for work versus a durable water-control replacement. | Channel exchange, construction and drawdown impacts are not modeled. Monitoring alone is not a treatment. |
| Beaver pond | A beaver, two of its food-plant kinds and water at level two or more coexist for three consecutive Ends. | Protecting food plants versus mending a damaged dam. | **Reject this candidate:** generic care meets it in the trial below. This is a game condition, not evidence that people should repair this particular dam. |
| Meadow | One mown part and one unmown refuge retain suitable open-ground plants for three consecutive Ends. | A partial mowing visit versus a rotating plan. | The land step has no individual parts or refuge; bird response is not represented. |
| Backyard wood | Three young tree kinds establish in a protected, lit plot and remain there for three consecutive Ends. | Repeated vine cutting versus a maintained exclosure. | Young-tree stages, a plot and vine-specific effects are not modeled. Hunting eligibility still waits for the player. |
| Upper Pennypack | Three individually protected browsed plant kinds each increase from their count at protection and remain present for three consecutive Ends. | Fence selected seedlings versus a larger inspected exclosure. | A stricter population proxy was reachable in only 18/24 directed-bot deals below; inspection, exclosure failure and seedling establishment need modeling. |
| Pennypack mouth | A planted, designed bank stays intact through two tidal cycles after installation. | Planting under a site plan versus a designed bank project. | The game has no bank-integrity measure, construction or tidal-cycle model. |
| Worn-out field | Native cover persists for three consecutive Ends while a soil indicator improves. | Sow natives versus a longer persistent-cover plan. | Soil and recovery are not modeled; keep the field in development. |

For the first paper comparison, exclude independent deep bank excavation at the mouth because the reported design avoided ordinary regrading of a waste-containing bank. Do not offer artificial feeding or human dam repair at the pond as sourced local practice: evidence was not found. At the fictional wood, neither offer nor remove hunting until the player decides. These are proposal boundaries, not findings about legal permissions elsewhere.

Do not assign new help types to the first campaign map until the player-facing plan and the two-type limit have been checked.

### Trial: the Lower Pennypack bank goal

Expectation: the three-kind survival candidate will fail as a distinct job because ordinary care already builds a living bank. At `3ee90d7` plus this branch's trial instrumentation, rules 34, base and France packs, a two-deal smoke test preceded `BANK_TRIAL=1 DEALS=24 npm run --silent audit:ways -- pennypack` (3.4 seconds, with other work running). Both policies played the same 24 numbered deals for 60 turns, Let them come. Each had volunteers, hunting, pulling, a crew and nursery; neither bought setback protection, dammed or opened the creek, built a ladder or a corridor. One also dug the existing pond; the other did not. These are existing jobs, **not** tests of new help.

The script checks every unprotected scheduled flood ending after turn 30, comparing the bank-flagged kinds immediately before and after the End. It counts a game if at least three of the same kinds remain. All 24 deals encountered such a flood; **24/24 met the candidate with no pond and 24/24 with a pond**. The first policy finished four chapters in 20/24, the second in 23/24; digging a pond is not needed for this candidate. On `long-w1~flood`, generic care without a pond first meets it at the End entering turn 35.

This rejects the proposed goal, not all bank goals: the current three-kind rule itself protects the plants, and the bot already pursues existing chapters. The trial does not measure real flood resistance, an engineered bank, a new helper or human strategy. It also predates the separate campaign-bank work in task 199; repeat on the actual campaign rules before drawing conclusions there.

### Trial: the pond food goal

Expectation: the pond's existing start and food web will make the proposed condition too easy to be a distinct late job. At `fc0045a` plus this branch's trial instrumentation, rules 34 and the same packs, a two-deal smoke test preceded `POND_TRIAL=1 DEALS=24 npm run --silent audit:ways -- beaver_pond` (2.5 seconds, with other work running). The same simple player had generic care but did not protect, mend, build, open or close an outlet, drain, dam, dig a pond or build a corridor. Each board had seven plant kinds in the beaver's game food needs; actual food presence was checked at each End.

The condition was met in **24/24** deals without pond work, and in **24/24** it was also met for three consecutive Ends after turn 30. Four existing chapters finished in 22/24. On `long-w1`, the candidate first holds at the End entering turn 5. This rejects the condition as a distinct job even if it is asked late; it does not test a human repair, a new helper or ecological sufficiency. Other pond goals still need a separate trial.

### Trial: the Upper Pennypack protection goal

Expectation: a player who deliberately fences plants can meet a stricter proxy more often than generic care, but it may not be reliable enough as a mandatory goal. At `8fb0919` plus trial instrumentation, rules 34 and the same packs, a two-deal smoke test preceded `FENCE_TRIAL=1 DEALS=24 npm run --silent audit:ways -- upper_pennypack` (4.8 seconds, with other work running). All three policies used the same 24 deals, with no missing pairs, for 60 turns. All used ordinary care and excluded a pond, dam, whole-patch deer fence and corridor. One never fenced individual plants. Two prioritized fencing the first three browsed plants, one requiring room for growth when choosing; both refenced a selected plant if it returned after leaving. This deliberately changes action priorities as well as spending effort.

The proxy requires **the same three** fenced kinds to stay above their populations at their latest fencing for three consecutive Ends after turn 30. This is stricter than merely increasing once and then remaining present. Generic care met it in **0/24**, necessarily, because it never fenced; the two directed policies each fenced three in 24/24 but met the proxy in **18/24**. Both completed four existing chapters in 24/24, as did generic care. On `long-w1~deer`, both directed policies first meet the proxy at the End entering turn 33. With seed 2, the trace shows a returned white oak had to be fenced again. `FENCE_TRACE=1 DEALS=2` with the same command prints those examples.

Do not adopt the candidate from this trial: six deals failed under these simple policies, and forbidding the required action in the control makes its zero expected, not evidence that fencing improves ecology. The game has no seedling stages, inspection or exclosure failure. The two policies produced the same aggregate results here; neither compares the proposed larger exclosure or new help, and a different player might do better.

## Possible delivery steps

These are sequencing proposals, not approval of any untested goal or helper. Each pull request must stand alone with its own tests and documentation; do not open a second rules-changing pull request while one is already open.

1. **Finish this plan:** replace rejected goals, define the missing state and specific-versus-generic controls, then run paired trials. Record failures as well as successes; do not claim a best helper without comparing the options.
2. **One future patch at a time:** introduce its measured late job only after its model and deal are available. Gate rule or deal changes for new games, replay older saved games, and test that ordinary care alone does not meet the new goal. If the required state is missing, deliver and test that state first without adding an unreachable goal.
3. **New help, separately:** prototype only options supported by the place's evidence and by the paired trials. Keep the first map to at most two new help types in total, and leave unsupported workers, permits, prices and effects explicitly unknown. Do not treat monitoring as repair.
4. **Later places:** repeat the same acceptance checks for each new patch. Keep the fictional field in development until a credible soil model can distinguish it from the meadow.

## Paired paper trial and decision

**Reject both menus.** A visit wins all eight comparisons even when its calendar changes. Do not build this as the campaign's two helpers. Learning to budget for a visit would solve the next place too. Instead carry forward the skill of reading the work calendar and require a different physical outcome at each site. For Lower Pennypack check establishment and replacement of failed stakes on a marked reach [K309, K310]. At the pond follow two protected food stands through a drawdown and regrowth. Neither process exists yet. Keep the other site outcomes above as design targets.

On paper, spend five effort for one visit on an eligible turn or thirteen once for 24 Ends of maintained work after a delay. A visit every third turn lasting six Ends covers Tinicum's 44, 45 and 48 with two calls for ten. A project begun at 31 covers all three for thirteen. Expect visits to win there but a project to save effort at the pond. Rank by deals covering every checkpoint, then lower total effort paid across all deals. Reject any winner in more than two places. Count the underlying method across sites even where workers differ.

Run `PROJECTS=1 npm run --silent audit:ways`, then repeat with `UNIFORM=1` as well. Based on 89bd222, rules 37, base and France, Let them come, 9.5 seconds each after smoke testing. Each arm starts the same 24 long-w1 through long-w24 deals per place with the early groups and hunters bot. No missing pairs. Before ordinary moves from End 31, buy the project as soon as affordable or book an affordable visit whenever it covers a checkpoint and the previous visit has expired. Both debit real effort and can change subsequent play. The control keeps today's jobs. It scores zero by construction because current jobs grant no paper work periods. This tests scheduling and opportunity cost only.

Uniform uses interval 3, duration 6 and delay 7. Local uses the three numbers below. Each result gives successful visits / successful projects out of 24. The last column counts actual fourth chapters finished under control, local visits and local projects.

| Place and work to maintain | Ends | Local timing | Uniform | Local | Local visit effort total | Chapters |
|---|---|---|---|---|---|---|
| Lower bank stakes | 39, 48 | 3,6,7 | 21 / 8 | 21 / 8 | 225 | 23,23,23 |
| Tinicum channel | 44,45,48 | 4,2,6 | 24 / 24 | 24 / 24 | 240 | 23,23,23 |
| Pond food stands | 40,48,56 | 4,2,6 | 24 / 22 | 24 / 22 | 360 | 22,22,21 |
| Meadow rotation | 42,54 | 6,3,8 | 24 / 24 | 24 / 23 | 240 | 24,24,24 |
| Wood vine clearance | 40,44,48 | 2,2,4 | 24 / 13 | 23 / 22 | 355 | 23,23,23 |
| Upper plot protection | 48,49,50 | 2,2,4 | 24 / 22 | 24 / 24 | 240 | 24,24,24 |
| Mouth terraces | 45,57 | 3,6,7 | 24 / 24 | 24 / 24 | 240 | 21,21,21 |
| Field cover | 54,55,56 | 6,3,8 | 24 / 24 | 24 / 24 | 120 | 22,22,22 |

Every project arm spent 312. Pond projects saved 48 but missed two schedules and one extra chapter. Field projects raised aggregate losses from 127 to 154. Lower seed 1 paid thirteen but missed full coverage of Ends 39 and 48, while two visits succeeded. The script prints place, arm, successes, effort sum, chapter finishes, seed 1 cost and success, then total losses. Dates were adjusted during exploration to avoid impossible windows. These are illustrative bot comparisons. Require independent deals and the physical models above before adopting a menu.
