# Build a Patch: where it could go

A proposal, not a commitment. `game-design.md` describes the game as it is now.

## What the game should feel like
**You don't collect animals. You make a place they choose.** The best moment should be an animal turning up because of something you did three turns ago.

Every stage has to pass the same tests:
- Playable with one thumb, upright, in 3 to 5 minutes
- A new player makes a sensible first move within 30 seconds, without reading rules
- Planning beats random play, and `gameVariety.test.ts` still holds
- Links, needs and prices come from real data

## Short term: make today's game easier and livelier
1. **A guided first game**: three turns that teach plant, plant eater, hunter by doing it
2. **Undo** the last turn, so trying things is safe
3. **Show what if**: touch a card and see its links and points on the web before adding it
4. **Events that vary**: drought, late frost, a hungry deer herd or a storm, two per puzzle, on changing turns and always announced
5. **A wish of the day**: "Bring back the wood duck". A clear goal beats a number
6. **Field journal**: every species you have brought in, with a streak for daily play

Why first: all fit the current screen, and events are the biggest gap in variety.

## Mid term: the land becomes the board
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
- **Real places** along the Pennypack as levels, from a mown lawn to old woods, each with its own problem
- **A patch that lasts**: come back each day to a place that has grown, with yearly goals such as bringing back a lost species
- **Outside and inside the game meet**: a species ticked in the life list starts a game with a bonus
- **Share a patch**: send yours as a puzzle for a friend to improve
- **More regions**, each with its own recorded species and land

## 2D, 3D or canvas?
Illustrated 2D, with ordinary web elements at first. It stays sharp, quick and usable with a screen reader on any phone. Canvas is worth it only if the map needs many moving things at once. 3D would cost the most in art and battery, and adds little to decisions about who lives next to whom.

## Order and checkpoints
1. Ship effort, settings and Pennypack; then the guided game, undo, "what if" and varied events
2. Build a rough map version with about 20 species and plain shapes. Have 5 people play both
3. **Go on only if** they choose to play the map again, unprompted. Otherwise keep the card game and borrow what worked
4. Then art, sound and the full species list; the lasting valley last, since it depends on the core being fun

**Biggest risks**: the map becoming too fiddly on a small screen, art taking longer than rules, and sourced habitat needs being slow to collect.
