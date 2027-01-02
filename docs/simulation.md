# How Build a Patch simulates a living place

See the [rules 20 audit](simulation-audit.md) for measured outcomes, limitations and reproducible checks.

A patch is a list of species and a count for each. A link can make a species possible, feed it, put it at risk or add points. Those effects use different parts of the same record. The order in which the engine applies them explains most surprises.

[Deal](#dealing-a-place) · [Interactions](#one-record-several-effects) · [Turn order](#one-turn-in-order) · [Population math](#how-many-can-live-here) · [Losses](#how-losses-propagate) · [Landscape](#how-the-land-changes) · [Arrivals](#how-species-travel) · [Score](#why-the-score-changes) · [Replay](#reading-a-debug-log)

This describes current long games and the daily puzzle; saved games retain their original rules. Counts, effort, timings and point values are game design choices. A turn has no fixed real-world duration. The [player guide](../app/src/pages/HowToPlayPage.tsx) explains choices, [design notes](game-design.md) explain their rationale and the [implementation guide](implementation.md#long-games-and-replay-versions) covers compatibility.

From rules 41, reducing the herd once in the campaign costs 3 effort without volunteers. The dry creek still permits only one reduction. A yearly hunt still needs local volunteers and a previous reduction. [Opening trials](simulation-audit.md#herd-reduction-on-turn-one-207).

From rules 40, new Skirmish Long and Practice games save their learned story tools at the start. The short replay code adds an empty help slot followed by `/s` and the comma-separated tools. An empty list means no story tools learned. Older codes without a list keep their original access.

From rules 39, hand weeding in campaign patches costs 1 plus weed cover, even before volunteers arrive. Crew training still requires local volunteers and a previous pull.

From rules 38, an unblocked flood removes vulnerable plants added this turn or starting End with one cover. Other vulnerable plants lose half their cover at impact, rounded up, after growth and feeding. A single remaining unit at impact is lost. Flood-tolerant plants, living banks and spill thresholds work as before. Daily games and saves through rules 37 keep full removal.

## A patch in miniature

Imagine one plant, a caterpillar that needs it and a bird that eats the caterpillar. Assume no other needs or food.

1. Planting makes the caterpillar possible. The bird still needs the caterpillar in the patch. In slower play the plant first has to mature.
2. Ten plants can support five caterpillars under ordinary conditions. With three caterpillars, one more is born this turn. The bird's births still use the **three** caterpillars present before breeding.
3. Animals then eat. The four caterpillars can take two plants. Ordinary feeding leaves at least three of its target. Deer and invaders can remove the last plant.
4. If deer eat all five remaining plants on a later turn, the caterpillar loses its only food. The bird then loses its only food. An alternative prey species can save the bird. An alternative food for the caterpillar cannot replace a separate critical host requirement.

This example isolates one chain. Real deals combine many chains, competing demands, shelter, changing land and arrivals.

```mermaid
flowchart TD
    A[Last host plant disappears] --> B{Caterpillar still has a suitable host?}
    B -->|Yes| C[It stays. Less food can reduce births.]
    B -->|No| D[Caterpillar leaves]
    D --> E{Bird has other food and all critical needs?}
    E -->|Yes| F[Bird stays. Recalculate room.]
    E -->|No| G[Bird leaves. Check its dependents next.]
```

## Dealing a place

[decks.ts](../app/src/lib/decks.ts) selects a place and its regional occurrences. A deck is the pool of recorded candidates. The **board** is one deal from that pool. **State** is the changing patch, counts, effort, cards, threats and progress. A **move** is one decision. Playing three cards and ending the turn makes four moves.

[buildBoard in deal.ts](../app/src/lib/deal.ts) orders candidates by ID, expands group targets to local members when needed and discards self-targets. The grazer becomes a separate herd. Invasive species with suitable suppression links become threats. The ordinary pool uses species with no regional status flag.

Starting with plants, the engine repeatedly admits candidates for which each required need has a reachable provider. A closed circle of predators with no route to food cannot get started. This initial depth answers whether a species can be supported. Its eventual score uses the chains actually present.

A new [daily goal](game-design.md#daily-goals) carries `~deer`, `~weeds` or `~bare` after the date and before any place suffix. Even UTC day numbers of the local calendar date select goals. The search applies the start before scoring a deal. A plain date always reproduces the old wish, including saved moves, resets and recorded scores. Long-game versions do not change.

A seed selects the land, starting community, threats, wish and pile within the deck's constraints. The target pool sizes are 48 for daily and 90 for long games. A start such as a flood can constrain the land. Chapters reserve some species for later. The row normally holds five cards. Playing a card replaces it in place. Long games try to keep a plant, a useful response to trouble and the wish within reach. When no card was added, an eligible card can rotate to the back. [ahead.ts](../app/src/lib/ahead.ts) can change display order without changing the underlying row.

### Why a daily puzzle has stars

The date identifies the daily deal. Outside Pennypack, `puzzleIn` appends the deck ID. [buildPuzzle](../app/src/lib/puzzle.ts) tries up to 24 deals. For each, `bestGame` explores possible moves, merges similar states and keeps a limited number of promising paths (normally eight). It can see the pile. Its best score is a benchmark, with no guarantee of optimal play.

The preferred deal lets the search meet the wish and score at least 60, with the casual strategy at most 45% of that score. Otherwise the best fallback favors a fulfilled wish. Star cutoffs are 25%, 55% and 85% of the benchmark, rounded to whole points with a minimum of one. For a benchmark of 120 that means 30, 66 and 102.

## One record, several effects

Read a record as **source does something to targets**. In “bird eats caterpillar” the arrow points from bird to caterpillar. Food supports the bird in the opposite direction. [Verb definitions](../pack-tools/lib/interactions.ts) specify who depends on whom. The catalog stores evidence and confidence. Neither acts as a random chance of success.

| Question in Play | What the engine calculates |
|---|---|
| Can it enter? | `collectNeeds` groups all food providers together. Each critical verb with a dependency adds a separate group. Every group needs at least one provider. A nest box can substitute for the critical home made by another species. Ground and invaders can independently block entry. |
| What counts as food? | Eating prey, plants, seeds or fruit, sipping nectar, drinking sap, raising young on a host, pollinating, parasitizing and decomposing all count. A non-plant needs a food link to enter this dependency model. |
| Does feeding reduce the provider's count? | Only `eats`, `eats_plant`, `drinks_sap` and `raises_young_on` enter the consumption list. A link exclusively about droppings is excluded. A pollinator can depend on a flower without consuming a whole plant. |
| Is a resident vulnerable? | In standard modern long games, `collectSoft` looks for non-incidental food and homes available in the deal. Missing the usual food can be offset by two kinds of food. A box can cover a missing home. An at-risk animal has room for at most four and may leave first in a setback. Let them come skips this penalty. |
| Does the pair score? | The board keeps one link per unordered pair, excluding `suppresses`. Multiple verbs or reciprocal links between the same two species still score once. Both endpoints must be present. |

### Why Explore can give a different answer

[simulateLoss](../app/src/lib/impact.ts) asks what could be affected across the supplied catalog. Removing a group also removes its members. Needs are grouped by verb and direction. A mutual dependency can affect both endpoints. A verb marked with no dependency carries no loss wave.

- Losing one option inside an interchangeable set is minor if another remains. If only a separate alternative for the same need survives, a critical loss is strained and weaker losses are minor.
- With no alternative, or when all listed providers are required, critical means severe, important means strained and incidental means minor. Only severe cases join the next wave. Repeat until no new severe cases appear.
- The result also identifies species potentially released from the original pressure, such as prey of a lost predator. It does not estimate their population increase.

Play instead asks which residents still meet their needs **here**. Within a critical verb it pools providers even for catalog records marked `fulfillment: all`. It does not run Explore's severity algorithm. A bird can leave a small patch even if the regional guide lists many alternative foods.

[rankPlants](../app/src/lib/planting.ts) answers a third question. It counts distinct supported animals for eligible native plants, includes links to plant groups, retains each animal's strongest relationship and breaks ties by critical count. This ranking is independent of game points.

## One turn in order

The UI calls `play(board, state, move)`. `priceOf` returns a price or no legal action. `canDo` also checks effort, game completion and the slower pace limit. A rejected move returns the same state object. A legal action such as mowing can change the land immediately. Only `end` advances the turn.

You start with five effort. Unspent effort carries over. A plant costs one plus one away from home. Shared nursery stock waives the base price. An animal costs one plus twice its chain step (at least one step), plus one if threatened and three if away, minus one per extra food kind, with a minimum price of two. A second prey can both lower the price and make the new resident safer.

The following is the order in [endTurn and longTurn](../app/src/lib/game.ts). Each stage sees earlier changes unless it explicitly reads the opening state.

| Stage | What changes | Why the order matters |
|---|---|---|
| 1. Advance | Increment the turn, clear news, add four effort or two in Let them come, plus volunteers. Mature plants whose timers expire. | A maturing plant can support breeding this turn. |
| 2. Apply damage | Choose invader, deer and outbreak targets from the opening state. Sum damage per plant, remove depleted species and resolve dependent losses. | Two individually survivable attacks can be fatal together. A lost species cannot breed its way back this turn. |
| 3. Grow and feed | Breed all survivors from the same snapshot. Feed them in patch order. The nursery then raises its chosen plant or the scarcest eligible one. | Newborns can eat. Plants raised by the nursery miss this feeding round. |
| 4. Update invasions | Spread cover, adjust pests, let a trained crew pull an existing weed, admit scheduled invaders and check regrowth. | A crew acts after damage. A fresh invasion normally starts hurting plants next turn. |
| 5. Update deer | Accumulate births, apply the herd cap and any yearly hunt. | The opening herd already browsed. The changed herd affects future bites. |
| 6. Resolve trouble | Apply the scheduled setback and defenses. Process dry periods, beaver water changes, meadow succession and canopy closure when relevant. From rules 31 a field already in thicket loses one open-land plant kind before its land step changes, unless planned mowing takes it below thicket that turn. | New ground conditions and plant loss can trigger another cascade. |
| 7. Admit arrivals | Check deck neighbors first, then nearby animals in Let them come. | Arrivals can count toward goals immediately but missed this turn's breeding and feeding. |
| 8. Record progress | Long games update losses, weathered setbacks, wishes, dam effects and chapter goals. From rules 32 story goals also track weed-free and quiet turns. From rules 36 new weed arrivals do not interrupt those story counts. Daily games check the final wish after turn 16. | A wish is checked against the resulting patch. Briefly satisfying it between moves may not count. |
| 9. Prepare the next move | Back in `playMove`, rotate or refill cards, reset slower additions and keep the wish near. | A saved move includes all these consequences. |

### Slower pace

[slow.ts](../app/src/lib/slow.ts) caps player additions at two per turn. Trees mature after five turns, shrubs and vines after three and other plants after two. Automatic arrivals use their own limits. A sapling joins the patch immediately. `grownOf` excludes it from entry checks and food capacity until maturity. The removal cascade checks the entire patch, so an existing animal can remain while a young replacement grows. A low food count can still shrink its population.

## How many can live here?

**Room.** A normal upper limit is 12. Land, wetness, missing nest holes and board-specific limits can lower it. For animals, add the counts of distinct usable food species, divide by two and round down. Use the smallest applicable limit, with a floor of one. The floor cannot rescue an animal missing a required provider. A suitable animal with ten food individuals has room for five. Without a needed nest box a hole-limited species usually stops at six.

**Births.** Let N be the current count and R the room. Below capacity the increase is N × (R − N) / R rounded to the nearest whole number, at least one and at most the remaining room. At capacity it is zero. Above capacity lose half the excess, rounded up. With N = 2 and R = 5 the increase is one (1.2 rounded), for a new count of three. Newly growing plants wait. Dry years suppress positive growth of plants outside standing water.

**Feeding.** Each consumer selects the most numerous eligible prey at that moment. Ties keep the first candidate. Demand is one per three consumers rounded up. Feeding leaves at least three prey when that many were present. If only two remain, it takes none. Later consumers see what earlier ones left.

**Outbreaks.** A species flagged for outbreaks can escape normal limits when it has plant food and a known hunter in the deal but none present. It grows by roughly half up to its ceiling while food is plentiful and loses roughly half when the plants are bare. Dense outbreaks strip plants separately from ordinary feeding. Adding the hunter changes the growth rule even before its first meal.

## How losses propagate

`diesNext` totals direct damage. `removeFrom` removes the direct victims together, then tests all survivors against the remaining species. It removes one complete wave at a time until every surviving need has a provider. Each loss records a reason and can point back to the providers that disappeared. The count and fence lists are cleaned up too. In a long game most lost species go to the back of the pile. Natural neighbors return through their own arrival mechanism.

The preview `lossesNext` plays the coming turn and returns its loss records, so it always agrees with `play`. `lostNext` gives only the IDs. The line above the cards counts them, and opens to say why each one goes.

| Pressure | How it propagates | What interrupts it |
|---|---|---|
| Deer | At three deer one plant is browsed, at five two are browsed. Each loses five. Preferred plants come first, newest first within a preference. | Individual fences protect selected plants. A deer fence protects the patch. Fawn hunters halve the breeding contribution. An empty herd can receive newcomers. Deer breed half as fast on Gentle, twice as fast on Hard and three times slower at the slower pace. |
| Invasive plants | Each cover step attacks another susceptible species for five. Cover tops out at three and grows twice as fast in sunny gaps. | Pull and fill the gap within four turns. Usually one planting suffices, or two under browsing pressure. Current lasting rules also handle an exhausted supply of plantable cards. |
| Animal pests | Every susceptible host loses three times the cover. Ordinary pest cover changes by one minus the number of eater species while hosts remain. | For a pest marked `only_slowed`, two eater species allow growth only every third turn. The ash borer persists while hosts remain. Without hosts cover declines. |
| Setbacks | Long games schedule trouble every 12 turns and invasions every six (nine on Gentle, three on Hard). An exposed setback can first displace at-risk animals, then remove plants and their dependents. | Three bank-holding species resist floods, seven hedge species can stop runoff and hedgerow drought, and a mix of 20 plant kinds turns a blight into a partial loss. Purchased protection and natural resilience have different rewards. |

## How the land changes

| Place or feature | Feedback loop |
|---|---|
| [Water budget](../app/src/lib/waterBudget.ts) (Long and Let them come) | `forecastWater` computes the same balance the turn uses. The store includes soil, any hollow, crest damage and the outlet target. Before breeding, empty soil limits growth. During setbacks, apply losses and habitat changes. Prepare wear and repairs for the next turn. See [game design](game-design.md#water-in-every-patch). |
| [Water box](../app/src/lib/waterView.ts) | The forecast plays three End moves on copies to identify plant losses if you do nothing. Job previews apply one move to a copy before forecasting. The history graph uses the stored amount and usable limit at each recorded turn. |
| [Beaver pond](../app/src/lib/water.ts) in daily games | Water ranges from meadow through wet meadow and marsh to pond. Losing a dam drops the level. Plants feed beavers, beavers raise water and the new level changes which plants can stay. Dry years interrupt recovery. |
| [Dry creek](../app/src/lib/dryCreek.ts), story rules 33 | Three independently mown openings close after four turns without a bank tree. Loss starts a fresh four-turn opening. Three thriving bank-tree kinds allow beaver arrival; four builders raise water one step every third turn, fewer lower it. Rising to pond kills one bank-tree kind and provides nesting holes before cascading losses. The final quiet run resets on a loss or weed spread, including spread before a crew pulls it. Water-life kinds must be unable to live at the dry meadow step. Generic field succession and the water budget do not run on this patch. |
| First story creek, rules 34 | Beaver is excluded from new deals for both beats. Existing games use their original rules and deal. |
| Dry creek deal, rules 35 | Water-dependent species that can live at pond, and their required providers, are selected before the rest of the dry-creek deal. They remain subject to normal habitat, food and arrival rules. Older deals and other places are unchanged. |
| Pond and wet ground | Digging a pond releases reserved aquatic species. A dam can wet the surrounding ground. Wetland ratings change room for plants. These effects are distinct from the Beaver pond's water gauge. |
| [Meadow](../app/src/lib/land.ts) | Woody growth moves open land toward young woods. Voles slow succession. Mowing restores open ground but can reduce grass dwellers and insects. A management plan can keep part open. |
| [Backyard wood](../app/src/lib/land.ts) | Felling opens a gap immediately. Girdling delays the opening and leaves standing wood. Crowns close over time. Light helps both the understory and weeds. |
| Élorn valley | Hedge-forming plants hold soil back. Runoff can drive out species that require clean gravel. Habitat engineering can therefore protect a fish without feeding it. |

### Story fishing pond

Only the new story deck has this surface counter. The stream gauge is the inlet. The four initially covered sections of the pond do not disappear when the inlet runs low. After volunteers arrive, reduce the fertilizer source once (6 effort, `N`) or skim up to two sections immediately (2, `A`). From beat two, preserve a casting spot once (4, `J`). Each action replays from its move and undo restores the previous state.

At End, after losses and arrivals, count living bank-holding kinds. Add one algae section for an untreated source and one for fewer than two such kinds. Subtract one for clearing, then clamp to zero through four. The second beat counts consecutive Ends with both treatments, at most one covered section, access and at least four animal kinds. Any lapse resets the five-turn run. None of these numbers is a field measurement.

## How species travel

**Within a patch.** In Let them come, plants are cards and four animals wait nearby. `lackOf` checks blocking invaders, ground, required providers and food abundance, in that order. An animal normally needs four food individuals at home or six away. Up to two ready animals enter together. If none comes, a blocked candidate can make way for a ready one. The deal tries to offer a plant that helps. Two individuals come, and four food individuals leave room for just those two, so young need six. [settling.ts](../app/src/lib/settling.ts) names the steps for the player (home ready, here, raising young) and changes no rule.

**From next door.** A separate list of neighbors supplies at most one ready arrival per turn. Newcomers have priority over returning losses. Returning neighbors are eligible every fifth turn. These species never need a card. A neighbor can arrive before the nearby animals are evaluated.

**Across the map.** [patches.ts](../app/src/lib/patches.ts) filters a contributing patch by destination list, travel route, regional status and count of at least seven. Better-connected species come first. Up to six ordinary travelers (twelve in wild mode) and four walkers can be selected. Seeds, nursery stock and opened waterways have their own effects. A ladder brings only the kinds listed for it, and the waterway stays closed to the rest. The receiving game snapshots help at creation. Replaying it later does not resample the donor.

[Map learning](../app/src/lib/tree.ts) controls when the player sees an action. Replay uses the legal move rules. Opening a stream, sharing a nursery or creating a corridor spends local effort for future games elsewhere.

## Why the score changes

The score is recalculated from the surviving patch. It is possible to lose points without losing a species, for instance when an animal falls below the thriving threshold.

| Component | Points |
|---|---|
| Food chain | For each species follow its longest available food path without repeating a species. Zero, one, two and three or more steps give 0, 2, 5 and 9 points. |
| Connections | One per distinct linked pair. |
| Pillars | Three per species with at least five links, or three links for a designated keystone. |
| Threat and abundance | Two per threatened species (VU, EN or CR). Two per animal at seven or more individuals unless it is an unchecked outbreak. |
| Daily milestones | Ten each for holding through the setback and meeting the final wish or daily goal when the respective flags are set. |
| Invasion | Subtract two per cover step across all invaders. |

In the opening example the chain contributes 0 + 2 + 5 and the two pairs add 2. That is nine before bonuses or penalties. If the bird goes, five chain points and one link go with it. [points.ts](../app/src/lib/points.ts) compares consecutive states to explain the difference.

### Long games and campaigns

A fulfilled long wish brings five effort and a new wish. The four chapters build a community, address a local problem, test resilience and finally ask the player to step back. [goalsNow](../app/src/lib/chapters.ts) evaluates the dealt goals together at turn end. The last chapter checks five quiet turns and at least 90% of the starting species count alongside its care goal of trained weed volunteers and either a yearly hunt or a deer fence. It counts species, so replacements can count. Map work and pulling with a trained crew are exceptions to the usual quiet-time reset.

At a chapter boundary `isOver` becomes true. A simulator must issue `goOn` to continue, release reserved species and record the next baseline. After the final chapter play can continue freely. [Campaign missions](../app/src/lib/campaign.ts) reuse wild boards with mission goals. Choices can insert [events](../app/src/lib/events.ts) on a later visit. Undo stops at the mission's starting move.

## Reading a debug log

Choose **Watch a replay** under Build a Patch or share **Copy replay link** from the move log. The page at `/#/play/replay?code=…` opens at the last move. Paste a short code or a log containing a replay line. Use the turn buttons or the move slider, then **Go on from here** to branch without saving. The page accepts up to 3,000 moves. A story patch code includes its starting knowledge, but not campaign goals or world history. Older plain logs without a code cannot be replayed.

The [copy buttons](../app/src/components/game/CopyLog.tsx) expose three different views of the same history.

| Button | Contents and use |
|---|---|
| Copy log | Human-readable changes and points. Use it to explain a turn. |
| Copy full details | The move history, current effort, herd, land, invaders, wish, offers, losses with their causes and counts, then a line beginning `Replay code: `. Use this when a card or loss looks wrong. |
| Copy short code | A check line with seed, setting, displayed turn, species count and score, then `Short code: ` and a compact record. Use it for a quick reproduction. |

[debugLog.ts](../app/src/lib/debugLog.ts) stores the place, mode, seed, rules, optional help and ordered moves. The full form is JSON with moves such as `add plant_white-oak` or `end`. The short form is `place/mode/seed/rules/moves[/help]`. The help fields are donor ID, name, travelers, seeds, stock and waterway arrivals, separated by plus signs. Lists use commas.

**Read a fragment.** In `a0a1e3`, play the first card in the internal row, then the second card in the updated row, then end three turns. The digits after an action with a target are a zero-based index. After an untargeted action they can encode repetition. Case matters. `g` continues a chapter and `G` sets a gap plan. Pulls index invaders, routes index destinations, events index the stable event list and most other targets use sorted species IDs. Nursery selection also includes the automatic choice.

### A real replay, move by move

These two lines describe the same Pennypack game. The full code names the plant. The short code relies on the first card in this particular deal.

```text
Short code: pennypack/long/long-guide/24/a0e3
Replay code: {"place":"pennypack","mode":"long","seed":"long-guide","rules":24,"moves":["add plant_yellow-trout-lily","end","end","end"]}
```

| After move | Displayed turn | Effort | Species | Japanese knotweed cover | Score |
|---|---:|---:|---:|---:|---:|
| Play yellow trout lily | 1 | 4 | 5 | 0 | 2 |
| End | 2 | 8 | 5 | 0 | 2 |
| End | 3 | 12 | 5 | 1 | 0 |
| End | 4 | 16 | 5 | 2 | −2 |

One threatened species contributes two points. There are no scoring pairs or food chains. Knotweed cover costs four points by the last row. The player has more effort, the same five species and a falling score. The check line reads `Build a Patch long-guide, creek: turn 4, 5 species, -2 points`.

### What the views remember

[Timeline](../app/src/lib/timeline.ts) keeps the state after every move in memory. Undo, redo and replay move a cursor. Playing from the middle discards the later branch. Saving and copying use only moves up to that cursor. [historyOf](../app/src/lib/turns.ts) replays those decisions into population snapshots and story events for Land, Graphs and Story. A graph point summarizes a turn. A timeline step can be a single action within that turn.

### Reproduce a report

1. Keep the original text with its check line, and run `npm run replay -- "<code or log>"`. A file or piped text works too. It accepts short and full codes for daily, Long and Let them come games, and saves nothing.
2. Read the first lines. They say whether the check line matches, or name the first move that is not possible, with its turn, price, effort and what was on offer.
3. Read the table: every move with turn, effort, species, invaders and score. It shows the last 20 moves, or all with `--all`. A matching score can hide different counts, so compare full details where available.
4. Read the losses. Each has its turn, its reason, the need that was lost (food, home, water or another species) and the chain back to what began it. Losses without a lost need were taken directly, by deer or a flood for example. [lossCauses.ts](../app/src/lib/lossCauses.ts) only reads the reasons that the game recorded. The same lines are in **Copy full details**.
5. Write a regression test that checks the resulting state, not only decoding. [reproduce.test.ts](../app/src/lib/__tests__/reproduce.test.ts) and [debugLog.test.ts](../app/src/lib/__tests__/debugLog.test.ts) are examples.

A patch code does not hold campaign goals or history. For those use `campaignBoard` with the matching campaign.

For a long code that no longer reproduces, first check historical links, deck additions and starting help in the [compatibility guide](implementation.md#changing-a-deal-or-rule). A changed deal can assign a different species to the same short index.

## Fixed games

From the root, run `npm --prefix app test -- fixedGames.test.ts`. The [fixture](../app/src/lib/__tests__/fixedGames.json) holds 23 rules 24 codes (six daily games, both modes for each of eight lands and a Step back game) from the [audit bots](../app/sim/audit/run.ts). Daily games used the cards policy for 16 turns. Long games and Let them come used care for 24 turns, with a longer run to reach Step back. The codes freeze those moves, so changing a bot cannot move the baseline.

The [test](../app/src/lib/__tests__/fixedGames.test.ts) checks the opening deal and each position after End. Turn 1 is the opening. Each line keeps effort, herd, births and total score as numbers and checksums the larger fields separately. The first failure gives the code, turn, field and whether the bundled data changed. A changed pack is a clue. Check the actual species behind the card indices before blaming a rule.

For an intentional change, review [replay compatibility](implementation.md#changing-a-deal-or-rule) first. Run `npm run audit:refresh` to rewrite expectations for the same codes, review the fixture diff and rerun the test. The command refuses an illegal move. Keep older codes when adding coverage for a new rules version.

## Roaming grazers

Omit `grazer` to turn off the herd. A deck with a grazer can override any of these `grazing` fields. The defaults preserve existing games.

| Field | Default | Meaning |
|---|---:|---|
| start, capacity | 2, 6 | Initial visitors and landscape limit. A named start can override the first number. |
| births, daily_births | 4, 12 | Accumulated growth per new animal, before level and pace adjustments. Each visitor contributes one per turn. |
| immigration | 1 | Growth added instead when the herd is empty. Zero stops returns. Fawn hunters halve growth, including this contribution. |
| thresholds | [3, 5] | Each threshold reached adds one plant to browse. |
| bite | 5 | Individuals taken from each selected plant. |

The roaming herd can feed outside the patch. Local food determines what gets bitten, without limiting the herd itself. Resident animals still need local providers. Changing settings on a released deck requires a replay compatibility review.

### Stepping back at the Beaver pond

A new wild pond seed can end in `!valley1`. The deal omits this marker. The nursery rotates among the three scarcest eligible plants, avoiding the last when possible. An explicit nursery target still wins.

In chapter five the first Step back payment (short code `V`) stops training, recruitment and automatic pulls. The weed schedule changes to one attempt every third turn, cycling through plant invaders. Pests keep their own schedule. At the start of that turn ten thriving plant kinds, twenty plant kinds and two thriving wetland plants at marsh level or higher each add 25 percentage points of resistance. The seed and turn determine the draw. This is a trial calibration. [Evidence and limitations](game-design.md#the-valley-without-us-trial).

Payments three and six release one group each, keeping at least one. Starting the turn after payment six, a manual pull, remaining weed or loss breaks the ten-turn streak. Once earned, the achievement stays. Run `npx tsx app/sim/audit/valley.ts` for the paired comparison.

## Oyster reef

The [harbor records](knowledge/new-york-harbor.md) show wild settlement on unseeded surfaces. A survey records arrivals. It cannot cause them or tell us which adults produced them. This development patch covers New York Harbor, with Soundview as the field example. The following counts, costs and time steps are game assumptions.

- Select Oyster reef on the Pennsylvania map and enable the coastal guide and development places. Both long modes start with four older oysters and smooth cordgrass. Tides exchange water each turn. The reef stays wet. For the six filter feeders with sources in the deck, suspended food renews without adding a species or a scored link.
- In [settlement.ts](../app/src/lib/settlement.ts), two effort buys one shell surface, up to three. Once shell is down, three effort delivers three young, once per turn. A survey costs one, once per turn. Graphs and Story preserve the counts before the turn ends.
- After feeding, the colony loses a quarter rounded down, at least one if present. Up to nine survivors enter the older group. On ordinary turns a seeded draw below 0.25 brings no new oysters. Otherwise the draw selects one to three wild young, capped by shell surfaces. Poor settlement prevents arrivals for that turn. Shell persists through losses.
- Keep the colony alive for three turns without a delivery and survey wild young on two distinct turns in that run for 12 points. A delivery or a total loss clears that evidence. The bonus measures what was observed in play. It does not certify restoration.
- Chapter one needs ten surveys on turns with wild young. These observations stay on record. Chapter two needs both age groups, 15 turns without a delivery or collapse and eight positive surveys in that run. Chapter three asks for eight hunters with prey and six turns without losses in that chapter. The last test requires 22 turns of independence, 12 positive surveys during the run and both ages present. Runs carry across chapters. Development patches do not open other places or count as the first published start.
- Replay letters are `H` for shell, `T` for delivery and `R` for survey. With the guide loaded, try `oyster_reef/wild/long-p3100/24/HeTR`. The old trial address opens this place on the map.
