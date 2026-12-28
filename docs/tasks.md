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
| 29 | [Maps between devices](#29-maps-between-devices) | Test | Small | Open |
| 30 | [A late choice worth weighing](#30-a-late-choice-worth-weighing) | Design | Medium | Open |

**Order** 28, 29, 30.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a new place would be chosen, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)). Numbers are not used again.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| What follows the oyster trial | A design in `docs/`, no code | After task 18 |

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead.

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **The next place** is not chosen. The Loire leads, and nothing is built for it before the player has tried the trials

## 28. One list of trials

**Goal.** "Try new features" on the play menu leaves out The valley without us, which can only be turned on in Settings. The menu and Settings also describe the same trials in different words.

**Build**
- One list in code with each trial's name, description, the games it affects and where it opens. The play menu and Settings both read it
- The valley without us on the play menu. Say that it needs a new Let them come game at the Beaver pond and starts after chapter 4
- When a game is already saved there, say that it keeps its rules. Offer to continue it or to start a new one, and never replace it without asking

**Done when** a browser test at 360 px starts each trial from the play menu, and a game saved before a trial was turned on still opens and plays as before.

## 29. Maps between devices

**Goal.** Copying a map works in one browser. Check that it also holds up when the other device is not the same.

**Build**
- Tests with two separate browser contexts: another region in progress on the second one, a disabled pack, a different difficulty, and a patch with older rules
- A refusal names the first problem and how to solve it, and leaves both regions as they were
- After a valid load, the next turn, streams and lessons match the first device. Undo brings the old map back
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
