# Build a Patch: where it could go

A proposal, not a commitment. `game-design.md` describes the game as it is now.

## The focus now
**One biome that feels like the Pennypack valley, played with cards, fun on a phone.** Decided so far:
- Shaping the land is a later feature, not the next step
- Real places as levels are a long-term extra, like an expansion
- More regions come later too. The game already has a place to choose them, fixed to Pennypack for now

## What the game should feel like
**You don't collect animals. You make a place they choose.** The best moment should be an animal turning up because of something you did three turns ago.

Every stage has to pass the same tests:
- Playable with one thumb, upright, in 5 to 10 minutes
- A new player makes a sensible first move within 30 seconds, without reading rules
- Planning beats random play, and `gameVariety.test.ts` still holds
- Links, needs and prices come from real data

## Short term: make today's game easier and livelier
1. **A guided first game**: six steps that teach plant, plant eater, hunter, effort and deer by doing it. *Built*
2. **Undo** the last turn, so trying things is safe. *Built*
3. ~~Show what if~~: *dropped. Seeing points before a move takes away the puzzle. What was possible is shown at the end instead*
4. **Setbacks that vary**: flood, drought and hungry deer, on changing turns and always announced. *Built: one per puzzle, besides the invasive plant*
5. **Looking after the land**: 16 turns with several moves in each. Reduce the deer, fence plants, pull out invasive plants, invite volunteers. Each gain and loss is explained after the move. *Built*
6. **A wish of the day**: "Bring back the wood duck". A clear goal beats a number. *Built, with five kinds*
7. **Field journal**: every species you have brought in, with a streak for daily play

Why first: all fit the current screen, and events are the biggest gap in variety.

## Mid term: a richer Pennypack
- **The valley's own cast**: add the most recorded species still missing, with sourced links. *Added: 32, among them song sparrow, mayapple, spring beauty and redbreast sunfish. Then 11 migratory birds*
- **Seasons** (*on hold: too complex for now, and they need much more data*): one game is one year, and winter is the exam. The full plan, with a simulation, is in [`seasons-plan.md`](seasons-plan.md). It also covers rooting time, water storage, seed bank, spread, and keeping a player's profile
- **More setbacks**, once the first three prove fun
- **Animals that arrive by themselves** when the patch suits them, tried in the card game first

## Later: the land becomes the board
A new way to play, built beside the current one until it proves more fun.

- **A small map** of about 12 to 16 tiles in the valley: creek, bank, woods, meadow, lawn. Seen from above, drawn in 2D, filling the width of a phone
- **You act on land and plants**, for effort: dig a pond, let the grass grow, leave dead wood, plant an oak, pull invasives
- **Animals arrive by themselves** at the end of a turn, when their food and habitat are near each other. Silhouettes at the edge show who is close, and what they still lack
- **Neighbours matter**: a bird that nests in woods and feeds in meadow needs the two side by side
- **Species change land**: beavers flood a tile, big trees shade the one next to them
- **Seasons as rounds**: spring, summer, autumn, winter. The data already has active seasons. Winter tests the patch, in place of the blight

Why: placing things is more fun than picking from a row, it is easier to read than a web of lines, and "harder to bring in" needs no price list because the land shows it. The food web stays as a second view.

**Needs**: habitat grouped more finely, a few traits per species (needs water, dead wood, large trees), each with a source.

## Long term: look after the valley
- **A patch that lasts**: come back each day to a place that has grown, with yearly goals such as bringing back a lost species
- **Outside and inside the game meet**: a species ticked in the life list starts a game with a bonus
- **Share a patch**: send yours as a puzzle for a friend to improve
- **More regions**, each with its own recorded species and land
- **Extra, like an expansion: real places** along the Pennypack as levels, from a mown lawn to old woods, each with its own problem

## Look
Decided: flat 2D paper cut-outs, described in `game-design.md`. Isometric is an option if the land board is built. No real 3D. Ordinary web elements and SVG until something needs canvas.

## Setbacks: more challenge from weather, soil and people
Restoration is mostly dealing with setbacks. These come from Mossy Earth's projects and field reports, turned into game ideas. In every case the trouble is announced, and there is something to do about it.

