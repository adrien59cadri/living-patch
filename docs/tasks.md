# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open** and whose "Needs" are met
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request

| | Task | Size | Needs | Status |
|---|---|---|---|---|
| 1 | [Playable replays](#1-playable-replays) | Medium | | Open |
| 2 | [Scheduled simulation runs](#2-scheduled-simulation-runs) | Medium | | Open |
| 3 | [UK research](#3-uk-research) | Small | | Open |
| 4 | [Sources for the Basque Country](#4-sources-for-the-basque-country) | Small | | Open |
| 5 | [World overview and resets](#5-world-overview-and-resets) | Medium | The Play menu, below | Waiting |

**Being worked on elsewhere, so leave these files alone where you can**

| Work | Files | State |
|---|---|---|
| The Play menu and its addresses ([game modes](game-modes.md), step 1) | `PlayPage.tsx`, `App.tsx`, `HomePage.tsx`, `MapPage.tsx` | Built, about to be merged |
| World in one mode, then places that open as you go (steps 3 and 4) | `game.ts`, `decks.ts`, `patches.ts`, `MapPage.tsx` | Next |
| Difficulty that no longer changes the deal | `level.ts`, `decks.ts`, `gameStorage.ts` | After that |

A task that needs a change to `game.ts` or a new `LONG_RULES` number is not one for this list. Say so in the pull request instead.

## 1. Playable replays

**Goal.** Someone gets a short code in a message, opens it, and watches that game turn by turn. This is roadmap P3.1.

**Build**
- A page at `/play/replay?code=…` with a field to paste a code or a whole copied log
- Steps forward and back, a turn at a time, using the views of the game (web, land, graphs, story)
- "Go on from here": plays on in a sandbox. It writes nothing: no save, achievement, tech tree step or stream
- A button that copies the link, next to the one that copies the log

**Start with** `lib/debugLog.ts` (`shortCodeIn`, `shortLogOf`), and `watching` in `components/game/Game.tsx`, which already plays a game back. The [simulation guide](simulation.md#reading-a-debug-log) explains the code, and [replay versions](implementation.md#long-games-and-replay-versions) why old rules must still work.

**Watch out**
- A code says which place and mode it is for. A campaign game has goals of its own (`campaignBoard`)
- France may be turned off. Say which pack is needed rather than failing
- A code that no longer replays gets a plain message, not an empty screen
- `Game.tsx` saves what is learned as it renders. The sandbox must not reach that

**Done when**
- Opening a code shows the turn, score and number of species that its log states. Test this with a long, a wild and a daily game
- After playing on in the sandbox, `localStorage` is unchanged. Test it in the browser
- It works at 360 px wide

## 2. Scheduled simulation runs

**Goal.** Notice when a change makes the game much easier, harder or slower, without slowing down pull requests. This is roadmap P9.

**Build**
- A workflow that runs `npm run audit:simulation` weekly and by hand, never on a pull request
- A small summary kept in the repository: means for each place, mode and level, with the `LONG_RULES` number and the commit
- A comparison with the last summary, written to the job's summary page. It lists what moved by more than an agreed share, and does not fail the run

**Start with** `app/sim/audit/` and the [audit](simulation-audit.md). `check-data.yml` is an example of a scheduled workflow.

**Watch out**
- The deals depend on the species data, so a new species moves the numbers too. Say in the summary what changed: rules, data or neither
- Two rows can differ by chance with 6 seeds. Find out how much they vary between sets of seeds before choosing the share
- The workflow should not push to `main`. Keep the summary as an artifact, or open a pull request with it

**Done when** two runs of the same commit report no change, and a run with a changed number in `game.ts` reports what moved.

## 3. UK research

**Goal.** Know which British place could be a game that asks for something new. This is roadmap P7. Research only, no species and no pack.

**Build** `docs/knowledge/uk.md`, and one line for it in the [knowledge README](knowledge/README.md). For each of the [candidates](roadmap.md#uk-map-candidates):
- what the player would do there that no place asks for today
- two or more sources with their grade, and how far each was read, as the knowledge README explains
- what sources disagree on, and what was not found
- about ten species that would carry the game, with links between them where a source says so

End with a ranking of the places and the reason for it.

**Watch out**
- Quote only what is on the page that is linked. If only a summary was seen, say so
- An organisation's page about its own project is grade C, however good it sounds

**Done when** a reader can choose one place from it, and every claim has its link.

## 4. Sources for the Basque Country

**Goal.** Every place on the page "In real life" says something true. The Basque Country is the only one without.

**Build**
- `real` for "Basque Country" in `pack-tools/packs/1-france.json`, in English and French, like its neighbors: one or two facts, and links to the pages that say so
- A better source for the marshes of the Adour than Wikipedia, such as the nature reserve of the Marais d'Orx

**Start with** [places-france.md](places-france.md) and [knowledge/france.md](knowledge/france.md).

**Done when** `npm run check` passes, and each fact can be found on a page it links to.

## 5. World overview and resets

**Goal.** See all regions together, and start one of them over without losing the others. It is described in the [roadmap](roadmap.md#next), with its acceptance check.

**Needs** the Play menu to be merged, as it gives this page its place (`/play/world`) and moves the map.

**Until then** nothing here should be started, except this: the button "Start the map over" clears every region, and does not say so. Making that plain is a change of two sentences in `StartOver` in `MapPage.tsx`, and is welcome at any time.

**Watch out**
- A Long game will be a [single patch](game-modes.md), so restarting a region clears only its Let them come games. Until step 3 of that plan is built, an old Long game may still help a neighbor
- What is opened and learned is saved for all regions together (`WORLD_KEY` in `gameStorage.ts`). It needs to be told apart by region, without losing what players have
- "2 of 5 places started" should come from the packs, so that a new region needs no code

**Done when** the acceptance check in the roadmap passes as a browser test.
