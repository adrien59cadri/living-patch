# Build a Patch: how the game works and why

The rules are in `app/src/lib/game.ts`, the kinds of land in `app/src/lib/settings.ts`, the setbacks in `app/src/lib/setbacks.ts`, and the words that explain points in `app/src/lib/points.ts`. Change this file whenever a rule changes.

## The idea
Players rebuild a patch of the Pennypack Creek valley, near Philadelphia. They should come away knowing that animals depend on particular plants and on each other, and that a varied web survives trouble.

**Principles**
- **Real relationships only.** Links, needs and prices come from the dataset. If the game feels wrong, fix the data or the rule, never invent a link.
- **Key species may repeat.** Oaks and cherries hold this valley together, so they can turn up often. What should change from day to day is what is hard to bring in.
- **The start matters.** The same animal should be easy in one patch and hard in another.
- **Learn before you commit.** Every card can be read in full without using a turn.

## The loop
1. **Look** at the land, the starting plants, the invasive plant on its way, and five cards.
2. **Read** about any species for free.
3. **Act**, once per turn, for 14 turns:
   - **Add** a species, if the patch has what it needs and you have the effort.
   - **Wait** to save effort and keep the same cards.
   - **Swap all** the cards.
   - **Pull out** the invasive plant once it has arrived.
   - **Protect** the patch from the setback that is coming.

   **Undo** takes back the last turn, once, so trying things is safe but the cards to come stay a secret.
4. **See the web grow**: the species pops in and its links draw themselves.
5. **Survive** two known events: an invasive plant after turn 4, 5 or 6, and a setback after turn 10, 11 or 12.
6. **Finish** with stars, a best score, and a result to share. A new patch comes each day, the same for everyone.

## Effort: what it costs to bring a species in
Start with 4, gain 3 each turn.

| What | Effort |
|---|---|
| Plant or fungus | 1 |
| Animal that eats plants | 3 |
| Animal that hunts it, then one that hunts that | 5, then 7 |
| Threatened animal | 1 more |
| Belongs in another kind of land | plant 1 more, animal 3 more |
| Each food in the patch beyond the first | animal 1 less, never under 2 |

So the way to make an animal cheap is to plant what it eats, in the land it belongs to. The details sheet spells out each price.

## Setbacks
Each patch has one, announced from the first turn. Plants at risk are marked in the web and on the cards.

| Setback | Where | What it takes | How to answer |
|---|---|---|---|
| Blight | woods, meadow | The plant most animals rely on | Give them more than one source |
| Hungry deer | woods, meadow | Plants deer damage badly | Plants they avoid, or a fence |
| Flood | creek | Plants that don't grow by water | Creekside plants, or logs to hold the bank |
| Drought | creek | Plants that only grow on wet ground | Plants that also grow elsewhere, or stored water |

- **Protecting costs 3 effort and a turn, and gives up the 10-point bonus.** It is the safe choice; a patch that holds by itself is the better one.
- **Measured over 72 days**: the best play protects in three quarters of floods, a little under half of deer and droughts, and never needs to in a blight. So it is a real choice.
- Animals are never hit directly. They leave when what they need is gone.

