# Build a Patch: how the game works and why

The rules are in `app/src/lib/game.ts`, the kinds of land in `app/src/lib/settings.ts`, the setbacks in `app/src/lib/setbacks.ts`, and the words that explain points in `app/src/lib/points.ts`. Change this file whenever a rule changes.

## The idea
Players rebuild a patch of the Pennypack Creek valley, near Philadelphia. They should come away knowing that animals depend on particular plants and on each other, and that a varied web survives trouble.

**Principles**
- **Real relationships only.** Links, needs and prices come from the dataset. If the game feels wrong, fix the data or the rule, never invent a link.
- **Key species may repeat.** Oaks and cherries hold this valley together, so they can turn up often. What should change from day to day is what is hard to bring in.
- **The start matters.** The same animal should be easy in one patch and hard in another.
- **Learn before you commit.** Every card can be read in full for free.
- **Looking after the land is half the game.** Restoration is mostly managing deer and invasive plants, so adding species alone should do badly.
- **Dangers are announced, answers are not.** Players see what is about to be harmed. They see who would leave, and points only after they act. What was possible is shown at the end, so a patch is worth playing again.

## The loop
A game is 16 turns and about 40 decisions.

1. **Look** at the land, the starting plants, the deer, what is on its way, and five cards.
2. **Read** about any species for free.
3. **Spend effort** on as many of these as you like:

   | Move | Effort | What it does |
   |---|---|---|
   | Add a species | see below | Only if the patch has what it needs |
   | New cards | 1 | Replaces all five |
   | Reduce the herd | 3 | Two fewer deer |
   | Fence a plant | 1 | Deer can't reach it for the rest of the game |
   | Pull out an invasive plant | 2, then 1 more for each step it has spread | Removes it |
   | Get ready for a flood or a drought | 3 | It does no harm, but there is no bonus |
   | Invite volunteers | 6, then 9, then 12 | 1 more effort every turn |

   **Undo** takes back the last move, once, so slips are safe but the cards to come stay a secret.
4. **End the turn**, and the land has its own:
   - Invasive plants each take a dot of strength from one plant for every step they have spread, then spread one more, up to 3
   - A plant that was pulled out is back after 4 turns, unless a plant was added since. With 3 deer or more it takes two
   - Deer bite: nothing below 3, a dot off one plant from 3, off two from 5. They take those they like best first, then the most recently planted
   - Whatever was left in peace grows, see Strength
   - The herd grows by one every second turn, up to 6
   - You gain 4 effort, plus 1 for each volunteer group. Effort you don't spend is kept
5. **Survive** what is announced: an invasive plant after turn 2 to 4, another after turn 7 to 9, and a setback after turn 11 to 13.
6. **Finish** with stars, a best score, and a result to share. A new patch comes each day, the same for everyone.

**The choices this should create**
- Spend now on species, or on volunteers that pay back later
- Keep the herd small for good, or fence the few plants that matter
- Pull out an invasive plant at once, or finish a food chain first and pay more later
- Which plants to risk near deer, when their favourites also feed the most animals

## Strength: age and numbers in one
Every species has 1 to 3 dots, shown under its photo. For a plant they stand for age, for an animal for how many there are.

| Dots | Plant | Animal |
|---|---|---|
| 1 | Just planted | A few have arrived |
| 2 | Rooted. Starting plants have this | Settled |
| 3 | Mature | Thriving |

- **Plants grow** when left in peace: 2 turns to root, 3 more to mature. **Animals grow** at the same pace while they have two or more foods here.
- **Only a rooted plant feeds a newcomer**, so planting early pays off. An animal already there can live on any plant.
- **Harm takes dots**: deer and invasive plants 1 a turn, a flood or drought 2, the blight all of them. A bite also starts the growing over. With no dots left a species is gone.
- **Hungry animals hold out**: without what it needs, an animal loses a dot a turn. A settled one can be saved, one that just came leaves at once.
- **Nothing extra is saved**: strength is worked out by replaying the moves, so undo and shared games keep working.

**Why these numbers.** Simulated over 14 to 20 days per version. When a flood or drought took 1 or 2 dots and the old bonus rule stayed, a careful player earned the setback bonus nearly every day, against 57% before. Taking all 3 dots restored the challenge but made growing pointless. Now 2 dots with a stricter bonus gives 65%. The same player loses 1 to 2 species a game, instead of 3.

