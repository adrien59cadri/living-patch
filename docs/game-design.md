# Build a Patch: how the game works and why

For a worked example, turn order and replay codes, read [How Build a Patch simulates a living place](simulation.md).

The rules are in `app/src/lib/game.ts`, the kinds of land in `app/src/lib/settings.ts`, the setbacks in `app/src/lib/setbacks.ts`, and the words that explain points in `app/src/lib/points.ts`. Change this file whenever a rule changes.

## Hard and soft needs (`LONG_RULES` 15)

An animal used to be blocked or fine: one food of any kind let it in for good.

- **Hard needs** still lock the card: no food at all, or a `critical` link missing.
- **Soft needs** let it in at risk (`board.soft`, `risksOf`): it has one kind of food, and that link is only `incidental`, or it has none of its `important` homes. A second kind of food, a home or a nest box settles it.
- **At risk** means room for 4 at most, and it leaves first when a setback strikes. Not when the player or the land holds the setback off (a living bank, a mix of plants).
- Animals that leave this way do not count against "a setback that costs no animal", or taking a chance could stall a chapter.
- `important` in the data can be about what is eaten rather than who eats it, so no text may call such a food the animal's main one.
- Not in daily patches, in games from before, for what comes from next door, or in "Let them come", where the player does not choose who comes.
- Played by a script, 8 games in each place: 3 to 15% of the animals added were at risk. Taking the chance did better than never taking it in Pennypack, and about as well elsewhere. Chapters end 0 to 5 turns later than under rules 14. These are game rules, not measurements.

## A plant among the cards (`LONG_RULES` 15)

A player's Meadow (long-7j4db, 101 turns) offered nothing but animals on 70 of the 73 turns that had cards. The pile began with 50 animals and 19 plants, 13 of those trees or shrubs.

- **One plant is always on offer** while the pile has any, and one that suits the ground if possible (`drawCards`). Before, 46 to 74% of the turns in simulated games had only animals. Now 0 to 3%
- **In the Meadow** at least 10 kinds of grass and wildflowers are dealt (`FIELD_PLANTS`). They come before trees, and at most 2 trees or shrubs are on offer at once (`MOST_WOODY`)
- **Nine plants were added to the Meadow**, three of them grasses. It had one
- **The card there longest makes way** when a turn passes with none added. Before, it was the one that did not suit the ground. That would now often be the plant, and the others would stay for good: a player who took no risks finished 2 Meadows of 8
- Not in daily patches, in games from before, or in "Let them come", where all cards are plants

## Seeing what is coming

Players only saw cards they could use, so needs rarely shaped a plan. Two changes to the view, none to dealing:

- **One card that can't be added yet** is moved to second place when the first two can, as a phone shows only the first few.
- **What could come** lists the pile of this chapter: by name what is one card or one weed pulled away, only counted by kind what is further off. It never shows the order of the pile or what later chapters bring.

## The idea
Players rebuild a patch of the Pennypack Creek valley, near Philadelphia. They should come away knowing that animals depend on particular plants and on each other, and that a varied web survives trouble.

**Principles**
- **Real relationships only.** Links, needs and prices come from the dataset. If the game feels wrong, fix the data or the rule, never invent a link.
- **Key species may repeat.** Oaks and cherries hold this valley together, so they can turn up often. What should change from day to day is what is hard to bring in.
- **The start matters.** The same animal should be easy in one patch and hard in another.
- **Mostly familiar, with a few discoveries.** A game full of unknown names is hard to follow; one without any teaches nothing new.
- **Learn before you commit.** Every card can be read in full for free.
- **Looking after the land is half the game.** Restoration is mostly managing deer and invaders, so adding species alone should do badly.
- **Daily patches are casual and fun.** (Adrien, December 2026.) Someone who adds what fits and never deals with the deer should still get a star on most days, and looking after the land should still pay off clearly. `casualDaily.test.ts` and `gameVariety.test.ts` check both. The hard choices belong in the long game.
- **Never suggest what does not belong here.** Species people brought, invasive or not, are never a card, a wish, a neighbor or something an animal "needs". They only come as trouble. `nativesOnly.test.ts` checks every place.
- **Nature's way first, and lasting over repeated.** Where an animal or a planting can do a job, offer that before anything built or done by hand. What is built or bought should last for good, or a long time, not need doing again. (Adrien, December 2026. Daily patches, 16 turns long, keep their short-term moves.)
- **Dangers are announced, answers are not.** Players see what is about to be harmed. They see who would leave, and points only after they act. What was possible is shown at the end, so a patch is worth playing again.

## The loop

A deck without a `grazer` has no roaming herd. In woods, keeping weeds out replaces reducing the herd. In the final quiet turns, trained volunteers suffice for ongoing care.
A daily game is 16 turns and about 40 decisions. For the one without an end, see The long game.

1. **Look** at the land, the starting plants, the deer, what is on its way, and five cards.
2. **Read** about any species for free.
3. **Spend effort** on as many of these as you like:

   | Move | Effort | What it does |
   |---|---|---|
   | Add a species | see below | Only if the patch has what it needs |
   | Swap all | 1 | Replaces all five |
   | Reduce the herd | 3 | Two fewer deer |
   | Fence a plant | 1 | Deer can't reach it for the rest of the game |
   | Build a brush wall | 4 | Deer can't reach any plant for 4 turns, then it rots |
   | Arrange a yearly hunt | 7 | Once. Each turn it takes up to two deer, until two are left. Counts as reducing the herd |
   | Pull out an invasive plant | 2, then 1 more for each step it has spread | Removes it |
   | Get ready for a flood or a drought | 3 | It does no harm, but there is no bonus |
   | Invite volunteers | 6, then 9, then 12 | 1 more effort every turn |

   **Undo** takes back moves as far as the start, and **Redo** makes them again. **Replay** plays the game back from the start, with a slider, and you can play on from any move. A daily game can be replayed as often as you like anyway, so seeing the cards to come is no unfair help. All of it is one list of moves and a place in it (`app/src/lib/timeline.ts`).
4. **End the turn**, and the land has its own:
   - Invasive plants each take 5 from one plant for every step they have spread, then spread one more, up to 3
   - A plant that was pulled out is back after 4 turns, unless a plant was added since. With 3 deer or more it takes two
   - A pest takes 3 from each of its trees for every step it has spread, then spreads or shrinks. See Pests
   - Deer eat 5 of a plant: nothing below 3 deer, one plant from 3, two from 5. They take those they like best first, then the most recently planted
   - Animals eat, and those that run wild strip a plant. See Eating and being eaten
   - Every species breeds, and so do the deer, up to 6. See Breeding
   - You gain 4 effort, plus 1 for each volunteer group. Effort you don't spend is kept
5. **Survive** what is announced: an invader after turn 2 to 4, another after turn 7 to 9, and a setback after turn 11 to 13.
6. **Finish** with stars, a best score, and a result to share. A new patch comes each day, the same for everyone.

**The choices this should create**
- Spend now on species, or on volunteers that pay back later
- Keep the herd small for good, or fence the few plants that matter
- Pull out an invasive plant at once, or finish a food chain first and pay more later
- Which plants to risk near deer, when their favourites also feed the most animals

## Breeding: more of them means more young
Every species in the patch has a number, shown on its photo. At the end of each turn all of them breed at once, each worked out from how things stood before, as in the Game of Life.

**Births = number × (room − number) ÷ room**, rounded, and at least 1 while there is room. So few have few young, more have more, and it levels off as the room fills. With more than there is room for, half of those too many die.

| What | Number |
|---|---|
| A new plant, a new animal, a starting plant | 4, 2, 8 |
| Room for a plant | 12, or 6 if it belongs in another kind of land |
| Room for an animal | 1 for every 2 of all it can eat here, at least 1 and up to 12 |
| Thriving, for an animal | 7 or more. One kind of food feeds at most 6, so it takes a varied diet |

- **Deer** add their number to a count each turn, and there is one more for every 4. So 2 deer take two turns, and 4 take one. In a daily patch it is one more for every 12, and a field closes in every 6 turns instead of 4. Before that a casual player lost 16 species a game at Pennypack and 26 in the Meadow, mostly to deer, and got no star on 16 and 24 of 24 days. Now it is 3 and 1 of 24. The first star also asks for less, 25% of a strong score instead of 35%. With none left, one wanders in after four turns.
- **Planting early pays**: a stand that has had time to grow survives a bite, and a new one doesn't.
- **Numbers shrink up the food chain** by themselves, since each step needs twice as much below it.
- **Simplified**: births and room are game rules, not measurements, and the same for an oak and a vole.

