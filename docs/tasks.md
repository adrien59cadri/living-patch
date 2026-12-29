# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 37 | [The oyster reef as a patch](#37-the-oyster-reef-as-a-patch) | Build | Large | Open |
| 46 | [The water level in the top bar](#46-the-water-level-in-the-top-bar) | Build | Small | Open |
| 47 | [When Let them come runs out of choices](#47-when-let-them-come-runs-out-of-choices) | Design | Medium | Open |
| 42 | [First run of the monthly checks](#42-first-run-of-the-monthly-checks) | Data | Medium | Open |
| 45 | [Split game.ts](#45-split-gamets) | Repo | Large | After 37 |

**Order** 46 first, as it is small. 37 and 47 can go side by side: 47 only measures and tries things out, and changes no rules on `main`. 45 after 37. 42 at any time.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)), 28 One list of trials ([#185](https://github.com/adrien59cadri/living-patch/pull/185)), 29 Maps between devices ([#191](https://github.com/adrien59cadri/living-patch/pull/191)), 31 The nursery in pictures ([#186](https://github.com/adrien59cadri/living-patch/pull/186)), 32 Water and weather in the graphs ([#188](https://github.com/adrien59cadri/living-patch/pull/188)), 33 In development or published ([#187](https://github.com/adrien59cadri/living-patch/pull/187)), 34 Water in every patch, the plan ([#189](https://github.com/adrien59cadri/living-patch/pull/189)), 36 Species of the oyster reef ([#190](https://github.com/adrien59cadri/living-patch/pull/190)), 30 A late choice worth weighing ([#192](https://github.com/adrien59cadri/living-patch/pull/192)), 35 Water in every patch, the rules ([#194](https://github.com/adrien59cadri/living-patch/pull/194)), 38 Enough life for the reef ([#195](https://github.com/adrien59cadri/living-patch/pull/195)), 39 A fresh start for saved games ([#197](https://github.com/adrien59cadri/living-patch/pull/197)), 40 The water box ([#199](https://github.com/adrien59cadri/living-patch/pull/199)), 41 Safe updates ([#202](https://github.com/adrien59cadri/living-patch/pull/202)), 43 Unused code ([#203](https://github.com/adrien59cadri/living-patch/pull/203)), 44 Shorter game documents ([#205](https://github.com/adrien59cadri/living-patch/pull/205)). Numbers are not used again.

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Task 37 may do both.**

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **One fresh start, only once.** Games begun before rules 24 were dropped in [#197](https://github.com/adrien59cadri/living-patch/pull/197). From now on every rule that a saved game began with stays supported, as before. Only the player can ask for another reset. No agent proposes one as part of a task
- **Late in a game**: no shared work budget. It would have mattered in 4 of 268 turns. Measure again once the water box is in, then look at one [great work](late-game.md)
- **One system.** A new place is a patch on the map, with its own species, land and actions, played like every other patch. No more separate small games
- **New places go straight on the map**, marked as in development until the player says that they are ready. They need no trial first. The Élorn valley stays in development until the player has played it
- **Water belongs to every patch** and to every turn. The rules are in since number 23, the picture since #199

## 37. The oyster reef as a patch

**Goal.** The player does not want the oyster trial as a separate small game. The reef becomes a patch like the others, with its own species and actions. The water box is in since [#199](https://github.com/adrien59cadri/living-patch/pull/199). The first list of species is in [New York Harbor](knowledge/new-york-harbor.md).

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

## 42. First run of the monthly checks

**Goal.** The workflows "Check data online" and the scheduled simulation have never run. Find out whether they work before we rely on them.

**Build**
- Start both by hand from the Actions tab. If that is not possible, run the same commands locally and say so
- Fix the workflows where they fail. A site that refuses robots is not a failure: count it apart
- Go through what the data check reports: dead links, quotes that are gone, changed names and statuses. Replace a source only with one that says the same. Never write a quote from memory
- The three standing warnings of `pack:validate`: two frogs that eat algae but are listed as carnivores, and a toad in a group without a guide. Find out what the sources say about tadpoles before choosing

**Watch out**: a changed diet, link or status can change the game. The fixed games must stay the same. If a correction would change them, leave it out and list it for the player.

**Done when** both workflows have a finished run linked in the pull request, with a short table: found, fixed, left and why.

## 45. Split game.ts

**Goal.** `game.ts` has 2,530 lines. Each change to the game means reading most of it. The herd, water and rules already have their own files.

**Build**
- Move whole subjects to their own files, one commit each: invaders and pests, hunting and predators, mowing and trees, nursery and seeds, and prices with `canDo`. `play` and the end of a turn stay
- No circular imports, no new layers and no renamed functions
- Drop exports that nothing uses

**Watch out**: no rule changes, and the same `LONG_RULES`. Prove it with `app/sim/audit/parity.ts` against `main`.

**Done when** `game.ts` is under 1,200 lines, the proof is in the pull request, and the fixed games are untouched.

## 46. The water level in the top bar

**Goal.** The player asked where to see the water level. In Let them come the water box stands below "Nearby" and "Settling in", so on a phone it takes a long scroll. The top bar stays on the screen and already says "💧 Pond".

**Build**
- In every patch the top bar shows the name, the level and the change at the end of this turn, such as "💧 Pond 4/4 · −1", with ⚠ when the box warns
- A tap scrolls to the water box and opens it
- A dam that lost height but does not leak is not "sound": say that it is lower and can be built up

**Watch out**: the top bar keeps its height at 360 px. No rules and no numbers change. The daily patch stays as it is.

**Done when** screenshots at 360 px of the pond and the woods, calm and with a warning, are in the pull request.

## 47. When Let them come runs out of choices

**Goal.** In Let them come the cards are plants only, and they run out early. After that the player just ends turns. A real game shows it: at the Beaver pond the last card went on turn 25. By turn 40 there were 105 species, no species had ever been lost, 35 effort was saved, and not one action could be paid for or used. Ending 40 more turns loses nothing.

`beaver_pond/wild/long-e8bkg/24/evea1cecep0eha4a3ea0a1ea1a2a4ea3a3a3ea0ep1ega0a1a2a2a3a3a4ea0ea0eve2gp2eve3p2eya0a2ep0a4a4a3ea0a1a1a1ea0a3a4ega3a3a0a0a0e2b26ep1ete4xep2e5`

A first look with the care bot (8 deals per place, 60 turns) says that it is so everywhere, on Hard too:

| Let them come | Cards gone from turn, Normal / Hard | Effort left at turn 60 |
|---|---|---|
| Pennypack | 13 / 16 | 84 / 100 |
| Tinicum | 11 / 12 | 154 / 178 |
| Beaver pond | 17 / 30 | 121 / 132 |
| Meadow | 27 / 33 | 106 / 92 |
| Backyard wood | 18 / 17 | 94 / 107 |
| Élorn valley | 11 / 11 | 158 / 148 |

Long games keep their cards until turn 56 or later, and end with 7 to 54 effort.

**Investigate**
- Measure with 48 deals per place and difficulty: when the cards run out, turns with nothing to pay for, effort left, and losses after that. Also at the slower pace
- Why the row stays empty: do seedlings, raising, the nursery and wishes offer anything then?
- Try these on a branch and compare them. Each uses what the game has already
  - **A real ending.** When the cards are gone and the patch has been calm for some turns, say so, show what stands, and lead to the next place on the map. The player can always go on
  - **Effort for the neighbors.** What is left over helps another place of the same world: young plants, a stream or a corridor
  - **Plants that need renewal.** Old or crowded plants thin out and come back as cards, as in succession. Look for sources first
  - **Fewer cards at a time**, so that they last longer

**Watch out**: no rule changes on `main` in this task. Easy games are fine, the player said so. The point is having a choice each turn, or an ending, not more losses. The Beaver pond game above must keep playing as it did.

**Done when** `late-game.md` has the measurements, a comparison of the four, one recommendation, and what it would cost to build. The player chooses.
