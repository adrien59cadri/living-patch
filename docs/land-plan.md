# Plan: land that changes

December 2026. Steps 1 and 3 are built: light in the data and the app, and the Backyard wood (`light.ts`). Steps 2, 4 and 5 are not. It makes "shape the land" in `roadmap.md` concrete, and is what the shaded backyard wood in `places.md` needs.

## The idea
A habitat is not chosen, it is **the result of the ground at that moment**. Change the light or the water, and a wood becomes a wet meadow, with other life in it. Three things change the ground: what the player does, what lives there, and setbacks.

We already have two halves of this, built apart: water at the Beaver pond (`water.ts`, 0 to 3) and trees closing in on the Meadow (`growth.ts`, 0 to 3). Growing trees *are* light going away. So this plan mostly joins them.

## What the ground is made of

| | Steps | Changes during a game? |
|---|---|---|
| **Light** | 0 deep shade, 1 part shade, 2 gaps, 3 full sun | Yes |
| **Water** | 0 dry or normal, 1 damp, 2 marsh, 3 pond. As today | Yes |
| **Leaf litter** | 0 bare, 1 thin, 2 deep | Yes, but later: see step 5 |
| **Acid soil, rocky slope** | A fact about the place | No. Gardeners rarely change it for good |

The name on screen comes from light and water, so the player sees the place turn into something else:

| | Deep or part shade | Gaps | Full sun |
|---|---|---|---|
| **Dry or normal** | Woods | Open woods | Meadow |
| **Damp** | Damp woods | Streamside thicket | Wet meadow |
| **Marsh** | Swamp | Shrub swamp | Marsh |
| **Pond** | Shaded pool | Pond | Pond |

## What changes it

| | Light | Water | Litter |
|---|---|---|---|
| **Player** | Fell or girdle a tree, plant one, mow | Dam, drain | Leave the leaves, leave dead wood |
| **Species** | Big trees shade as they grow in number. Beavers fell them. Deer and voles hold back young trees | Beavers | Trees drop leaves. Earthworms eat them |
| **Setbacks** | Blight, a storm that throws trees | Dam break, dry year | Flood |

- A species counts by its **number**, which the game already keeps: a few oaks are not a canopy
- Changes go **one step at a time, with a warning turns ahead**, as the trees in the Meadow do now
- Leaving a felled tree as dead wood is offered first ("nature's way first")

## What it does to species
Same three fits as today: at home, less room, or can't live here. New is that a species at the wrong light becomes **at risk**, the word players know since rules 15, before it leaves.

**Light helps weeds too.** In oak woods at Gettysburg, cover on the ground rose from 38% under closed trees to 50% in small openings and 75% in large ones (K39). In New York, places where beavers felled trees had more invasive plants (K34). So opening the trees with ivy or burning bush around must cost something, and the best move is often to weed first, then open, then plant.

## Data
- **Light for each plant**: a new `light` field, a list of `sun`, `part_shade`, `shade`. The [NC State plant database](https://plants.ces.ncsu.edu/) has it for 106 of the 113 Eastern Pennsylvania plants we had, with soil drainage for nearly all of them and acidity for most. One source keeps it consistent
- **Its limits**: it says what grows well in a garden, in North Carolina. Half of the plants are "sun or part shade", so it tells apart meadow and forest-floor plants better than the ones between. We compared 21 with [Illinois Wildflowers](https://www.illinoiswildflowers.info/): 20 agree. For Japanese knotweed NC State says only full sun, the other that it also grows in light shade
- **Animals** follow their food and homes, and `habitat`. They need no light of their own

## Steps
Each can be merged alone.

1. **Light in the data and the app.** Shown on each plant's page, and a light filter on the Plant page. Useful without the game
2. **One `land.ts`** in place of `water.ts` and `growth.ts`, giving the ground its name. No rule changes: old games must replay the same
3. **The backyard wood**, a deck that starts in shade. Moves: fell, girdle, plant. New `LONG_RULES`
4. **Patches that turn into each other**: pond to meadow to woods in one game, with light and water both moving
5. **Leaf litter**, only once there are studies to base it on. Earthworms are the story worth telling: they are not native to much of the north, and they eat the litter

## Risks
- **Too much to follow.** Two dials at most on screen. Litter has to earn its place, or stay out
- **One patch, one light.** A real wood has a gap here and shade there. "Gaps" as a step stands in for that. Only a map of zones would do better, and that is a much larger change
- **A single best state.** If open woods hold the most species, everyone will end there. Check by simulation that shade, gaps and sun can each win
