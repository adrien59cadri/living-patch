# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 35 | [Water in every patch](#35-water-in-every-patch) | Build | Large | Open, [plan approved with changes](water-plan.md#changes-from-the-review) |
| 37 | [The oyster reef as a patch](#37-the-oyster-reef-as-a-patch) | Build | Large | After 35 and 38 |
| 38 | [Enough life for the reef](#38-enough-life-for-the-reef) | Data | Medium | Open |
| 30 | [A late choice worth weighing](#30-a-late-choice-worth-weighing) | Design | Medium | Open |

**Order** 35, 38, 30, then 37.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)), 28 One list of trials ([#185](https://github.com/adrien59cadri/living-patch/pull/185)), 29 Maps between devices ([#191](https://github.com/adrien59cadri/living-patch/pull/191)), 31 The nursery in pictures ([#186](https://github.com/adrien59cadri/living-patch/pull/186)), 32 Water and weather in the graphs ([#188](https://github.com/adrien59cadri/living-patch/pull/188)), 33 In development or published ([#187](https://github.com/adrien59cadri/living-patch/pull/187)), 34 Water in every patch, the plan ([#189](https://github.com/adrien59cadri/living-patch/pull/189)), 36 Species of the oyster reef ([#190](https://github.com/adrien59cadri/living-patch/pull/190)). Numbers are not used again.

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Tasks 35 and 37 may do both**, never at the same time.

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **One system.** A new place is a patch on the map, with its own species, land and actions, played like every other patch. No more separate small games
- **New places go straight on the map**, marked as in development until the player says that they are ready. They need no trial first. The Élorn valley stays in development until the player has played it
- **Water belongs to every patch** and to every turn. The weather trial at the Beaver pond is the start of it, and ends when task 35 lands

## 30. A late choice worth weighing

**Goal.** In the [Step back audit](https://github.com/adrien59cadri/living-patch/pull/181), only 4 of 480 turns after chapter 4 offered two jobs that could be paid for, and effort still piles up. A design with measurements, no change to the game.

**Do**
- Let `app/sim/audit/valley.ts` print replay codes, and list the ones for `long-p3001!valley1` and `long-p3004!valley1` at the start of chapter 5 and at the end
- Count apart, and only for turns **before** the award: turns with one job, turns with two or more, offers that only repeat, unused effort and losses
- Compare on paper two or three ways to make effort scarce late in the game, among them a payment that competes with caring for a weak wet margin, and one [great work](late-game.md) paid over time. For each: what the player gives up, when waiting is the better move, and how it could fail
- Recommend one, with the smallest trial that would test it

**Done when** a page in `docs/` holds the numbers, the replay codes and the recommendation. The player and Claude decide before anything is built.

## 35. Water in every patch

**Goal.** Build the [plan for water](water-plan.md), with the [changes from the review](water-plan.md#changes-from-the-review). Where they differ, the changes win.

**In two pull requests**
1. The water step, its data for each land, and the new rules, with the comparison of losses. The box can be plain
2. The box itself, the previews of each action, the graph and How to play

**Build**
- One water step in the turn, in its own file, used by every land. It takes the values of the place from data, not from its name
- The box as one component, in every patch: arrows in and out with their numbers, the level, the most that fits, and one sentence on the end of this turn. It takes the place of `PondView` and the older water tiles
- Each action on water shows how it would change the box before it is paid for
- The water graph works in each patch
- The switch "Weather and dams" goes away, as this is now how the game works

**Watch out**
- A new number for `LONG_RULES`. Games begun before, with or without `!pond1`, play exactly as they did, and the fixed games pass without a refresh
- Compare each land before and after on the same deals. Stop and ask if losses rise by more than a quarter in any of them
- Update [game design](game-design.md) and How to play

**Done when** a player can see at 360 px in a wood, a meadow, a creek, a marsh and the pond what comes in, what goes out and what will be left.

## 37. The oyster reef as a patch

**Goal.** The player does not want the oyster trial as a separate small game. The reef becomes a patch like the others, with its own species and actions. It needs tasks 35 and 38. The first list of species is in [New York Harbor](knowledge/new-york-harbor.md).

**Build**
- "Oyster reef" is a deck on the Pennsylvania map, **in development**, where the idea stands today. Long and Let them come games work, with chapters, Story, Graphs, replay codes and Copy map
- A new land for water that is always there. The water box shows the tide coming in and going out
- Its actions run through the same list as all others (`actions.ts`, `priceOf`, `play`): lay shell, bring young oysters, survey, and what the [evidence](knowledge/new-york-harbor.md) supports
- Keep the best idea of the trial: oysters that were brought and oysters that came by themselves are counted apart, and a reef that lives on without the boat is worth more than one that does not
- Then remove the trial: its page, its rules in `reef.ts`, its switch and its tests. The old address leads to the place on the map

**Watch out**
- Special cases by the name of the place are not allowed in `game.ts`. If a rule is missing, make it one that another land could use, such as "needs a hard surface"
- Nobody can be asked to do what the patch does not offer: no deer, weeds, fences or volunteers pulling weeds, unless a source supports them
- Compare a player who surveys, one who only brings oysters and one who only ends turns. The last one must not win

**Done when** a player starts it from the map and plays it like any other patch, and no page or setting mentions a separate oyster game.

## 38. Enough life for the reef

**Goal.** Task 36 looked at one park, Soundview, and found about a dozen species, too few to play with. No new field survey is needed. Widen the place instead.

**Do**
- Call the place "New York Harbor" and use records from the whole harbor and the bays next to it. Say for each species where it was recorded and when. Soundview stays the example under "In real life"
- Fill the three gaps: algae and other producers, small animals that are eaten, and birds of the shore. Good places to look are the lists of the harbor reefs, the estuary program, the parks and dated public records such as GBIF
- Aim for 40 species or more, with at least 10 producers and 15 small animals. Each animal needs a food that is on the list, with a source
- An old survey is enough for a species that is common in the region, if the date is given. Leave it out where a source says that it is gone
- Floating algae stay one simple food for all, marked as made up

**Done when** the pack checks and the quote check pass, and a table shows for each species what it needs on the reef and whether it can be met. If 40 cannot be reached honestly, give the number that can, and say what a smaller patch would lose.
