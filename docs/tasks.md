# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 28 | [One list of trials](#28-one-list-of-trials) | Fix | Small | Open |
| 31 | [The nursery in pictures](#31-the-nursery-in-pictures) | Fix | Small | Open |
| 32 | [Water and weather in the graphs](#32-water-and-weather-in-the-graphs) | Build | Small | Open |
| 33 | [In development or published](#33-in-development-or-published) | Build | Medium | Open |
| 34 | [Water in every patch, the plan](#34-water-in-every-patch-the-plan) | Design | Medium | Open |
| 35 | [Water in every patch](#35-water-in-every-patch) | Build | Large | Waits for the review of 34 |
| 36 | [Species of the oyster reef](#36-species-of-the-oyster-reef) | Data | Medium | Open |
| 37 | [The oyster reef as a patch](#37-the-oyster-reef-as-a-patch) | Build | Large | After 33, 35 and 36 |
| 29 | [Maps between devices](#29-maps-between-devices) | Test | Small | Open |
| 30 | [A late choice worth weighing](#30-a-late-choice-worth-weighing) | Design | Medium | Open |

**Order** 28, 31, 33, 32, 34, 36, 29, 30. Then 35 and 37, one after the other.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)). Numbers are not used again.

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Tasks 35 and 37 may do both**, never at the same time.

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **One system.** A new place is a patch on the map, with its own species, land and actions, played like every other patch. No more separate small games
- **New places go straight on the map**, marked as in development until the player says that they are ready. They need no trial first
- **Water belongs to every patch** and to every turn. The weather trial at the Beaver pond is the start of it, and ends when task 35 lands

## 28. One list of trials

**Goal.** "Try new features" on the play menu leaves out The valley without us, which can only be turned on in Settings. The menu and Settings also describe the same trials in different words.

**Build**
- Take "Two reefs, one boat" out of the play menu and out of Settings. The button on the map stays until task 37 replaces it
- One list in code with each remaining trial's name, description, the games it affects and where it opens. The play menu and Settings both read it
- The valley without us on the play menu. Say that it needs a new Let them come game at the Beaver pond and starts after chapter 4
- When a game is already saved there, say that it keeps its rules. Offer to continue it or to start a new one, and never replace it without asking

**Done when** a browser test at 360 px starts each trial from the play menu, and a game saved before a trial was turned on still opens and plays as before.

## 29. Maps between devices

**Goal.** Copying a map works in one browser. Check that it also holds up when the other device is not the same.

**Build**
- Tests with two separate browser contexts: another region in progress on the second one, a disabled pack, a different difficulty, and a patch with older rules
- A refusal names the first problem and how to solve it, and leaves both regions as they were
- After a valid load, the next turn, streams and lessons match the first device. Undo brings the old map back
- A map copied before its region got a new place still loads. Today `inspectRegion` refuses it, because the list of places must match exactly. The new place then starts empty
- One small, versioned map code kept with the tests, so that a later change cannot break maps that people have saved

**Done when** these tests pass, and any fault they found is fixed in the same pull request.

## 30. A late choice worth weighing

**Goal.** In the [Step back audit](https://github.com/adrien59cadri/living-patch/pull/181), only 4 of 480 turns after chapter 4 offered two jobs that could be paid for, and effort still piles up. A design with measurements, no change to the game.

**Do**
- Let `app/sim/audit/valley.ts` print replay codes, and list the ones for `long-p3001!valley1` and `long-p3004!valley1` at the start of chapter 5 and at the end
- Count apart, and only for turns **before** the award: turns with one job, turns with two or more, offers that only repeat, unused effort and losses
- Compare on paper two or three ways to make effort scarce late in the game, among them a payment that competes with caring for a weak wet margin, and one [great work](late-game.md) paid over time. For each: what the player gives up, when waiting is the better move, and how it could fail
- Recommend one, with the smallest trial that would test it

**Done when** a page in `docs/` holds the numbers, the replay codes and the recommendation. The player and Claude decide before anything is built.

## 31. The nursery in pictures

**Goal.** The nursery plants something nearly every turn, so the Story fills up with the same sentence.

**Build**
- In the Story, one small line for the nursery: its icon, the photo of the plant and the number, such as 🪴 [photo] +3. No sentence
- A tap on the photo opens the plant, as elsewhere. Screen readers still get the whole sentence
- A plant without a photo gets its silhouette
- Where it fits, the same short form for the other helpers in `HELPERS_DID` ([game.ts](../app/src/lib/game.ts)): trained volunteers and mowing

**Watch out**: `turns.ts` finds helpers by the start of the news sentence. Keep the sentence in the data, and change only what is drawn.

**Done when** screenshots at 360 px show the Story of a long game before and after, and replay codes give the same games.

## 32. Water and weather in the graphs

**Goal.** The Graphs view shows every species turn by turn, but not the water that explains many of the changes.

**Build**
- A water graph at the top of Graphs, for each game that has a water level: the level per turn, with the names Meadow, Wet meadow, Marsh and Pond
- With weather on: a row of rain, steady and dry under it, and a line for how much the dam can hold
- Mark the turns when a dam broke, a dry year began, or the player changed the water
- It lines up with the species graphs, so that a drop in the water can be compared with a drop in a species

**Watch out**: levels are already in the history of a game, and the weather follows from its seed. Record nothing new in the save unless that proves impossible. Draw from data that task 35 can extend to every patch.

**Done when** it works for an old saved game too, and a table or text says the same as the picture.

## 33. In development or published

**Goal.** Every place on the map has one clear status, and unfinished places can be played there. Today a deck has no status, a planned place is `in_progress` or `idea`, and trials live somewhere else.

**Build**
- One status for every place, in the packs: **idea** (cannot be played), **in development** (can be played, not finished) or **published**
- Settings: "Show places in development on the map", off at first. Ideas stay visible as today
- On the map and in the game, a place in development has a mark and one line on what is still missing
- Published: the five Pennsylvania places. In development: the Élorn valley. Loire and Cher becomes an idea until it has a deck

**Watch out**
- Turning the switch off deletes nothing. A place with a saved game stays visible, and its game still opens
- A hidden place never blocks another one, and does not count as "not started", in goals, or in the overview
- Leave places in development out of the daily patch
- Copied maps from before must still load (task 29)

**Done when** a browser test turns the switch on and off with a game saved in the Élorn valley, and the pack checker refuses a deck without a status.

## 34. Water in every patch, the plan

**Goal.** Water should matter in each patch, every turn, and be simple to see. The player described a box: what comes in, what is stored, what goes out. A design with measurements, no change to the game.

**The box**

| Where | What | Depends on |
|---|---|---|
| From above | Rain | The weather of the turn |
| From the left | Water running in, from uphill or upstream | The place, the rain, later the patch upstream |
| In the middle | What is stored, and the most that fits | Soil, wet hollows, ponds, and a dam and its leaks |
| Upward | Evaporation, and what plants use | The weather |
| To the right | What runs over or out | How full it is, leaks, an open outlet |

**Do**
- Read the [water plan](water-plan.md) first, and use its sources. Find sources for what is new: soil that stores water, and evaporation
- For each land in the packs (woods, meadow, creek, marsh, old field, shady woods, hedges and stream, beaver pond), write down its inputs, its storage, how full it starts, and what is normal there. Dry woods are not a failed pond. In a tidal marsh the tide comes in and goes out
- Keep numbers small and whole. A player should be able to work out the next level from the picture
- Say how the levels meet what exists: `fitAt` in [water.ts](../app/src/lib/water.ts), drought, flood, the dam break, the dry year, and the actions dam, pond, drain, mend, build and outlet. Aim to replace rules, not to add a layer on top of them
- "Raise the water" goes. The player changes what can be stored, and the weather fills it
- Draw the box at 360 px for four cases: dry woods, a full pond, a leaking dam, a creek after rain
- Test the numbers outside the game with the same weather for each land. In the pond trial, losses rose from 113 to 134 in Let them come and from 43 to 91 in the Long game. Say what you expect here, and how a player can prevent it

**Decide in the page**: which game modes get it first. The suggestion is new Long and Let them come games. The daily patch stays as it is until those have been played.

**Done when** `docs/water-plan.md` holds the table for each land, the order of the steps in a turn, the four pictures and the numbers. Claude reviews it before task 35 starts.

## 35. Water in every patch

**Goal.** Build the plan of task 34. **Start only after Claude has said yes in the pull request of task 34.**

**Build**
- One water step in the turn, in its own file, used by every land. It takes the values of the place from data, not from its name
- The box as one component, in every patch: arrows in and out with their numbers, the level, the most that fits, and one sentence on the end of this turn. It takes the place of `PondView` and the older water tiles
- Each action on water shows how it would change the box before it is paid for
- The water graph of task 32 works in each patch
- The switch "Weather and dams" goes away, as this is now how the game works

**Watch out**
- A new number for `LONG_RULES`. Games begun before, with or without `!pond1`, play exactly as they did, and the fixed games pass without a refresh
- Compare each land before and after on the same deals. Stop and ask if losses rise by more than a quarter in any of them
- Update [game design](game-design.md) and How to play

**Done when** a player can see at 360 px in a wood, a meadow, a creek, a marsh and the pond what comes in, what goes out and what will be left.

## 36. Species of the oyster reef

**Goal.** What an ordinary patch needs before "Oyster reef" can be one: species, who needs whom, and sources. Data only, nothing to play yet.

**Do**
- Start from [New York Harbor](knowledge/new-york-harbor.md) and the Maryland-to-Maine guide. Pick one real site for the patch and say why
- List the species recorded there, or near there with a reason. Aim for enough plants and algae, small animals, fish, crabs and birds to play a patch with. Say so if the evidence does not reach that far
- Add missing species and sourced links: who eats whom, and who shelters or lays eggs in shell
- Two gaps are known. No source names an animal that leaves when a reef dies, so shelter there helps but is never a must. Nothing says how much food an oyster needs, so floating algae are one simple food for all, and are marked as made up
- List the actions people really take there, such as laying shell, bringing young oysters, counting and leaving a reef alone, each with a source, and what can go wrong

**Done when** the pack checks and the quote check pass, and the pull request holds the list for a deck: species, needs, actions, setbacks, and what stays unknown.

## 37. The oyster reef as a patch

**Goal.** The player does not want the oyster trial as a separate small game. The reef becomes a patch like the others, with its own species and actions. It needs tasks 33, 35 and 36.

**Build**
- "Oyster reef" is a deck on the Pennsylvania map, **in development**, where the idea stands today. Long and Let them come games work, with chapters, Story, Graphs, replay codes and Copy map
- A new land for water that is always there. The water box shows the tide coming in and going out
- Its actions run through the same list as all others (`actions.ts`, `priceOf`, `play`): lay shell, bring young oysters, survey, and what task 36 supports
- Keep the best idea of the trial: oysters that were brought and oysters that came by themselves are counted apart, and a reef that lives on without the boat is worth more than one that does not
- Then remove the trial: its page, its rules in `reef.ts`, its switch and its tests. The old address leads to the place on the map

**Watch out**
- Special cases by the name of the place are not allowed in `game.ts`. If a rule is missing, make it one that another land could use, such as "needs a hard surface"
- Nobody can be asked to do what the patch does not offer: no deer, weeds, fences or volunteers pulling weeds, unless a source supports them
- Compare a player who surveys, one who only brings oysters and one who only ends turns. The last one must not win

**Done when** a player starts it from the map and plays it like any other patch, and no page or setting mentions a separate oyster game.