| What happens in real projects | In the game |
|---|---|
| Storms and floods stopped work at a riverside site in Portugal ([Wilder Mira](https://www.mossy.earth/projects/wilder-mira)) | **Flood**: by the creek, bare ground washes away. Plants on the bank hold it |
| Log barriers filled with wood chips hold soil on cleared slopes, with acorns sown alongside (Wilder Mira) | **Erosion and poor soil**: planting costs more until you lay logs. Clearing invasives leaves bare soil, so plant straight after |
| Cut eucalyptus can grow back from the stump, so ways to stop it are being tested (Wilder Mira) | **Regrowth**: an invasive pulled once comes back weaker, unless something native takes its place |
| Non-native grass smothers saplings and is cut at intervals. The hope is that clusters of trees will shade it out ([Wilder Yasuní](https://www.mossy.earth/projects/wilder-yasuni)) | **Tree islands**: plants grouped together protect each other, while single ones struggle |
| Young trees die: 71% had survived in one count, and capybara damaged others (Wilder Yasuní) | **Browsing**: deer eat unprotected saplings. Fence them, or bring in thorny cover. *Built, with reducing the herd* |
| Soil fungi are being tested as a help for planted birch ([forest fungi trial](https://www.mossy.earth/projects/restoring-forest-fungi)) | **Living soil**: fungi make trees near them sturdier. The data already has them |
| After a severe wildfire, beaver-like dams helped slow a river, and beavers moved in beside them ([Poudre watershed](https://www.mossy.earth/projects/reviving-the-upper-poudre-watershed)) | **Fire or drought**: hold water with small dams. Do it well and the beaver comes by itself |
| Drained land is rewetted by closing ditches or digging channels ([Mýrar](https://www.mossy.earth/projects/restoring-ancient-wetlands), [Danube wetlands](https://www.mossy.earth/projects/restoring-wetlands)) | **Drained land**: close a ditch and a dry tile becomes marsh. Dry-land plants there suffer |
| A mild winter without frost made it hard to move machines onto the peat (Mýrar) | **Wrong weather**: some actions only work in some seasons |
| A disappearing pond was to be dug larger, to last at least 30 years ([newt pond](https://www.mossy.earth/projects/great-crested-newt-pond-restoration)) | **Ponds fill in**: small ones silt up, so size is a real choice |

**How to use them**
- **Two at a time**, drawn from about eight, so each puzzle has its own problem
- **Announce, then strike**: always at least two turns to prepare
- **More than one answer**: spend effort now, choose tougher plants, or accept the loss
- **A setback can open a door**: floods bring creek species, and dead trees bring woodpeckers
- **Short term**: flood, drought and deer fit today's card game. Soil, ditches and tree islands need the map
- **"Try it both ways"**: Mossy Earth tests methods side by side. At the end, show what the patch would have been without your best move

These examples come from Portugal, Ecuador, Iceland and elsewhere. Before building one, find a source showing that it happens in the Pennypack valley, and which local species resist it.

## Proposals to decide
Each one waits for an answer: now, later or no. "Knowledge" means a source or a simulation backs it, "gut feeling" means nobody has tested it.

| # | Proposal | Based on | Answer |
|---|---|---|---|
| 1 | **Streamside planting**: enough creek plants on the bank hold it, so a flood does no harm | Knowledge that buffers are planted here and that [young ones are sensitive to floods](https://extension.psu.edu/springtime-in-riparian-buffers-flooded-with-challenges-and-opportunities). The number needed is a guess | |
| 2 | **Weather**: a forecast for the next few turns. A dry spell makes planting dearer, rain makes it cheaper | Gut feeling. Drought and floods do happen here | |
| 3 | **Soil**, one bar for the whole patch, that sets how fast plants gain strength: pulling out invasives or a flood leaves bare soil. Planting there costs more until logs or mulch are laid | Seen in a Mossy Earth project in Portugal. Not checked here | Proposed next, after strength |
| 4 | **Small dams**: slow the creek, which softens both flood and drought and lets in wetland species | Tried in [North Carolina](https://ncseagrant.ncsu.edu/coastwatch/leave-it-to-beaver-dams). No Pennsylvania source found yet, so research first | |
| 5 | **Young plants** are weak. *Built as strength: 1 to 3 dots for plants and animals, see `game-design.md`* | Knowledge: drought and deer [slowed young trees](https://czo-archive.criticalzone.org/images/national/associated-files/Christina/Field%20Areas/StroudPreserveBufferBrochure_Oct2007.pdf) at the Stroud Preserve | Now |
| 6 | **Goodwill**: neighbours join when the patch does well, in place of buying volunteers | Gut feeling. Works in any country | |
| 7 | **Running a nonprofit**: money, grants, donors | Gut feeling, and advised against: more rules that teach less about nature | |
| 8 | **Animals arrive by themselves** when the patch suits them | Gut feeling, the biggest change to how the game feels | |
| 9 | **Losses shown one by one** on the web | Gut feeling | |
| 10 | **Field journal** of species brought in, without streaks | Knowledge: streaks can feel like a chore | |
| 11 | **A map** with land to shape | Gut feeling. Decided for later | Later |
| 12 | **Seasons** | On hold: needs much more data | Later |
| 13 | **Store links shared by two regions once** | Knowledge: 585 of 693 Maryland to Maine links are copies | |
| 14 | **France and Florida in the same file format** as the other regions | Knowledge | |

## Order and checkpoints
1. Ship effort, settings and Pennypack
2. The guided first game, undo, setbacks, and looking after the land
3. The valley's missing species. Seasons are on hold
4. Have 5 people play. **Go on to the land board only if** they come back to the card game unprompted
5. Then a rough map with about 20 species and plain shapes, before any art

**Biggest risks**: the map becoming too fiddly on a small screen, art taking longer than rules, and sourced habitat needs being slow to collect.