**Where the facts come from**
- **Flood and drought** use `habitat` from the dataset. Simplified: a real flood or drought harms some of these plants and spares others.
- **Deer** use `app/src/data/deer.json`: plants rated C or D in [Rutgers bulletin E271](https://extension.rutgers.edu/deer-resistant-plants), from northern New Jersey. Black cherry is left out; the file says why.
- **They happen here**: flooding and bank erosion in the [Pennypack Creek study](https://tyler.temple.edu/sites/tyler/files/p/PPCreek_ExecSum.pdf), a [drought watch in the southeast of the state](https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf) in autumn 2024, and [two decades of planting trees among deer](https://er.uwpress.org/content/30/1/59) in the Pennypack Preserve.

## The guided first game
Three turns by the creek: cattail, then the muskrat that eats it, then the mink that hunts the muskrat. Only one card can be added at each step, so nobody can go wrong. New players see it first and can skip it. It can be opened again from How to play. See `app/src/lib/guide.ts`.

## What changes from day to day
- **Land**: woods, meadow or creek, in turn. Based on `habitat` in the data.
- **Starting plants**: three, from that kind of land where possible. One is always at risk from the invasive plant.
- **Invasive plant**: a different one each day.
- **Setback**: a different kind from the day before, and at least one plant at risk from the start, except from blight.
- **Timing**: both events move by a turn or two.
- **Cards**: about 30 a day out of the species recorded in the valley. The row always has two that could live in the patch, while the deck still has them.

## Rewards
| Reward | Points |
|---|---|
| Animal by its step in the food chain | 2, 5, 9 |
| Each link between two species | 1 |
| Threatened species | 2 |
| No animal leaves when the setback strikes, without paying to stop it | 10 |

- **Plants score nothing alone.** They are the investment.
- **Moments**: points float up as they are earned, longer chains and a patch that holds get their own message, and stars fill in along the way.
- **Stars**: at 30%, 55% and 80% of the best score a search can find for that puzzle, so every day is fair.
- **Weak puzzles are dealt again**: when the best score is too low, or adding anything at random does nearly as well.

## Explaining the points
Players should always know why they did well or badly. Every place uses the same four sources: food chains, links, threatened species, and the setback.

- **Before a turn**: the card shows the points, and its details list where they would come from.
- **After every turn**: a box under the score lists each gain and loss with its reason, such as "Food chain: Cattail → Muskrat → Mink" or "Silver Maple dried out in the drought". The lines always add up to the change in score, which `points.test.ts` checks.
- **A turn without points says why**, and what it was good for: a plant names the animals it lets in, waiting names the effort saved.
- **At any time**: the score by source, and every turn so far.
- **At the end**: the same table next to the best game found, and one tip about the largest gap.

## Art style: flat paper cut-outs
Chosen because it is easy to keep consistent, needs no artist, and loads fast on a phone.

- **2D for now.** Isometric or another flat trick for depth is fine later. No real 3D.
- **Land**: flat shapes with soft edges and no outlines, textures or gradients, drawn as SVG in code. One layer of shadow at most.
- **Species**: the real photo in a round white frame, always. People should recognise the animal outdoors.
- **When a photo is missing**: one flat silhouette per kind of species, from `app/src/data/silhouettes.json`. Emoji look different on every phone.
- **Colour**: a few tones each for woods (deep green), meadow (straw yellow) and creek (blue-green), on the app's stone background. Red only for harm, amber only for reward.
- **Movement**: short and only to show what changed. None when the device asks for reduced motion.

**Where pictures come from.** There is no artist and no image storage, so nothing is uploaded or bought:
1. **Existing photos first**: species photos load straight from Wikimedia, with credit. It also has photos of Pennypack Creek for the start screen. Check the licence of each.
2. **Silhouettes** from [PhyloPic](https://www.phylopic.org) where a photo is missing: free, small, and mostly public domain. Prefer those that need no credit.
3. **Simple shapes in code** for everything else, such as land, effort and setbacks.

Not done yet: land shapes behind the web, shapes in place of the emoji for land and setbacks.

## Keeping it varied
`app/src/lib/__tests__/gameVariety.test.ts` plays 120 days of real puzzles. Run it with `cd app && npx vitest run gameVariety`; it prints the numbers.

| Scenario | Must hold |
|---|---|
| Day to day | Under 30% of cards shared with the day before, never the same land, invasive plant or setback twice running |
| Different starts | Over 70% of animals take at least twice the effort on some days than on others |
| Within a patch | More than two openings can earn two stars, and lead to different patches |
| Choice | A real choice on over 75% of turns |
| Ways of playing | No single style is best alone on half the days, and suiting the day beats any one style by over 5% (measured: 8 to 11%) |

Also check by simulation that planning a few turns ahead beats random play. With these numbers: about 35 points against 20.

## What we tried
- **Resting a third of the species each day**: more variety, but it hid the species that matter most here. Dropped.
- **Animals costing 1 more per step**: price almost never changed a decision.
- **Animals costing 3 more per step with 2 effort a turn**: often only one card was affordable, so everyone played alike.
- **Game length**: 10 turns felt short to players. Over 24 days, trying each move against guesses at the hidden cards scored 27 against 12 for random play at 10 turns, 31 against 15 at 12, and 35 against 20 at 14. At 15 turns a simple player gained almost nothing over a careless one, so 14 is the limit for these rules.
- **Earthworms**: mostly introduced here, and the game leaves introduced species out.

## Places
A game is always played in one place, with only the species and links recorded there, however much data is loaded.

- **Settings decides what is available**: a place can be chosen once the data of its region is loaded.
- **The player picks one place.** The Play page shows it, and becomes a menu when there is more than one. Only the Pennypack Creek valley exists for now.
- **Same place, same day, same patch** for everyone, whatever else they have loaded. `places.test.ts` checks this.
- **To add a place**: add a file like `app/src/data/places/pennypack.json` and list it in `app/src/lib/places.ts`. Each place keeps its own games and best scores.

## Where the species come from
`app/src/data/places/pennypack.json` lists the species and explains the rule: research-grade iNaturalist records in the watershed, with a slightly wider area for sensitive species whose location is blurred. Small night-time insects are under-recorded, so missing from the list does not mean missing from the valley.

## Known limits and ideas
- Being eaten never removes a species.
- Bluegill is in the data but never a card: it was stocked here and is not native to streams that flow to the Atlantic ([USGS](https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=385)). The native redbreast sunfish plays that part.
- Some well recorded species are still missing, such as sensitive fern and Huron skipper.
- Shaping the land by actions, and more regions: see `game-plan.md`.