**What is real**: young trees are the vulnerable ones. Drought and deer [slowed them at the Stroud Preserve](https://czo-archive.criticalzone.org/images/national/associated-files/Christina/Field%20Areas/StroudPreserveBufferBrochure_Oct2007.pdf) in Pennsylvania. The number of dots and turns is made up.

## Effort: what it costs to bring a species in
Start with 5, gain 4 each turn. These are the prices of species.

| What | Effort |
|---|---|
| Plant or fungus | 1 |
| Animal that eats plants | 3 |
| Animal that hunts it, then one that hunts that | 5, then 7 |
| Threatened animal | 1 more |
| Belongs in another kind of land | plant 1 more, animal 3 more |
| Each food in the patch beyond the first | animal 1 less, never under 2 |

So the way to make an animal cheap is to plant what it eats, in the land it belongs to. The details sheet spells out each price.

## Easy, Normal and Hard
The same patch and cards each day, with a multiplier on effort. Changing level starts or goes back to that level's own game, so nothing is lost.

| Level | Multiplier | At the start | Each turn | Best game found, on average |
|---|---|---|---|---|
| Easy | 1.5 | 8 | 6 | About 155 points |
| Normal | 1 | 5 | 4 | About 111 |
| Hard | 0.75 | 4 | 3 | About 80 |

- **Prices, deer and what volunteers bring stay the same**, so Hard is about choosing what to let go.
- **Stars**: Easy keeps Normal's, so they are easier to reach. Hard has its own, set by what that much effort can do.
- **The wish** was possible on 10 of 20 days tried on Hard, and the rules say it isn't always. Puzzles are chosen on Normal.

## Setbacks
Each patch has one, late in the game, on top of the deer and the invasive plants. It is announced from the first turn, and plants at risk are marked.

| Setback | Where | What it takes | How to answer |
|---|---|---|---|
| Blight | woods, meadow | The plant most animals rely on | Give them more than one source |
| Flood | creek | 2 dots from plants that don't grow by water | Creekside or mature plants, or logs to hold the bank |
| Drought | everywhere | 2 dots from plants that only grow on wet ground | Mature plants, ones that also grow elsewhere, or stored water |

- **Protecting costs 3 effort and gives up the 10-point bonus.** It is the safe choice; a patch that holds by itself is the better one.
- Animals are never hit directly. They weaken and leave when what they need is gone.
- **The bonus is for losing nothing to it**: no plant goes and no animal loses its food. The blight always kills its plant, so there only the animals count.

**Where the facts come from**
- **Flood and drought** use `habitat` from the dataset. Simplified: a real flood or drought harms some of these plants and spares others.
- **What deer eat**: first their favourites, from `app/src/data/deer.json`, then any plant the dataset says white-tailed deer eat. Favourites are the plants rated C or D in [Rutgers bulletin E271](https://extension.rutgers.edu/deer-resistant-plants), from northern New Jersey. Black cherry is left out; the file says why.
- **They happen here**: flooding and bank erosion in the [Pennypack Creek study](https://tyler.temple.edu/sites/tyler/files/p/PPCreek_ExecSum.pdf), a [drought watch in the southeast of the state](https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf) in autumn 2024, and [two decades of planting trees among deer](https://er.uwpress.org/content/30/1/59) in the Pennypack Preserve. The Pennypack Trust [fences deer out](https://storymaps.arcgis.com/stories/93717060116148d58b0f277366603ce2) of gaps and old fields, and [volunteers clear invasive plants](https://6abc.com/post/earth-day-trees-nature-forest/10495848/) there. The state reduces herds with [extra hunting permits](https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management.html) where forests can't grow back.
- **Simplified**: numbers of deer, how fast they increase and what things cost are game rules, not measurements. White-tailed deer is not a card, because it is the herd

## The guided first game
Six steps by the creek: add cattail, end two turns while it roots, add the muskrat that eats it, then the mink that hunts the muskrat, and answer the deer. They bite a dot a turn off the black willow, and the beaver depends on it. Reducing the herd and fencing the willow both work, and the end says how they differ. Only one card can be added at a time, so nobody can go wrong. The finish names what the real game adds: invasive plants, setbacks and wishes. New players see it first and can skip it. It can be opened again from How to play. See `app/src/lib/guide.ts`.

## What changes from day to day
- **Land**: woods, meadow or creek, in turn. Based on `habitat` in the data.
- **Starting plants**: four, from that kind of land where possible. One is always at risk from an invasive plant.
- **Invasive plants**: two, both different from the day before.
- **Setback**: a different kind from the day before, and at least one plant at risk from the start, except from blight.
- **Timing**: every event moves by a turn or two.
- **Wish**: see below. Never the same kind as the day before.
- **Cards**: about 48 a day out of the species recorded in the valley. The row always has two that could live in the patch, while the deck still has them.

## Rewards
| Reward | Points |
|---|---|
| Animal by its step in the food chain | 2, 5, 9 |
| Each link between two species | 1 |
| Pillar of the patch: a species with 5 links here, or 3 for a keystone species | 3 |
| Threatened species | 2 |
| No animal leaves when the setback strikes, without paying to stop it | 10 |
| The wish came true | 10 |
| Each step an invasive plant has spread, until it is out | −2 |

- **Plants score nothing alone.** They are the investment.
- **Pillars reward depth.** A few species that many others depend on are worth more than many loose ones, and losing one hurts. White oak, red oak, black cherry and meadow vole are the most common, without having been picked by hand. They make up about 17% of the best scores.
- **Keystone and well connected are two things.** A keystone species changes a lot for others; that is a judgement recorded in the data, with a reason. Links are only counted. The two overlap, but [links alone are a weak guide to which species matter most](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008267/). So links earn the reward, and keystones earn it sooner. For plants the overlap is strong: [about 14% of plant genera support over 90% of moths and butterflies](https://pmc.ncbi.nlm.nih.gov/articles/PMC7666120/).
- **Moments**: points float up as they are earned, longer chains and a patch that holds get their own message, and stars fill in along the way.
- **Stars**: at 35%, 60% and 85% of the best score a search can find for that puzzle, so every day is fair.
- **Weak puzzles are dealt again**: when the best score is too low, or adding anything at random does nearly as well.

## The wish of the day
One goal besides points, worth 10, judged when the game ends. It is there so that the same way of playing is not always right. Rules in `app/src/lib/wishes.ts`.

| Wish | What it asks of you |
|---|---|
| Bring back a species, such as the wood duck | Find its food, and be ready when its card comes. It is among the first 24 cards |
| Finish with 8 animals, without reducing the herd | Fences instead of culls |
| Finish with 5 birds, mammals or insects | Pass up better cards |
| Never have more than 3 deer | Culls instead of fences, all game |
| Finish with 4 hunters | Build food chains upward |

- **It can always come true.** A patch is only dealt when the computer's best game grants the wish as well. `gameVariety.test.ts` checks this for 120 days.
- **It is not a gift.** Simple ways of playing get it on about half the days. The two deer wishes each suit one way of playing and rule out the other.
- **No streaks or missed-day penalties.** In a [survey of 178 players](https://doi.org/10.1145/3549489), daily rewards were motivating for some, and a chore or a fear of missing out for others. So a wish is part of a game you wanted to play, never a reason you have to.

## Explaining the points
Players should always know why they did well or badly, but only after the fact. Every place uses the same sources: food chains, links, pillars, threatened species, the setback, the wish and invasive plants.

- **Before a move**: the cost, the links and the dangers. Not the points, or playing becomes picking the highest number.
- **After every move**: a box under the score lists each gain and loss with its reason, such as "Food chain: Cattail → Muskrat → Mink" or "White Oak was eaten by deer". The lines always add up to the change in score, which `points.test.ts` checks.
- **A move without points says what it was good for**, such as the animals a plant lets in.
- **When species are lost**: the box says how many and sums up what caused what, such as "Little Bluestem was eaten by deer → Grasshopper and House Wren left". Below that, and each animal names what it depended on: "Vole left: Oak was its last food here". A player once blamed pulling out a plant for a chain of losses that ending the turn had caused.
- **Before a loss**: each danger says how many animals would leave with the plants it takes, a line above the cards says how many species go if the turn ends now and opens to say which and why, and tapping a species says who depends on it. Losses are announced in full. What a move would earn is not.
- **Why a species is at risk**: tapping it, or a card on offer, lists each reason it could go: what takes it, when, why this one, and what helps. Animals about to leave are marked ⚠️ on the web, and those about to go hungry 🍽️, not only the plants they lose. An animal with one source left says so before anything threatens it. The words are in `app/src/lib/risks.ts`, and `risks.test.ts` plays whole games to check that nothing ever goes without having been explained.
- **At any time**: the game log, with the score by source and every turn so far. It can be copied.
- **At the end**: the same table next to the best game found, what that game reached, and one tip about what cost the most. Not how it was done, so there is a reason to try again.

## Sharing a game
A game can be copied as a code and watched step by step by anyone who pastes it: every move and undo, the pause before each, and an answer to "How was it?". It shows where people hesitate, go back or lose everything, which simulations can't. See `app/src/lib/shareCode.ts`.

- **Nothing is sent by the app**, and there is no name or date of play in the code.
- **A code only works with the rules it was played with.** Raise `RULES_VERSION` in `gameStorage.ts` with every rule change, which also starts best scores again.

## Learning from it
The game should teach without getting in the way. A small ⓘ on each part of the land opens a note in three parts: what happens in real life, what the game makes up, and the sources. The same notes are listed at the end of How to play. They are in `app/src/lib/lessons.ts`.

- **Quiet**: never opened for the player, no points for reading.
- **Honest**: every fact has a source that was checked, and every note says what is simplified. No source, no fact.

## Art style: flat paper cut-outs
Chosen because it is easy to keep consistent, needs no artist, and loads fast on a phone.

- **2D for now.** Isometric or another flat trick for depth is fine later. No real 3D.
- **Land**: flat shapes with soft edges and no outlines, textures or gradients, drawn as SVG in code. One layer of shadow at most.
- **Species**: the real photo in a round white frame, always. People should recognise the animal outdoors.
- **Actions are buttons, always**: a border or a fill (`actionStyle.ts`). Underlined text only opens something to read.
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
| Pillars | 8% to 25% of the best score, more than half of them keystone species, and over 20 different ones |
| Choice | At least three moves to choose from on over 75% of turns, besides new cards and ending the turn |
| Looking after the land | Only adding species scores under half of what looking after the land does. Small herd and fences stay within 25% of each other |
| Ways of playing | No single style is best alone on half the days, and suiting the day beats any one style by over 5% (measured: 7%) |

Also check by simulation that planning a few turns ahead beats random play. With these numbers, over 60 days: only adding species 16 points, also pulling out invasive plants 29, and also managing the deer and inviting volunteers 78 (small herd) or 79 (fences). The computer's best is about 111.

## What we tried
- **Resting a third of the species each day**: more variety, but it hid the species that matter most here. Dropped.
- **Animals costing 1 more per step**: price almost never changed a decision.
- **Animals costing 3 more per step with 2 effort a turn**: often only one card was affordable, so everyone played alike.
- **Game length**: 10 turns felt short to players. Over 24 days, trying each move against guesses at the hidden cards scored 27 against 12 for random play at 10 turns, 31 against 15 at 12, and 35 against 20 at 14. At 15 turns a simple player gained almost nothing over a careless one, so 14 was the limit with one move a turn.
- **One move a turn**: longer, but still mostly picking a card. Spending effort on several moves a turn gives about 40 decisions, and makes looking after the land compete with adding species.
- **Cheap volunteers** (5, then 7 and 9): three groups were always right. **Fences at 2**: never worth it.
- **A herd that grows every turn**: nearly all effort went to deer.
- **Showing points on cards, or a preview of what a move would do**: dropped, because it takes away the puzzle.
- **"Finish with 1 deer or fewer" as a wish**: it could be bought on the last turn. "Never more than 3" lasts all game.
- **Invasive plants that stayed out for good once pulled**: easy, and not true to life. Replanting now matters, and more so where deer eat. That fits [a study in Maryland and Virginia](https://doi.org/10.1093/aobpla/plx046) and [seven years of repeated removal at Penn State](https://www.psu.edu/news/research/story/native-forest-plants-rebound-when-invasive-shrubs-are-removed). The numbers are ours.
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
- Being eaten by another animal in the patch never removes a species. Only the deer herd does.
- Bluegill is in the data but never a card: it was stocked here and is not native to streams that flow to the Atlantic ([USGS](https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=385)). The native redbreast sunfish plays that part.
- Some well recorded species are still missing, such as sensitive fern and Huron skipper.
- Shaping the land by actions, and more regions: see `game-plan.md`.