## Eating and being eaten
This is what makes the patch move by itself: hunters thin their prey, and plant eaters thin their plants.

- **Each animal takes 1 for every 3 of its own number**, rounded up, from whatever it eats that there is most of. It always leaves 3, so ordinary eating never ends a species.
- **Only some links use anything up**: eating leaves, bark, sap or prey, and raising young on a plant. Nectar, pollen, seeds and fruit do no harm.
- **Running wild**: five animals are known for outbreaks: meadow vole, muskrat, red-legged grasshopper, fall cankerworm and eastern tent caterpillar. When nothing in the patch hunts one of them, it grows by half each turn as long as it has food. From 6 on it strips 4 of a plant a turn, down to the last. Then it starves, by half a turn.
- **One hunter settles it**, and the card of each hunter says so. An animal that runs wild doesn't count as thriving.
- **It is announced** like every other danger: from 4 on it has a tile that names the plant it will strip and what would hunt it.
- **Who can run wild is data**: `outbreaks` on a species in `taxa.json`, with a source and its words. Monarchs and wood ducks eat plants too, but nobody calls them a plague, so they never do.
- **Simplified**: in real life one hunter is rarely enough. [Predators often don't control voles](https://extension.psu.edu/voles), which breed faster, and studies disagree on whether birds help oaks. Outbreaks also end through disease, parasites and weather. The note in the game says so.

## The long game
The same rules on new land, without a last turn. It is for playing longer with something to achieve, not a quiet sandbox.

| What | In a long game |
|---|---|
| Invaders | One every 6 turns. All of the valley's take turns, a pest after every two plants |
| Setbacks | One every 12 turns, in turn. The 10 points for holding are earned each time |
| Wishes | One at a time. Each that comes true brings 5 effort and the next one, which asks for a little more |
| Cards | 90 species. Those that are lost go back to the bottom of the deck |
| Best | The most wishes granted in one game. No stars |

- **It is kept apart** from the daily patch, one for each place, until the player starts another.
- **Measured** over 24 games of 120 turns with a simple careful player: about 5 wishes by turn 60 and 7 by turn 120. The patch grows from 6 animals at turn 10 to some 50, and about 50 species are lost on the way.
- **A wished-for animal is near**: among the next 15 cards, or the wish could take fifty turns.
- **Chapters with goals** (games begun with `LONG_RULES` 7, `lib/chapters.ts`). Each chapter is a different job with three goals, always in view. All three have to be met at the end of the same turn. The next chapter then opens up species and actions. The idea comes from Terra Nil. A species count, the old goal, told players nothing about why a patch stands.

  | Chapter | Goals | Opens |
  |---|---|---|
  | 1. Take root | 15 kinds of animals, 10 of them with a second food or home, 3 turns without a loss | |
  | 2. Heal the creek (`LONG_RULES` 19) | 3 trees or shrubs that hold the bank, 12 kinds of water life, 5 turns without a loss | Water life, pond (25 effort), dam, yearly hunt, trained volunteers |
  | 2. Fill the forest floor, in the woods (`LONG_RULES` 19) | At most 2 deer, 8 kinds of plants under the trees, 5 turns without a loss | The same |
  | 2. Fill the meadow, on open ground (`LONG_RULES` 19) | 10 kinds of grasses and wildflowers, 3 turns without an invader, 5 turns without a loss | The same |
  | 2. Bring back the hunters, on land that is wet from the start | 4 hunters that nothing here hunts, 5 turns without a loss, and 3 turns without an invader (marsh) or the water settled (Beaver pond) | Those hunters, yearly hunt, trained volunteers |
  | 3. Make it whole (`LONG_RULES` 8) | 4 hunters that nothing here hunts (on wet land: 3 threatened species, or 8 animals thriving), 25 pillars, and a setback that costs no animal though nothing was paid to stop it | The top hunters, where they did not come in chapter 2, a deer fence (25), a plant nursery (15) |
  | 4. Let it go (`LONG_RULES` 8) | Deer and weeds looked after (a hunt or fence, and trained volunteers), 10 turns of only ending the turn, and 90% as many species as when it began | A portrait of all that lives there, then open play |

  - **A chapter is about what is wrong with the place** (`LONG_RULES` 19). Chapter 2 of the Pennypack valley was "Bring back the water" on every land, though a creek runs there and nothing is dry. A player asked for stories, goals and names that fit the place. Its goals now come from what troubles each land in our [notes](knowledge/README.md): floods, deer and invasive plants. A pond or a dam can still be built, but is no longer asked for. Games begun before keep their goals, with the chapter called "A home for water life". A story about bringing water back belongs only where water is missing, such as the Beaver pond after its dam broke.
  - **No chapter can get stuck**: a goal never asks for more than 60% of what was dealt, and a test plays every land through. "3 in 4 animals with a second food" could not be met: even with every card played, only about two thirds have one.
  - **Held back** are species that would have no place yet. An animal waits too if all it can live on waits. Whatever runs wild, and every pest, keeps something that eats it from the start.
  - **Trained volunteers** (20 effort) pull out one invasive plant a turn, after it has done a turn of harm.
  - **Wishes suit the land**: an animal is only wished for if it is at home there. A player's first wish was once a pond fish in dry woods, and it stayed open for 79 turns. Another wish can be had for 2 effort.
  - **Measured** in 24 games of a careful player: chapter 1 ended at turn 18 to 38 and chapter 2 at turn 26 to 63. A careless player, who adds the first card that fits, often did not finish either in 110 turns.
  - **All four chapters**: in 24 simulated games of a player who sees to the deer first, half of them in Let them come, every one finished chapter 4: at turn 60 to 115 in the long game, and 40 to 86 in Let them come. A careless player, who adds the first card that fits, never finished chapter 3 in 130 turns, and mostly not chapter 1. With 12 thriving animals and 8 pillars as goals, four of those games never finished chapter 3, while the pillars were there before it began.
  - **A deer fence and a nursery** give late effort a use, and make chapter 4 safer. The nursery adds 3 a turn to the plant there is least of, or to one the player picks. Picking is free but is a move, so it starts the quiet turns again. Their prices are game rules.
  - **In Let them come the yearly hunt can be had from the start**, as there is half the effort and deer cost as much. It helps when deer are bad: with the hunt locked all 12 careful games still finished, but the hardest one took until turn 50 for chapter 1, not 31.
- **Chapters before that** (`LONG_RULES` 3 to 6): the first ends when 80% of the land's species live in the patch and none was lost for 5 turns. The player can stop there or go on. It gives a long game something to achieve.
- **A pond**, in chapter 2, for 40 effort: pond life feels at home (normal price and room), and every pond species of the place that was not dealt joins the pile. No fish, because a pond for frogs does best without them [K27]. In 7 simulated games of a careful player in the Pennypack valley, the chapter ended at turn 42 to 53, the pond came 4 to 6 turns later, and its 13 to 20 new species had all moved in by turn 67 to 80.
- **No pond in the marsh**, where all pond life is dealt from the start. Its second chapter needs a project of its own. **Let them come** has the same chapters since `LONG_RULES` 8.
- **Nest boxes** (games begun with `LONG_RULES` 4): a species that nests in holes and takes boxes (`nest_boxes` in the data, each with its source) stops at 6 of its kind. Boxes cost 4, once per species, and then only food limits it. They also stand in for the woodpecker a wood duck needs, and stay up if the bird is lost. This follows studies in which boxes raised the number of nests, but not for every species, and food or habitat then set the limit [K28, K29].
- **Boxes are a small choice, not a way to spend late effort.** In 7 simulated games of 120 turns with and without them, a careful player bought 1 to 5, had 1 to 7 more thriving species, and gained 2 to 14 points.
- **Species added later** (`LONG_RULES` 10): long games begun earlier are dealt without them (`added` in a deck). The first were 4 wetland plants, 2 frogs or toads and 2 turtles, as the Beaver pond had few plants for deep water.
- **Pond plants first** (`LONG_RULES` 10): behind a dam, a long game holds 14 places for plants that suit a full pond. In 12 deals this raised them from 10 to 15, and cost 4 of 52 animals. Not all 19 are reserved, as that cost 7.
- **Sourced links only** (games begun with `LONG_RULES` 6): 29 links without a source are gone. A saved game is played again from its moves, so any changed link can spoil it. Older games therefore keep the links they began with (`old_links` in a deck).
- **Dams** (games begun with `LONG_RULES` 5): a dam makes the ground wet. Life of wet ground feels at home, what was not dealt joins the pile, and a drought does no harm. Plants of dry ground (`wetland_rating` FACU or UPL) have room for only 6. From 4 beavers on, they build one by themselves in any chapter and keep it up, which the land row announces. In chapter 2 the player can build one for 15 effort. It holds for good (`LONG_RULES` 9; before that it held 12 turns, and mending cost 6). Why a dam at all: every other move only helps, and this one has losers too.
- **Not in the marsh**, which has no creek to dam, and in Let them come only since `LONG_RULES` 8.
- **Neighbors** (`LONG_RULES` 11, `neighbors` in a deck, `comersOf`): the Beaver pond has a creek and other ponds next door. Eleven species come over from there: algae, duckweed, water fleas, midges, mayflies, pond snails, two dragonflies and three small fish. One comes at the end of a turn, free, once `lackOf` finds nothing missing. They are never cards, and are dealt on top of the usual number. Algae is there from the start.
  - **Why**: a player passed turn 20 without one fish. The deal had two, both waiting for a dragonfly that was not there, because the data had no base for a pond's food chain. In real ponds midges, mayflies and dragonflies arrive first by themselves [K37], and fish need a stream to swim in by [K38].
  - **Who comes over** needs `arrives` in `taxa.json`, with a source for how it travels. Everything else must be brought, by card. `neighbors` say where it comes from, so that later another patch of the player can be the neighbor.
  - **In 8 simulated careful games** all four chapters were finished, in 37 to 74 turns (39 to 69 before). The first chapter came a little sooner, so it now asks for 20 kinds of animals instead of 15.
  - **What was lost** can come again on every fifth turn only, or a shortage would bring the same animal back and lose it again each turn. Blights and the nursery pass over what comes by itself.
- **Help is near** (`LONG_RULES` 12, `answersFor`): one answer to each problem is on offer or among the next 5 cards. That is a hunter for what runs wild, a beaver while the Beaver pond has none, and beaver food until there are three kinds. An answer on offer does not make way for a new card. Not in "Let them come", where animals are no cards.
  - **Why**: a player swapped their first cards, a beaver among them, and saw the next beaver on turn 18. Swapped cards go under a pile of about 75. For 52 of 231 species that can run wild, in 72 deals, the first hunter came more than 10 cards later.
  - **Measured** with a simple player that swaps first, 16 games of 40 turns per place: at the Beaver pond the first beaver came on turn 3 instead of 27, a hunter 2 turns after what it hunts instead of 5, and 0.5 species were lost a game instead of 11, as beavers hold the dam. In the Pennypack losses stayed at 14.5. Careful simulated players still finish all four chapters, and careless ones still do not.
  - **Hunters at the top still wait for chapter 2.** The same player found that this makes sense. One hunter of each kind that runs wild stays in chapter 1.
  - **🎯 on a card** (`helpsGoal`) says that it counts for a goal. That player had 3 of 4 hunters and swapped away the fourth, then needed 22 more turns.
- **The Beaver pond through rules 22** (for new games see [Water in every patch](#water-in-every-patch)). The pond (deck `beaver_pond`, land `beaver_pond`, rules in `water.ts`): the game starts behind an old dam, and `state.water` goes from 3 (pond) through marsh and wet meadow to 0 (meadow).
  - **Who fits where** comes from the data. Plants go by `wetland_rating`, and OBL plants that only live in open water count as water plants. Fish that also live in streams stay on in the creek, others need the pond. Animals known only from still water and wetland leave when it is a meadow. Where the ground is wrong there is room for 6, and where there is none the species goes. It can come back.
  - **The dam break** is a setback of this land. A full pond becomes a wet meadow at once, and later a meadow. The Pennsylvania Game Commission says an abandoned dam gives way after the thaw or long rain, "Most of the pond water drains off, leaving an open area", and that grass comes first and shrubs later ([beaver profile](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver)). An [Alabama pond](https://twe.as.ua.edu/?p=15) was a rush meadow within a year. We found no eastern study that counts what grows, so what appears here is not a forecast.
  - **The dry year** (long games since `LONG_RULES` 13, `long_setbacks` in the deck) takes its turn after the dam break and the blight. It lasts 6 turns. Plants grow only if they stand in water (algae and OBL plants, while there is a marsh or pond). The water falls a step after every 3 turns, unless 4 beavers or more hold it, and no one can raise or drain it meanwhile. Then the rain brings a step back every 2 turns, so it is full again before the next setback.
    - **Why**: in Elk Island National Park, Alberta, wetlands without active beaver lodges were "visibly drier (some of which became mudflats)" through the drought of 2002 than those with beaver, and the same authors warn that beaver "are not impervious to repeated or long-term droughts" ([Hood and Bayley 2008](https://doi.org/10.1016/j.biocon.2007.12.003)). Western Canada, and open water only. Every length and number here is a game rule.
    - **Measured**, 5 simulated games of 80 turns: without beavers about 2 more species are lost, all in dry years. With beavers holding the water none are. So it tests a pond without enough beavers, and does **not** cure the quiet late game of one with them.
  - **One beaver mends every break** (`LONG_RULES` 9), and from 4 on they also raise the water a step every 3 turns. With fewer, the player can mend the dam, and in a long game raise the water a step for 10 or let it out a step for 3. Letting it out by hand is gentler than a break: marsh comes first, so fewer species go at once.
  - **Chapter 1** counts only species that can live there with the water there is, or a meadow could never reach it (70 of 90 can live there).
  - **In 12 simulated long games** of 100 turns (run before the dam break was made the first setback of every long game), chapter 1 ended at turn 40 to 53 on either land. With beavers all 90 species lived there and it scored 705 to 781; mending without them gave 472 to 552, and the meadow 395 to 468. So the pond with beavers is the richer patch, and the meadow is a valid place to end up, not the best score.
- **In 7 simulated Pennypack games** of 120 turns, beavers dammed the creek in the 4 that had them. In the 3 others a player who built one had 20 to 23 more species and about 250 more points, but 3 to 6 fewer thriving. Spare effort at turn 90 fell in all three, and stayed high at turn 120.
- **Still not solved**: once the pond is full, effort piles up again (about 280 by turn 120). A large, varied patch is calm. After turn 20 almost nothing runs wild, and effort piles up from turn 80 on. True to life, but it needs new trouble or something to spend on.

Rivers are drawn on the map where fish can swim between two places, or could: dashed where something blocks them.

## A slower pace (a trial)
Players of long games said they planted a lot without knowing what. Behind a setting, a new long game can go slower (`lib/slow.ts`):
- **Two new species a turn**, so that each is a choice
- **Plants grow first**: 2 turns, 3 for shrubs and vines, 5 for trees. Until then they don't spread, and no animal comes for them. An animal that is already here can live on them, so a loss is never caused by waiting
- They count for points and goals at once, and hold a bank or make a hedge at once. That is simpler than the truth

- **Deer breed three times slower** (rules 20). At first they kept their usual speed while planting was halved, and ate most of what a young patch had

The numbers are guesses. What a bot made of them is in the [roadmap](roadmap.md).

## How hard a long game is
Chosen in Settings for new long games (`lib/level.ts`), and part of the seed (`long-hard-…`), so each game keeps its own. It changes how fast trouble comes, and never the cards or what a chapter asks.

- **The same cards at every level** (rules 22, `dealOf`). Before, the level was part of what the cards were drawn from, so another level was also another game
- **One level for a whole world** (`worldLevel`): that of its first patch, until the world is restarted. So scores and the order of places compare. A single patch takes the level in Settings

| | Deer breed | Something new invades |
|---|---|---|
| Gentle | half as fast | every 9 turns |
| Usual | | every 6 turns |
| Hard | half again as fast | every 3 turns |

**Measured** with a bot that looks after the land, on the same 18 deals at each level, 60 turns, usual pace:

| | Let them come: past chapter 1 | Turn it ended | Chapters | Points | Long game: past chapter 1 | Chapters | Points |
|---|---|---|---|---|---|---|---|
| Gentle | 18 of 18 | 18 | 3.9 | 567 | 18 of 18 | 3.5 | 608 |
| Usual | 18 of 18 | 19 | 3.9 | 557 | 18 of 18 | 3.3 | 619 |
| Hard | 15 of 18 | 26 | 2.4 | 501 | 16 of 18 | 2.4 | 587 |

- **Why Hard changed in rules 22**: deer bred twice as fast, and from four deer on that is more than a yearly hunt takes. In Let them come no Hard game got past chapter 1. More invaders make it hard in a way the player can answer
- **Gentle hardly differs from Usual for a careful player.** It forgives one who forgets the deer. Whether that is enough is a question for players

Setbacks come as often at every level, since chapters ask to get through them. Daily patches are the same for everyone.

## Achievements
`lib/recordStore.ts` and `lib/records.ts`, shown at `/play/records`. Like on an arcade machine: the 5 best patches of each place, the 5 best maps of each region (the points of its patches together), and 12 firsts. A long game counts once its first chapter is done.
- **Nothing in the game clears them**: not a restart, a new patch, or starting the map over. Only Settings does, after asking
- **Each keeps its rules number**, level and pace, as scores from different versions don't quite compare
- An undone move does not take back a score that was reached

## The campaign (a trial)
Year 1 of "Bring the creek back" (`campaigns` in the pack, `lib/campaign.ts`, `CampaignPage.tsx`), turned on by `preferences.betaCampaign`.

- **Six missions on two patches.** The Beaver pond and the Pennypack are each visited three times, and every visit plays the next chapter of the same game. It is played as Let them come. Its games are kept apart from those of the map (`CampaignSave`), and it opens no streams or corridors there.
- **Goals of its own.** Coming back to a grown patch met a chapter's goals in 5 to 8 turns. So a mission adds goals, or replaces those of the same kind (`goals` of a step, `withGoals`). They ask for 60% of what is dealt at most, and never change the deal.
- **While you were away**: a patch stays as it was left, and what is new are `events` (`lib/events.ts`). Each is a move (`event`) made when the mission begins, so saved games and short codes replay it. It can't be undone.
- **One decision after a mission.** Help goes to one of the two patches, and the other goes without. The screen takes what a choice does from the events of later missions (`effectsOf`), so it can't promise anything else.
- **Upstream helps downstream**: when 4 beavers keep the dam, the next setback at the creek comes 6 turns later. At four sites in England, floods peaked lower and later after beavers had built dams ([study of 2021](https://doi.org/10.1002/hyp.14017)). Letting the pond drain is quicker, but gives the creek nothing. The 6 turns are a game rule, as are the numbers of all events.
- **Wait** ends up to 5 turns, and stops when a species comes or goes, a weed moves in, a wish comes true, the water changes, something is in danger, or a setback is next. It is only in the campaign so far.
- **Nobody gets stuck**: a mission can be tried again from its first turn, and left after 35 turns. What was not done waits for the next visit.
- **Measured** in 24 simulated years of a simple careful player: 20 came to the end, in about 100 turns. The others lost control of the Pennypack in late summer, or lacked one thriving animal.
- **IDs of missions and choices are kept in saved campaigns**, so never rename them. New events go at the end of `EVENT_IDS`, as short codes count them.

## The meadow: trees close in
The `meadow` deck starts on land `old_field`: an open field that turns into woods by itself (`lib/growth.ts`, `state.woody` from 0, open, to 3, young woods).

- **A step every 4 turns.** From a thicket on, plants of open land have half the room, and in young woods they and the animals of open land go. Trees, shrubs and birds of cover gain. Trees can't be kept out for free, and letting them come is a choice with a price.
- **Nature's way first**: 6 meadow voles or more double the time it takes, until there is a thicket. In fenced plots nearly all tree seedlings were eaten where voles were many, and few in clearings without grass ([Ostfeld and Canham 1993](https://doi.org/10.2307/1939937)). Hunters thin the voles, so chapter 2 asks for both. A vole is always dealt early.
- **Mowing**: a third for 4 effort, one step back, no harm. All of it for 5, back to open, but insects, life of the grass and what was growing tall lose half. For good, from chapter 2: a third each year for 20. The [Game Commission](https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife) advises a third a year, after mid August.
- **Chapter 2 is "Keep it open"**: hunters, 10 turns without a thicket, and 5 without a loss.
- **Left out**: fire, which the same page recommends, and deer, which slow trees but eat the wildflowers with them ([DiTommaso and others 2014](https://doi.org/10.1371/journal.pone.0091155)).
- **What we found making it**: voles had no link to grass, so they never became many. That link was added with rules 14. At first only 9 of 48 cards needed open land, and the best daily games let the woods come; now it is about 15, and most best games mow.

## The backyard wood: letting light in
The `backyard_wood` deck starts on land `shady_woods`, in the shade of trees that are there already (`lib/light.ts`, `state.light` from 0, deep shade, to 2, sunny gaps). It comes from a player who looks after such a place ([`places.md`](places.md)).

- **Full above, poor below.** Every other place starts almost empty. Here `begins_with` in the deck puts five kinds of trees, a squirrel, a mouse, three woodpeckers and a hawk in the patch, and two weeds on the floor. Chapter 1 is about the floor.
- **Plants go by their `light`** in the data. Too dark or too bright leaves half the room; what needs full sun can't live in deep shade. Trees are the shade, so they always fit, and animals follow their food.
- **Nature's way first**: a tree killed standing costs 3 effort and takes 3 turns, and its holes are homes for all that nest in them, as nest boxes are. Cutting one down costs 5 and works at once. Either takes 3 of the kind of tree with the fewest links here, and a kind is never cut to the last.
- **Crowns close** a step 8 turns after light was last let in. From chapter 2 a plan for 20 keeps the gaps open, as one tree a year would.
- **Light helps weeds**: they spread twice as fast in sunny gaps. That they gain is known (K34 and K39 in [sources](knowledge/sources.md)); twice is a game rule.
- **Chapter 2 is "Let the light in"**: plants under the trees, 10 turns with light on the floor, and 5 without a loss.
- **In 8 simulated long games** for each way of playing, chapters ended at turn 17 to 19, 63 to 66 and 76, much as in the Meadow, and 7 of 8 were through chapter 4 by turn 90. A player who never lets light in stays in chapter 2, so opening is a must and only when and how much is a choice.
- **Left out**: the creek, leaf litter, and choosing which tree goes. No older game changes, as only this land has light.

## Other ways a game can begin
A long game in the Pennypack valley, the Meadow or the Beaver pond can begin in a situation of its own (`starts` in the deck). The land, cards and later chapters stay the same. What changes is what is there on turn 1, and one goal of chapter 1, in place of the animals with a second food.

| Start | What is there | Its own goal |
|---|---|---|
| Pennypack: **After a flood** | Bare creek banks, knotweed, and a flood as the first setback | Three trees or shrubs that hold the bank |
| Pennypack: **Too many deer** | Four kinds of trees, a squirrel, and the biggest herd there can be | At most 2 deer |
| Meadow: **A mown lawn** | Violets and one oak | Kinds of grasses and wildflowers |
| Meadow: **An overgrown field** | A thicket, with multiflora rose | 4 turns without a thicket |
| Beaver pond: **After the dam broke** | A wet meadow without beavers | Two beavers keep the dam, or it becomes a meadow |
| Beaver pond: **Choked with reeds** | A pond with common reed and purple loosestrife | 3 turns without an invader |

- **Each has a source**, shown where the player chooses. How much of each plant there is, and the size of the herd, are game rules.
- **The start is part of the seed** ("long-abc12~flood", read by `startOf`). So saved games, restarts, short codes and patches on the map keep it, and usual games are dealt as before. Never rename a start, or change what it begins with, once players have it: their saved games would no longer play back.
- **A goal is not asked for twice**: where chapter 1 of a start has a goal of chapter 2, chapter 2 asks for something else.
- **Simulated in December 2026**, 12 games for each start and each way to play. A simple player who saves up for lasting help completes chapter 1 between turns 9 and 45 or so. Doing nothing never does. The overgrown field is the hardest, and one of 12 was lost by not mowing in time.
- Daily patches do not use them yet.

## Cards that run out (`LONG_RULES` 14)
A player of the Beaver pond in "Let them come" had only plants of dry ground from chapter 2 on, no cards at all after turn 28, and 204 effort at the end. Their last chapter took 37 turns, as each weed they pulled started the 10 quiet turns again.

- **Some plants wait**: half of those that do well on the land and a quarter of the others come with chapter 2, and 10 more plants, on top of the cards, with chapter 3.
- **A pond has an edge**: plants of damp ground (FACW) have full room there. The others "grow higher up the bank", with less room.
- **Chapter 4 asks for 5 quiet turns**, not 10, and pulling a weed does not count as help once volunteers are trained.
- **Measured** in 6 simulated games: chapter 4 ends at turn 44 in "Let them come", where the same player never finished it in 70 turns.

## Patches that help each other
A game of Let them come can start next to another patch of the player (`lib/patches.ts`, `paths` in the pack). It gives a patch a purpose after its last chapter, and effort somewhere to go.

**Since rules 21 a long game with cards stands alone** (`board.standsAlone`): it takes no help, gives none, teaches nothing for the tree, does not count as having played a place, and offers no work for the map. One world is played in one mode, so a step on the map is always worth the same ([game modes](game-modes.md)). The cards dealt are the same as before. Long games begun under older rules go on as they were, also when restarted, and what they did for the map stays. What is measured below with cards is from before.

- **From chapter 2 on** a patch can help. New game in a connected place then offers to start next to it, or alone. The old patch stays as it is.
- **What comes over**: up to 6 species with 7 or more of their own that also live in the new place and have a way to get there (`wayOf`). Birds, bats, butterflies, moths, bees and dragonflies fly. Everything else needs `arrives` with a source. They work like the wild neighbors (`board.comers`): one a turn, once there is what they need, and never a card. Only those of the land that was dealt come.
- **Seed**: 8 effort for one plant with 7 or more, up to 3 kinds. It grows from the start in the new game. The federal [Seeds of Success](https://www.blm.gov/sites/default/files/docs/2026-03/SOS_Protocol_Quick_Guide_And_Glossary_2026.pdf) rule is at most 20% of the ripe seed in a day, so the patch loses nothing.
- **It is copied when the game starts** (`board.help`, saved with the game and in both replay codes), so playing on in the first patch changes nothing in the second. Games without help are dealt as before, so it needed no new `LONG_RULES`.
- **Why it is true to life**: patches linked by strips of habitat gained 24 more kinds of plants in 18 years than patches without ([Damschen and others 2019](https://news.wisc.edu/?p=64037)). That is plants in South Carolina. Which places are linked here, and the numbers, are game rules. Each path says in `about` what is real.
- **The map** (`/play/world`, `MapPage.tsx`) draws it like a metro map: places are stops, stories are lines (`lines` in the pack), and `map_spot` on a deck says where. A stop turns green once its patch can help. The signs between two stops say what could come, and why the two are linked.
- **Places that open as you go** (`opening.ts`). A map begins with the places that wait for nothing (no `waits_for` in the pack): the player picks one of three, and the other two open after chapter 1 there. The Backyard wood opens with 3 kinds of forest birds that do well in the Meadow, or with a nursery shared by the Pennypack. Tinicum opens with a living bank at the Pennypack, or with chapter 2 at the Beaver pond.
  - **It only decides what the map offers.** No rule asks for it, so there is no new `LONG_RULES`. What was opened stays open (`open:` and the region in the world save) until the map is restarted. A world begun before this keeps every place, and "All places open" in Settings skips it. Single patches have every place
  - **Measured** with `npx tsx app/sim/audit/order.ts`, a careful bot that never aims at opening anything, 24 games at each level. Turns of all patches together until the last place opens, for the middle game that begins at the Pennypack, the Beaver pond or the Meadow: Usual 38, 47, 45. Gentle 36, 44, 42. Hard 51, 56, 54. Every game opened all five
  - **What was tried first**: birds at the Pennypack for the wood, and a full Beaver pond for the marsh. The pond begins full, so that one was free, and the Pennypack was clearly fastest (21, 28, 35)
  - **Still true**: the Pennypack mostly opens both by itself, and the other two need a second patch. It takes a longer look at one place, against two shorter ones
- **Work for the whole map** (`share` and `open` moves). A patch from chapter 2 on can open a blocked stream for 25. The paths in the pack say which (`opens`): old dams on the way to Tinicum, a road pipe at the Backyard wood. Fish then come by themselves in every new game there, also kinds not in its deck, and what they eat is dealt early, or it would show too late. **A ladder or no barrier** (`ladder` move): a ladder costs 10, and only the kinds listed for it climb it, so far eels. The barrier stays, and can still be taken out at the full price. Only then can all life of the stream also cross from patch to patch. In Maryland fewer than 40 eels a year climbed a ladder on the Patapsco until the dam below it came out, and 36,683 did in 2022 (K83). Only places next to such a stream can open it (🔑 on the map), and it can be opened before the other end was ever played: that makes the order in which places are played a choice. It holds for good: it is read from the moves of saved games, so undoing closes it again, and kept apart once that game is replaced (`openedStreams`).
- **A shared nursery** costs 10 on top of the nursery. A new game next to it gets up to 6 kinds of plants that thrive there as free cards, 7 plants each, one on offer at a time. It goes when that patch is started over. Neither counts as help for the patch itself, so chapter 4 goes on.
- **Why these are true to life**: eels rose in headwater streams far above a dam once it was gone, dams did come out of Darby Creek, and fish got past a road once its hanging pipe was taken out (K41 to K43 in [sources](knowledge/sources.md)).
- **"Let them come" shows it most**, as asked: up to 12 species come over instead of 6, and they stand under "From next door" with where they come from. Measured in 5 games each, next to a Pennypack patch in which everything thrives: 67 species at turn 40 in the Backyard wood instead of 43, and 74 at Tinicum instead of 47. With cards 29 instead of 21, and 24 instead of 15.
- **What we found making it**: no fish was ever dealt at Tinicum, as nothing there fed the small ones. Since rules 16 it has midges and algae.
- **What can cross** is shown on the map: signs on the lines say how life gets across, and tapping one lists every species that could (`crossers`), and what the player's patches would send now. "Start the map over" drops all long games after asking, and keeps records and daily games.
- **A wildlife corridor** (`corridor` move, 25) takes a road between two places out of the way, for good and both ways. The paths in the pack say where a road is (`road`). Up to 4 kinds that go on foot and thrive then come over (`MOST_WALKING`), on top of those that fly. Not to Tinicum, which is 25 km away. The roads are made up.
- **Who can walk over**: only the 19 kinds with `arrives` by `land`. Cameras saw 14 of them in a passage under a road (K45, K47, K48). The other 5 are frogs, toads and newts of kinds found at the tunnels in Vermont (K46). No source was found for box turtles, chipmunks, skunks or rabbits, so they can't.
- **A tree of what can be done for the map** (`lib/tree.ts`, shown on the map page). Each is learned by doing something in a patch first: collect seed and build a nursery to share one, have a fish to open a stream, bring in 2 kinds that walk to make a corridor. It stays learned until the map is started over.
- **The tree only hides buttons, it is not a rule**: `priceOf` never asks what was learned, so saved games play back the same and it needed no new `LONG_RULES`.
- **Measured** in 60 simulated games of 60 turns: no fish ever reached 7, so one fish of any number is enough. The Beaver pond has one by turn 7, and Pennypack only once a pond is dug.
- **Measured** in 9 simulated Pennypack games of 40 turns, with and without help from a real player's Beaver pond: 22, 34 and 62 species at turns 10, 20 and 40 instead of 21, 33 and 60, and as many losses. A small push, as intended.

## Let them come
A long game in which the player only plants and cares for the land, and animals come by themselves. It began as a beta switch and is one of three ways to play since December 2026. The map of places is played this way, asked for by a player: life that crosses by itself fits it best. A tap on a place opens its game. Where a new game could start with help, the map asks how first. Long games with cards help their neighbors only if they began before rules 21.

- Cards are only plants, and one of them always helps an animal nearby.
- Four animals wait nearby. Each says the one thing it still lacks: an invader in the way, a species it needs, or more food.
- Up to two come at the end of a turn, when what they need is here and there are 4 or more of all they can eat, or 6 for an animal of other land. Swapping all cards also brings other animals near.
- Income is 2 a turn, not 4, because animals cost nothing. In 14 simulated games of a player who plans, 4 a turn left 53 effort unspent by turn 16 and 2 left 18, with about as much in the patch by turn 30.
- Planning matters (income 4): at turn 16 a player who plans has 142 points, random play 50, and doing nothing -9.
- **Making way** (`LONG_RULES` 7): after a turn in which nobody came, an animal nearby that no card can help makes way for one that lacks nothing. A player's game had got stuck: every plant was used by turn 22, the same four animals waited from turn 29 on for what could not come, and 28 others never got near. In 15 simulated games of a player who plans, over 60 turns, the longest wait fell from 49 turns to 7 (medians), and turns without arrivals in the first 30 fell from 20 to 7. A player who does nothing still ends with almost no animals.
- **Looking for others** works without a card left, in games already begun too. When nothing more can come, the game says that the patch is complete.
- **Chapters, ponds, dams and nest boxes** came with `LONG_RULES` 8. They had been left out because simulated players never got far enough, which was mostly because of that dead end.

**How to judge it**: do you find yourself planting for a certain animal? Is waiting for one exciting or dull? Do you miss choosing the animals?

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

## Pests: a problem you can't pull out
On about a third of the days, one of the two invaders is an insect that kills trees. It asks for something else than an invasive plant does: not effort, but the right animals, or not relying on one tree.

| Pest | Kills | Eaten here by |
|---|---|---|
| Emerald ash borer | white ash | red-bellied, downy and hairy woodpecker, white-breasted nuthatch |
| Spongy moth | white oak, northern red oak | many birds, such as blue jay and chickadee |
| Hemlock woolly adelgid | eastern hemlock | nothing in our data |

- **It spreads one step each turn, up to 3, less one for every kind of animal here that eats it.** So one holds it, and two drive it out.
- **The ash borer is only slowed, in long games** (since rules 18). With one kind of bird here that eats it, it spreads every second turn, with two every third, and so on. It never goes while an ash is left, so ash keeps dying. Birds eat many borers, but [predation alone may not control them](https://pmc.ncbi.nlm.nih.gov/articles/PMC3857315/). Daily patches keep the simpler rule, to stay casual.
- **It needs its tree.** Without one it never settles, and once its trees are dead it dies back a step a turn. While it is here, its trees can't be planted.
- **An answer is dealt in time**: up to three animals that eat it are in the deck, one of them among the first 12 cards. Against the adelgid the only answer is to give animals something else to live on.
- **When**: every second day at most, and only one with a tree of that day's land. Where there is just one such pest, as by the creek, every fourth.
- **What each costs**, measured by taking it out of the same game: spongy moth 13 points, ash borer 5, adelgid 2, and an invasive plant 5.

**Where the facts come from**: a pest is an invasive animal with a `suppresses` link to a plant, each with a source. Spongy moth on oaks from [Penn State Extension](https://extension.psu.edu/spongy-moth-impacts-to-oak-forests-in-pennsylvania), and the adelgid from [Pennsylvania DCNR](https://www.pa.gov/agencies/dcnr/conservation/forests-and-tree/insects-and-diseases/hemlock-woolly-adelgid.html). **Spotted lanternfly is left out**: it has been seen to kill [only grapevines, tree of heaven and black walnut saplings](https://extension.psu.edu/spotted-lanternfly-frequently-asked-questions), not the maples and cherries it feeds on here. **Simplified**: birds keep spongy moth low, but [do not stop an outbreak](https://webarchive.library.unt.edu/web/20130216084233/http:/na.fs.fed.us/wv/eis/info_bulletins/info_bull3.pdf), and woodpeckers alone [may not control ash borers](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3857315/).

## Nature's way, and lasting (`LONG_RULES` 9)
In a long game, also where animals come by themselves:

| Trouble | Nature's way | What is bought |
|---|---|---|
| Deer | A coyote, black bear or bobcat in the patch halves how fast the herd grows | Cull, plant fence, yearly hunt, deer fence. **No brush wall** |
| Flood | A living bank | Logs: 8, for good |
| Drought | Beaver water | Stored water: 8, for good |
| Blight | 20 kinds of plants or more: it takes half of one plant, not all of it | Nothing |
| Dam | One beaver keeps it up | The player's dam holds for good |
| Invaders | Plants take their place. With none left to add, a pulled one stays gone | Pulling, trained volunteers |

- **Fawns**: in central Pennsylvania predators were 46% of fawn deaths, mostly black bears and coyotes ([USGS](https://pubs.usgs.gov/publication/70027090)). The [Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer/predation-and-deer-population) finds no sign that they shrink the herd. So the game slows it and never lowers it. Half is a game number.
- **Mixed plants**: in a grassland experiment, leaf fungi took almost three times as much of single-species plots as of plots with 24 ([Mitchell and others 2002](https://doi.org/10.1890/0012-9658(2002)083[1713:EOGPSD]2.0.CO;2), abstract). It is grassland and leaf fungi, not trees, and the game's 20 kinds and half are game numbers.

## Setbacks
Each patch has one, late in the game, on top of the deer and the invaders. It is announced from the first turn, and plants at risk are marked.

| Setback | Where | What it takes | How to answer |
|---|---|---|---|
| Blight | woods, meadow | The plant most animals rely on | Give them more than one source |
| Flood | creek | Plants that don't grow by water | Creekside plants, or logs to hold the bank |
| Drought | everywhere | Plants that only grow on wet ground | Plants that also grow elsewhere, or stored water |

- **Protecting costs 3 effort and gives up the 10-point bonus.** It is the safe choice; a patch that holds by itself is the better one. In a long game since `LONG_RULES` 9 it costs 8 and lasts.
- Animals are never hit directly. They leave when what they need is gone.
- **A living bank stops any flood**: three kinds of trees or shrubs marked `holds_banks`. There is nothing to buy, the 10-point bonus is kept, and in the long game it works every time. So there are two answers to a flood: logs now, or planting ahead.

**Where the facts come from**
- **Flood and drought** use `habitat` from the dataset. Simplified: a real flood or drought harms some of these plants and spares others.
- **Living bank**: Penn State Extension describes [live stakes](https://extension.psu.edu/live-staking-a-how-to-guide) of black willow and dogwood holding banks, and notes a planted buffer [may not be enough alone](https://extension.psu.edu/streambank-stabilization). Which other species hold banks, and that three kinds are enough, are game rules.
- **Brush wall and yearly hunt**: [slash walls](https://cals.cornell.edu/news/2025/10/slash-walls-prevent-deer-impacts-forest-regeneration) from Cornell, and [managed hunts in Philadelphia parks](https://northeasttimes.com/2015/04/24/deer-management-program-helps-control-overpopulation) (a 2015 report; whether it still runs is not checked). How long a wall lasts and what both cost are game rules.
- **What deer eat**: first their favourites, marked `deer_damage` in the pack, then any plant the dataset says white-tailed deer eat. Favourites are the plants rated C or D in [Rutgers bulletin E271](https://extension.rutgers.edu/deer-resistant-plants), from northern New Jersey. Black cherry is left out; `pack-tools/README.md` says why.
- **They happen here**: flooding and bank erosion in the [Pennypack Creek study](https://tyler.temple.edu/sites/tyler/files/p/PPCreek_ExecSum.pdf), a [drought watch in the southeast of the state](https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf) in autumn 2024, and [two decades of planting trees among deer](https://er.uwpress.org/content/30/1/59) in the Pennypack Preserve. The Pennypack Trust [fences deer out](https://storymaps.arcgis.com/stories/93717060116148d58b0f277366603ce2) of gaps and old fields, and [volunteers clear invasive plants](https://6abc.com/post/earth-day-trees-nature-forest/10495848/) there. The state reduces herds with [extra hunting permits](https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management.html) where forests can't grow back.
- **Simplified**: numbers of deer, how fast they increase and what things cost are game rules, not measurements. White-tailed deer is not a card, because it is the herd

## The guided first game
Six steps by the creek: add cattail, add the muskrat that eats it, end the turn for more effort, add the mink that hunts the muskrat, end the turn again, and then answer the deer. They are about to eat the black willow, and the beaver would leave with it. Reducing the herd and fencing the willow both work, and the end says how they differ. Only one card can be added at a time, so nobody can go wrong. The finish names what the real game adds: invasive plants, setbacks and wishes. New players see it first and can skip it. It can be opened again from How to play. See `app/src/lib/guide.ts`.

## What changes from day to day
- **Land**: woods, meadow or creek, in turn. Based on `habitat` in the data. `pack-tools/lib/vocabulary.ts` says which habitats count as which land.
- **Starting plants**: four, from that kind of land where possible. One is always at risk from an invader, and it is the pest's tree on days with a pest.
- **Invaders**: two invasive plants, or one and a pest, both different from the day before.
- **Setback**: a different kind from the day before, and at least one plant at risk from the start, except from blight.
- **Timing**: every event moves by a turn or two.
- **Wish**: see below. Never the same kind as the day before.
- **Cards**: about 48 a day out of the species recorded in the valley. The row always has three that could live in the patch, while the deck still has them. A new row shows those first.
- **What is dealt**: animals that belong on this land and link to the others come first, unless there are many of their kind already, so that birds don't crowd out frogs and turtles. Food that feeds very many others is dealt less often than food for a few.
- **Known and unknown**: in the pack, `familiarity` marks the species players are likely to know and those that are discoveries, and `short_name` in `taxa.json` gives everyday names such as Inchworm for the fall cankerworm. The full name is under Read more. It is a judgement, not data, so correct it freely. A deck is about 58% familiar, 35% recognisable and 7% discoveries, five at most. None is there at the start, and none is an animal's only food, except golden alexanders for the black swallowtail, whose caterpillars need it. When a card is drawn, a familiar animal counts for 4 more points than others (3 in long games begun before rules 6).

## Rewards
| Reward | Points |
|---|---|
| Animal by its step in the food chain | 2, 5, 9 |
| Each link between two species | 1 |
| Pillar of the patch: a species with 5 links here, or 3 for a keystone species | 3 |
| Threatened species | 2 |
| Thriving animal, with 7 or more | 2 |
| No animal leaves when the setback strikes, without paying to stop it | 10 |
| The wish came true | 10 |
| Each step an invasive plant or a pest has spread, until it is gone | −2 |

- **Plants score nothing alone.** They are the investment.
- **Pillars reward depth.** A few species that many others depend on are worth more than many loose ones, and losing one hurts. White oak, red oak, black cherry and meadow vole are the most common, without having been picked by hand. They make up about 13% of the best scores.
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
Players should always know why they did well or badly, but only after the fact. Every place uses the same sources: food chains, links, pillars, threatened and thriving species, the setback, the wish and invaders.

- **Before a move**: the cost, the links and the dangers. Not the points, or playing becomes picking the highest number.
- **After every move**: a box under the score lists each gain and loss with its reason, such as "Food chain: Cattail → Muskrat → Mink" or "White Oak was eaten by deer". The lines always add up to the change in score, which `points.test.ts` checks.
- **A move without points says what it was good for**, such as the animals a plant lets in.
- **When species are lost**: the box says how many and sums up what caused what, such as "Little Bluestem was eaten by deer → Grasshopper and House Wren left". Below that, and each animal names what it depended on: "Vole left: Oak was its last food here". A player once blamed pulling out a plant for a chain of losses that ending the turn had caused.
- **Before a loss**: each danger says how many animals would leave with the plants it takes, a line above the cards says how many species go if the turn ends now and opens to say why, and tapping a species says who depends on it. Losses are announced in full. What a move would earn is not.
- **At any time**: the game log, with the score by source and every turn so far. It can be copied.
- **At the end**: the same table next to the best game found, what that game reached, and one tip about what cost the most. Not how it was done, so there is a reason to try again.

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
- **On a phone the food web comes first**: whatever acts on the land is one row to swipe, what does harm now in front.
- **Movement**: short and only to show what changed. None when the device asks for reduced motion.

**Where pictures come from.** There is no artist and no image storage, so nothing is uploaded or bought:
1. **Existing photos first**: species photos load straight from Wikimedia, with credit. It also has photos of Pennypack Creek for the start screen. Check the licence of each.
2. **Silhouettes** from [PhyloPic](https://www.phylopic.org) where a photo is missing: free, small, and mostly public domain. Prefer those that need no credit.
3. **Simple shapes in code** for everything else, such as land, effort and setbacks.

Not done yet: land shapes behind the web, shapes in place of the emoji for land and setbacks.

## Seeing where points came from
After a move, the species and links that earned points are lit violet in the patch, with the points on the species. Tapping a score line shows that line alone. Threatened species carry a star at all times.

Cards say what links them to the patch in words, the first link in view and the rest behind a button.

Four tabs above the patch show it in other ways: *Web* shows the links, *Land* draws as many shapes as there are, *Graphs* a line per species, and *Story* tells what happened and why, including what the player, the volunteers and the nursery did.

The info behind each tile lists every action that belongs to it, with what it does, what it costs, the chapter it opens in and what is learned first (`lib/actions.ts`). A stream or a corridor can only be made to a place where the player has begun a long game.

## Keeping it varied
`app/src/lib/__tests__/gameVariety.test.ts` plays 120 days of real puzzles. Run it with `cd app && npx vitest run gameVariety`; it prints the numbers.

| Scenario | Must hold |
|---|---|
| Day to day | Under 30% of cards shared with the day before, never the same land, invader or setback twice running |
| Pests | On 20% to 50% of days, all three of them, always with their tree there at the start and something that eats it among the first 12 cards, where nature has one |
| Different starts | Over 70% of animals take at least twice the effort on some days than on others |
| Within a patch | More than two openings can earn two stars, and lead to different patches |
| Known species | Over 55% of cards familiar, at most one discovery at the start, and none that an animal can't do without |
| Pillars | 8% to 25% of the best score, more than half of them keystone species, and over 20 different ones |
| Choice | At least three moves to choose from on over 75% of turns, besides new cards and ending the turn |
| Looking after the land | Only adding species scores under half of what looking after the land does. Small herd and fences stay within 25% of each other |
| Ways of playing | No single style is best alone on half the days, and suiting the day beats any one style by over 5% (measured: 6%) |

Also check by simulation that planning a few turns ahead beats random play. With these numbers, over 60 days: only adding species 20 points, also pulling out invasive plants 28, and also managing the deer and inviting volunteers 75 (small herd) or 73 (fences).

## What we tried
- **Pests that vanish with their tree**: they cost next to nothing. Dying back a step a turn also keeps the tree from being replanted at once.
- **Pests every other day**: by the creek that meant the adelgid on half the days, which nothing eats. Dull.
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
- **Deer and invasive plants taking 4 of a plant**: stands recovered so fast that only adding species scored almost half of what looking after the land does. At 5 it is under a third. At 6 it was much the same as at 5.
- **Thriving at 5, for 1 point**: nearly every animal got there by itself, and nearly every plant reached 12, so numbers decided nothing.
- **Always dealing the best linked animal**: little bluestem was in 94% of decks and fall cankerworm in 90%. The cause was thin data as much as the dealing: grasshoppers had one food plant. Look for missing links before changing the rules.
- **Room that follows what is left of the food**: every number froze after about 6 turns, and only 3% to 15% still moved. Growing until the plants are bare, then starving, gives the rise and fall one can see.
- **Every plant eater can run wild**: true to the rule but not to life. Monarchs stripped the milkweed. Now it takes a source.
- **Earthworms**: mostly introduced here, and the game leaves introduced species out.

## What players told us, and what changed
From a long game of 61 turns, December 2026:
- **"I lost a species and it cannot come back."** Once the pile was used up, nothing dealt a lost species again. Now empty places in the row are filled after each turn.
- **"I got stuck with 3 plants that deer like, and nothing changed."** In a long game, one card now makes way for a new one after a turn in which none was added. The card says so, and a wished-for animal stays. The daily patch keeps its cards still, as saving up for one is part of the puzzle. Long games begun before this keep their old rule (`rules` in the saved game): they are played again from their moves, so a changed rule would break them.
- **"I thought I'd get 1 new card."** The button now says Swap all.
- **"I did not understand what wishes were."** Tapping a wish explains it and says what counts.
- **A late turn had a dozen events, and the ones that mattered got lost.** The end of a turn now shows one to three headlines (`headlines.ts`): losses with what they caused, invaders with what they threaten, plants nearly gone, then good news. One place is kept for good news. The full list, with points, is one tap away.
- **"So many species it was hard to see."** From 24 species on, lines show only for the species tapped or just added, and buttons show those in danger, few in number, or pillars.

## Places
A game is always played in one place, with only the species and links recorded there, however much data is loaded. In the data, a place is a **deck**: its species, its kinds of land, the setbacks that take turns on each, and the animal that grazes. Costs, timing and points are the same for all.

- **Settings decides what is available**: a place can be chosen once the data of its region is loaded.
- **The player picks one place.** The Play page shows it, and becomes a menu when there is more than one. There are five: the Pennypack Creek valley, Tinicum Marsh in Philadelphia, and three that are no single real place, the Beaver pond, the Meadow and the Backyard wood. Tinicum is a wetland with its own kind of land. Its deck keeps out dry-land plants, so that it plays like a marsh. Ideas for others are in [`places.md`](places.md).
- **Same place, same day, same patch** for everyone, whatever else they have loaded. `decks.test.ts` checks this.
- **To add a place**: add it to `decks` in the pack that has its guide. Each place keeps its own games and best scores.

## Where the species come from
The `pennypack` deck in `pack-tools/packs/0-base.json` lists the species and explains the rule: research-grade iNaturalist records in the watershed, with a slightly wider area for sensitive species whose location is blurred. Small night-time insects are under-recorded, so missing from the list does not mean missing from the valley. Fish are checked against the city's surveys of the creek ([2002 and 2007](https://water.phila.gov/pool/files/Pennypack_CCR_Entire.pdf)): brook trout is left out because it is gone from the creek, and American eel is in although iNaturalist has no record. What restoration studies say about the rules is in [knowledge](knowledge/README.md).

## Known limits and ideas
- Creek days score lower than woods, about 100 against 140 at best, because fewer creek species and links are recorded. Stars are set for each puzzle, so they are as hard to earn.
- A few well recorded species can never be dealt, because all their food in the data is missing from the valley: black-and-white warbler, killdeer, big brown bat and two-lined salamander.
- Whether the long game needs seasons, good and bad years, or a mode to just watch is open.
- **Brown rat and house mouse are in the guide but never cards**, like all species that people brought here. They feed hawks, owls and snakes in the food web of the app. In the game they could come as pests that raid nests: see the cat in `roadmap.md`.
- Bluegill is in the data but never a card: it was stocked here and is not native to streams that flow to the Atlantic ([USGS](https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=385)). The native redbreast sunfish plays that part.
- Some well recorded species are still missing, such as the Huron skipper. Sensitive fern is in the guide but not a card, because hardly anything here is known to need it.
- Shaping the land by actions, and more regions: see [roadmap](roadmap.md).

## Hedges and stream (Élorn valley, France)

The first place outside Pennsylvania. It is a new land (`hedgerows`), so no older game changes and `LONG_RULES` stays the same.

- **Muddy runoff** (`runoff`) comes only in long games there, and first. It takes the species with `clean_gravel`.
- **`HEDGE_KINDS` kinds of hedge plants** stop it, and a drought there too. This follows the principle of nature's way first: planting is better than the grass strip, which is bought.
- Only one clean-gravel animal is dealt before chapter 3, to show what mud does. The others come once the hedges can hold.
- Eating dead leaves or droppings: droppings do not wear down the animal that left them. Dead leaves still count as a small bite, as for the caddisflies in Pennsylvania.
- Daily patches there have only blight and drought, and stay calm.

The independent [oyster trial](oyster-trial.md) runs in `lib/reef.ts` and saves only the Settings switch.

## Water in every patch

Rules 23 start a [water budget](../app/src/lib/waterBudget.ts) in every new Long and Let them come patch. Daily games and earlier saves keep their original rules. Weather uses the trial’s separate seed stream. See the [plan](water-plan.md) for sources. The numbers are playtest choices.

- Add rain (2, 1 or 0) and connected runoff (1 in rain). Reserve stream flow or ebb before subtracting air demand (0 in rain, otherwise 1 where available). Spill excess above the usable limit. A tidal marsh keeps at least two. A hollow fills from incoming water, holds two and empties last.
- Announced droughts last the base capacity in Long and one turn less in Let them come. Meadow and old field hold three. Shady woods hold four. A first empty soil turn limits growth, a second threatens drought-sensitive plants even outside an announced spell. Existing protection and hedges still help. A flood brings rain and two extra units. Spill of at least two triggers flood damage subject to bank protection.
- A pond holds four. Both three and four give pond habitat. Dam damage reduces capacity before work. Repair or build for more room, lower the target to drain or use an outlet for marsh. End turn resolves water. A dry year alternates dry and steady for six turns. Four builders save the first and alternate dry demands until rain resets the count, and repair every third turn.

Run `npx tsx app/sim/audit/water.ts` for 48 paired deals per land and mode, 60 turns each. [The review](https://github.com/adrien59cadri/living-patch/pull/194) accepted 259 versus 206 losses at the Beaver pond in Long (+25.7%). The comparison uses the same bot and starting deal. A difference in later actions can reflect earlier losses.

## Weather and dams trial

For existing rules 22 saves only. A saved seed containing `!pond1` opts into this version of [prototype C](water-plan.md). The marker is stripped before dealing cards or drawing wishes. Old games, other places and daily patches keep their rules. Weather uses a separate random stream per base seed and turn. Keep this version playable if future trials change.

- The tile gives the current level, crest, leak, usable height, outlet and two turns of forecast. Each filled wave is a step of water, the bar is the limit and the pointer shows the expected level after End. Words repeat the forecast.
- The dam starts at height three with a one-step leak. Mend for one effort, build one step for two or open or close the marsh-height outlet for one. Work changes capacity immediately. Only End changes water. Four builders automatically mend or build every third turn up to the chosen limit.
- Wet adds one (40%), dry takes one (18%) and steady holds. Full capacity buffers the first dry turn. Excess spills. After resolution, 18% wear can open a leak or erode an already leaking crest, never below one usable step. Next turn shows the damage before any work.
- Weather replaces dam breaks and dry years. At their former checkpoints the chapter counts a turn with animals and no animal losses. Blight keeps its schedule. While waiting, check the next spells, plant, swap cards, address browsing or decide whether to keep shallows. No extra storage pond.

These are playtest values. Run `npx tsx app/sim/audit/pond.ts` for paired care games. Idle means the policy chose End without another move. The audit also checks whether idle dry or steady turns still offered dam work, a swap or a new wish.

## The valley without us trial

**Why keep one group?** [Johnson and Handel, New York urban woodlands](https://fic.naturalareasnyc.org/docs/management-over-time-steers-fate-urban-forest-restoration) (study summary) compared different amounts of follow-up after clearing and planting. Continued work favoured regenerating native woodland. [K8](knowledge/sources.md) followed repeated shrub removal for seven years in Pennsylvania. Neither establishes that an isolated patch can be left permanently. One monitoring group represents lighter care. It is a design choice, not a measured staffing need.

**What holds weeds back?** [Ahmad and colleagues](https://onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.70396) (meta-analysis, abstract) found less non-native vegetation after replanting than removal alone. Diversity and growth form helped explain variation. [Native priority review](https://www.nature.com/articles/s42003-023-05485-8) (indexed discussion) found a benefit of dense seeding versus controls, with no clear advantage over lower densities. Established cover and variety are imperfect proxies. [Oregon wetland comparison](https://www.sciencedirect.com/science/article/pii/S0006320705000480) (indexed abstract, 36 sites) found that even beaver impoundments could lose richness with increasing reed canarygrass. Beavers help through existing water rules sustaining planted wet margins. No direct weed removal by beavers.

**Trial rules.** New Beaver pond Let them come games only. After chapter four, choosing Step back commits the patch to six payments of four effort, at most one per turn. Groups leave on payments three and six down to one. No further recruitment or free weeding. Ten consecutive clean turns after the last payment earn one achievement. A pull, weed left growing or species loss resets the count. The nursery alternates among scarce plants when possible. The numbers are playtest assumptions.
