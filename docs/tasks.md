# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 40 | [The water box](#40-the-water-box) | Build | Medium | Open |
| 37 | [The oyster reef as a patch](#37-the-oyster-reef-as-a-patch) | Build | Large | After 40 |
| 41 | [Safe updates](#41-safe-updates) | Repo | Small | Open |
| 42 | [First run of the monthly checks](#42-first-run-of-the-monthly-checks) | Data | Medium | Open |
| 43 | [Unused code](#43-unused-code) | Repo | Small | Open |
| 44 | [Shorter game documents](#44-shorter-game-documents) | Repo | Medium | Open |
| 45 | [Split game.ts](#45-split-gamets) | Repo | Large | After 37 |

**Order** 40, then 37, then 45, one after the other, as each touches the same files. **41 to 44 change nothing in the game** and can be done at any time, next to 40 and 37, each in its own pull request. They leave `game.ts`, `Land.tsx`, `turns.ts` and `HowToPlayPage.tsx` alone.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)), 28 One list of trials ([#185](https://github.com/adrien59cadri/living-patch/pull/185)), 29 Maps between devices ([#191](https://github.com/adrien59cadri/living-patch/pull/191)), 31 The nursery in pictures ([#186](https://github.com/adrien59cadri/living-patch/pull/186)), 32 Water and weather in the graphs ([#188](https://github.com/adrien59cadri/living-patch/pull/188)), 33 In development or published ([#187](https://github.com/adrien59cadri/living-patch/pull/187)), 34 Water in every patch, the plan ([#189](https://github.com/adrien59cadri/living-patch/pull/189)), 36 Species of the oyster reef ([#190](https://github.com/adrien59cadri/living-patch/pull/190)), 30 A late choice worth weighing ([#192](https://github.com/adrien59cadri/living-patch/pull/192)), 35 Water in every patch, the rules ([#194](https://github.com/adrien59cadri/living-patch/pull/194)), 38 Enough life for the reef ([#195](https://github.com/adrien59cadri/living-patch/pull/195)), 39 A fresh start for saved games ([#197](https://github.com/adrien59cadri/living-patch/pull/197)). Numbers are not used again.

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Task 37 may do both.**

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **One fresh start, only once.** Games begun before rules 24 were dropped in [#197](https://github.com/adrien59cadri/living-patch/pull/197). From now on every rule that a saved game began with stays supported, as before. Only the player can ask for another reset. No agent proposes one as part of a task
- **Late in a game**: no shared work budget. It would have mattered in 4 of 268 turns. Measure again once the water box is in, then look at one [great work](late-game.md)
- **One system.** A new place is a patch on the map, with its own species, land and actions, played like every other patch. No more separate small games
- **New places go straight on the map**, marked as in development until the player says that they are ready. They need no trial first. The Élorn valley stays in development until the player has played it
- **Water belongs to every patch** and to every turn. The rules are in since number 23, the picture follows

## 37. The oyster reef as a patch

**Goal.** The player does not want the oyster trial as a separate small game. The reef becomes a patch like the others, with its own species and actions. It needs task 40. The first list of species is in [New York Harbor](knowledge/new-york-harbor.md).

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

## 40. The water box

**Goal.** The rules for water are in ([plan](water-plan.md)), but the screen shows only "2 stored, next 3 of 3". Draw the box that the player asked for, in every patch.

**Build**
- One component for every land: rain from above, water running in from the left, what is stored in the middle against the most that fits, evaporation upward, and what runs out to the right. Each arrow has its number and disappears at zero
- The look of the earlier pond picture: water in blue, soil, a dam with its leak where there is one, and the weather now and in the next two turns
- One sentence on the end of this turn and why. The sum in digits goes under "How this works"
- Each job on water shows how it would change the box before it is paid for. The same for storing water before a drought, a dug hollow and a dam on the creek
- Say in plain words when the soil will be empty, and which plants are at risk
- The water graph works in every patch, with the names that fit the land
- How to play gets a short part on water

**Watch out**
- It must not push the cards off a phone screen. Closed, it is one row: the weather, the level and the change. It opens with a tap, and opens by itself the first time and when something is at risk
- No rule and no number changes. Everything in the picture is also said in words

**Done when** screenshots at 360 px of the woods, meadow, creek, marsh and pond are in the pull request, closed and open, and one of a dry spell in the woods with plants at risk.

## 41. Safe updates

**Goal.** `npm audit` reports known problems: `react-router` in the app (high), and 15 in `pack-tools`, 3 of them critical. The app is a static site and `pack-tools` runs only on our side, so the risk is low, but the noise hides a real one.

**Build**
- `react-router-dom` to the newest 7.x, and `react-router` listed as a dependency or its one import changed (`ExampleSpeciesLink.tsx`)
- `vitest` in `pack-tools` to the version that the app uses, and what else the audit names there
- Other packages to their newest minor version. No other major versions: list those in the pull request, with what each would bring and cost

**Watch out**: Playwright stays as it is, since it must match the installed browser. Links, the back button and reload behave as before.

**Done when** both audits are clean or each remaining line is explained, and all unit and browser tests pass.

## 42. First run of the monthly checks

**Goal.** The workflows "Check data online" and the scheduled simulation have never run. Find out whether they work before we rely on them.

**Build**
- Start both by hand from the Actions tab. If that is not possible, run the same commands locally and say so
- Fix the workflows where they fail. A site that refuses robots is not a failure: count it apart
- Go through what the data check reports: dead links, quotes that are gone, changed names and statuses. Replace a source only with one that says the same. Never write a quote from memory
- The three standing warnings of `pack:validate`: two frogs that eat algae but are listed as carnivores, and a toad in a group without a guide. Find out what the sources say about tadpoles before choosing

**Watch out**: a changed diet, link or status can change the game. The fixed games must stay the same. If a correction would change them, leave it out and list it for the player.

**Done when** both workflows have a finished run linked in the pull request, with a short table: found, fixed, left and why.

## 43. Unused code

**Goal.** `npx knip` lists one component that nothing uses (`NeighborCategoryTile.tsx`), about 50 exports and 40 types that nothing imports.

**Build**
- Remove what is not used at all, with tests that only test it. Where the file itself still uses it, only drop the `export`
- `rules ?? 1` in `records.ts`, `patches.ts` and `PlayPage.tsx` is left from before rules 24: every save has a number now
- A small `knip` settings file that knows the scripts in `app/sim` and the service worker, and `npm run check:unused`. Not part of `check` yet

**Watch out**: `service-worker.js` and the scripts in `app/sim` are used, although knip says no. Leave exports of `game.ts` for task 45.

**Done when** the command is clean apart from `game.ts`, and the pull request says how many lines went.

## 44. Shorter game documents

**Goal.** `game-design.md` has 13,700 words, and much of it tells how rules worked before 24. Every agent pays for reading that.

**Build**
- Describe the game as it is now, in the present. Remove what only old saves needed. Keep the reason for a choice where somebody might undo it, and every source
- Move finished plans to `docs/archive/`, after moving what is still open to the roadmap: check `oyster-trial.md` (stays until 37 is done), `game-modes.md`, `slower-pace.md`, `seasons-plan.md`, `land-plan.md` and `plan-fungi-support.md`
- The roadmap lists what is ahead, not what is done
- Check each statement about a rule against the code. Where they differ, the code is right: list the differences

**Watch out**: leave "Water in every patch" and `water-plan.md` alone, since task 40 works there. Player decisions are never removed.

**Done when** `game-design.md` is under 8,000 words, `check:docs` passes, and the pull request lists what was moved and which statements were wrong.

## 45. Split game.ts

**Goal.** `game.ts` has 2,530 lines. Each change to the game means reading most of it. The herd, water and rules already have their own files.

**Build**
- Move whole subjects to their own files, one commit each: invaders and pests, hunting and predators, mowing and trees, nursery and seeds, and prices with `canDo`. `play` and the end of a turn stay
- No circular imports, no new layers and no renamed functions
- Drop exports that nothing uses

**Watch out**: no rule changes, and the same `LONG_RULES`. Prove it with `app/sim/audit/parity.ts` against `main`.

**Done when** `game.ts` is under 1,200 lines, the proof is in the pull request, and the fixed games are untouched.
