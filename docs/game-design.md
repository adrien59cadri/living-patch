# Build a Patch: how the game works and why

The rules are in `app/src/lib/game.ts`, the kinds of land in `app/src/lib/settings.ts`. Change this file whenever a rule changes.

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
3. **Act**, once per turn, for 10 turns:
   - **Add** a species, if the patch has what it needs and you have the effort.
   - **Wait** to save effort and keep the same cards.
   - **Swap all** the cards.
   - **Pull out** the invasive plant once it has arrived.
4. **See the web grow**: the species pops in and its links draw themselves.
5. **Survive** two known events: the invasive plant arrives after turn 4, and blight kills the most relied-on plant after turn 8.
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

## What changes from day to day
- **Land**: woods, meadow or creek, in turn. Based on `habitat` in the data.
- **Starting plants**: three, from that kind of land where possible. One is always at risk from the invasive plant.
- **Invasive plant**: a different one each day.
- **Cards**: about 30 a day out of the species recorded in the valley. The row always has two that could live in the patch, while the deck still has them.

## Rewards
| Reward | Points |
|---|---|
| Animal by its step in the food chain | 2, 5, 9 |
| Each link between two species | 1 |
| Threatened species | 2 |
| No animal leaves when the blight strikes | 10 |

- **Plants score nothing alone.** They are the investment.
- **Moments**: points float up as they are earned, longer chains and a patch that holds get their own message, and stars fill in along the way.
- **Stars**: at 30%, 55% and 80% of the best score a search can find for that puzzle, so every day is fair.
- **Weak puzzles are dealt again**: when the best score is too low, or adding anything at random does nearly as well.

## Art style: flat paper cut-outs
Chosen because it is easy to keep consistent, needs no artist, and loads fast on a phone.

- **2D for now.** Isometric or another flat trick for depth is fine later. No real 3D.
- **Land**: flat shapes with soft edges and no outlines, textures or gradients, drawn as SVG in code. One layer of shadow at most.
- **Species**: the real photo in a round white frame, always. People should recognise the animal outdoors.
- **When a photo is missing**: one flat silhouette per kind of species. The emoji used today are a stand-in, because they look different on every phone.
- **Colour**: a few tones each for woods (deep green), meadow (straw yellow) and creek (blue-green), on the app's stone background. Red only for harm, amber only for reward.
- **Movement**: short and only to show what changed. None when the device asks for reduced motion.

**Where pictures come from.** There is no artist and no image storage, so nothing is uploaded or bought:
1. **Existing photos first**: species photos load straight from Wikimedia, with credit. It also has photos of Pennypack Creek for the start screen. Check the licence of each.
2. **Silhouettes** from [PhyloPic](https://www.phylopic.org) where a photo is missing: free, small, and mostly public domain. Prefer those that need no credit.
3. **Simple shapes in code** for everything else, such as land, effort and setbacks.

Not done yet: land shapes behind the web, silhouettes in place of emoji.

## Keeping it varied
`app/src/lib/__tests__/gameVariety.test.ts` plays 120 days of real puzzles. Run it with `cd app && npx vitest run gameVariety`; it prints the numbers.

| Scenario | Must hold |
|---|---|
| Day to day | Under 30% of cards shared with the day before, never the same land or invasive plant twice running |
| Different starts | Over 70% of animals take at least twice the effort on some days than on others |
| Within a patch | More than two openings can earn two stars, and lead to different patches |
| Choice | A real choice on over 75% of turns |
| Ways of playing | No single style is best alone on half the days, and suiting the day beats any one style by over 5% (measured: 8 to 11%) |

Also check by simulation that planning a few turns ahead beats random play. With these numbers: about 21 points against 14.

## What we tried
- **Resting a third of the species each day**: more variety, but it hid the species that matter most here. Dropped.
- **Animals costing 1 more per step**: price almost never changed a decision.
- **Animals costing 3 more per step with 2 effort a turn**: often only one card was affordable, so everyone played alike.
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
- The two events always come on the same turns. Varying them, or adding others, would do most for variety now.
- Being eaten never removes a species.
- The valley's most recorded species are not all in the dataset yet, such as song sparrow, bluegill, mayapple and spring beauty.
- Shaping the land by actions, and more regions: see `game-plan.md`.
