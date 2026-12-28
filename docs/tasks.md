# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open**, or the one you were asked for
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 1 | [World overview and resets](#1-world-overview-and-resets) | Build | Medium | Open, **do this first** |
| 2 | [Playable replays](#2-playable-replays) | Build | Medium | Open |
| 3 | [Mussel river research](#3-mussel-river-research) | Research | Medium | Open |
| 4 | [Habitat in the Life List](#4-habitat-in-the-life-list) | Fix | Small | Open |
| 5 | [From a species to the game](#5-from-a-species-to-the-game) | Build | Small | Open |
| 6 | [Faster unit tests](#6-faster-unit-tests) | Repo | Small | Open |
| 7 | [Scheduled simulation runs](#7-scheduled-simulation-runs) | Repo | Medium | Open |
| 8 | [New York Harbor species](#8-new-york-harbor-species) | Research | Medium | Open |
| 9 | [Sources for the Basque Country](#9-sources-for-the-basque-country) | Research | Small | Open |
| 10 | [UK research](#10-uk-research) | Research | Small | Open |
| 11 | [A salmon river in the Northwest](#11-a-salmon-river-in-the-northwest) | Research | Medium | Open |

**Why this order.** The first makes room for more than one map, and the world cannot open place by place before it. The second lets people show each other a game. The third decides the next place on the map. After those, take what suits.

**Being worked on elsewhere, so leave these files alone where you can**

| Work | Files | State |
|---|---|---|
| World in one mode ([game modes](game-modes.md), step 3) | `game.ts`, `decks.ts`, `patches.ts`, `PlayPage.tsx` | Next |
| Difficulty that no longer changes the deal | `level.ts`, `decks.ts` | After that |
| Places that open as you go (step 4) | `MapPage.tsx`, `patches.ts` | After task 1 |

A task that needs a change to `game.ts` or a new `LONG_RULES` number is not one for this list. Say so in the pull request instead.

## 1. World overview and resets

**Goal.** See all regions together, and start one of them over without losing the others. It is described in the [roadmap](roadmap.md#next), with its acceptance check.

**Build**
- A page at `/play/world` with one card for each region: places started, chapters done, rivers free, and what is still a future idea. A card opens `/play/world/:region`, which is the map of today
- "Restart this map" on a map, and "Restart the world" on the overview. Each names the places it clears and what stays
- The way back in a patch becomes *Play › World › Eastern Pennsylvania* (`Crumbs.tsx`, `playPaths.ts`)

**Watch out**
- A Long game will be a [single patch](game-modes.md), so restarting a region clears only its Let them come games. Until step 3 of that plan is built, an old Long game may still help a neighbor
- What is opened and learned is saved for all regions together (`WORLD_KEY` in `gameStorage.ts`). It needs to be told apart by region, without losing what players have
- "2 of 5 places started" should come from the packs, so that a new region needs no code

**Done when** the acceptance check in the roadmap passes as a browser test.

## 2. Playable replays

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

## 3. Mussel river research

**Goal.** Decide whether the lower Schuylkill can be the next place on the map of Pennsylvania. It is second in [places](places.md#worth-a-game-of-their-own), after Tinicum, which is built. Research only, no species and no pack.

The idea to test: mussels clear the water, clear water lets plants grow, plants shelter fish. Mussels need the right fish to carry their young, so fish come first.

**Build** `docs/knowledge/mussel-river.md`, and one line for it in the [knowledge README](knowledge/README.md):
- a source for each step of that chain, and what is only assumed. Does the water get clear enough for plants in a river, or only in a tank?
- the species recorded in the tidal Schuylkill or lower Delaware, with date and source, and which are missing from `taxa.json`. The eastern elliptio is one that is
- which fish carry the young of which mussel, each with its source
- what the player would choose between, what goes wrong, and how it differs from Tinicum next door

**Start with** the [species](../.claude/skills/species-research/SKILL.md) and [project](../.claude/skills/project-research/SKILL.md) research skills, and what [places](places.md#oysters-mussels-and-clams) already has.

**Done when** it ends with build, not yet, or no, with the reason and the list of species and links to add.

## 4. Habitat in the Life List

**Goal.** The badge "Wide-ranging" needs sightings in two habitats, but the form never asks for one. So nobody can earn it with new sightings.

**Build** a field for the habitat, which may be left empty, in `SightingModal.tsx`. Use the habitats of `pack-tools/lib/vocabulary.ts`, first those that the species lives in.

**Start with** `habitatType` in `lib/lifeListUtils.ts`, and [the Life List](life-list.md).

**Done when** old sightings without a habitat still open, edit and export, and two habitats earn the badge. Test it in the browser, at 360 px too.

## 5. From a species to the game

**Goal.** Someone who reads about an animal can go and play with it. Today the two halves of the app hardly meet.

**Build** a short "In the game" part on the page of a species: the places whose deck has it, each a link to its map (`playPaths.ts`), and what it needs there in one line.

**Watch out**
- Being in a deck does not mean it is in the game under way. Say "can appear at", not "is at"
- `RealLinks.tsx` on the same page already lists real places. Show the two together, without naming a place twice
- Species in no deck show nothing

**Done when** a browser test goes from a species to a map, and a page of a species in no deck is unchanged.

## 6. Faster unit tests

**Goal.** Shorter waits on each pull request. In December 2026 the unit tests took 3 of the 4 minutes of the longest job, and the browser tests 1.5.

**Build**
- a list of the slowest test files, measured in CI, in the pull request
- then the smallest change that helps: split the unit tests over two jobs, or share the deals that several files make again

**Watch out**: the same tests must run, with the same number of games. No test is skipped, shortened or run less often. `deploy.yml` may depend on the names of jobs.

**Done when** the number of tests is the same before and after, and the longest job takes less than 3 minutes in two runs in a row.

## 7. Scheduled simulation runs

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

## 8. New York Harbor species

**Goal.** Close the gaps that keep the [oyster reef](knowledge/new-york-harbor.md) from being a game. Research only.

**Build**, in that note:
- dated species lists for Head of Bay and Soundview Park, with their sources
- what an oyster eats and how the game could show it, as the pack has no food for it: algae in the water, as one group or several
- what lives on a reef that would leave without it, with a source for each link
- what the tables of the [2025 monitoring report](https://www.billionoysterproject.org/media/reports/nyc-oyster-monitoring-report-2025) say on survival and new young at the two sites

**Watch out**: young that settled, oysters that were planted and oysters alive are three numbers. The project's own pages give different totals for one site.

**Done when** the note says which species and links a first deck needs, and which of them have no source.

## 9. Sources for the Basque Country

**Goal.** Every place on the page "In real life" says something true. The Basque Country is the only one without.

**Build**
- `real` for "Basque Country" in `pack-tools/packs/1-france.json`, in English and French, like its neighbors: one or two facts, and links to the pages that say so
- A better source for the marshes of the Adour than Wikipedia, such as the nature reserve of the Marais d'Orx

**Start with** [places-france.md](places-france.md) and [knowledge/france.md](knowledge/france.md).

**Done when** `npm run check` passes, and each fact can be found on a page it links to.

## 10. UK research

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

## 11. A salmon river in the Northwest

**Goal.** Know whether a river from the sea to the headwaters can be a map of its own, with places that open as barriers go. The idea and first sources are in the [roadmap](roadmap.md#more-regions). Research only.

**Build** `docs/knowledge/salmon-river.md`:
- one river to choose, the Klamath or the Elwha, and why. What came back, how fast, and what did not
- four to six places along it, each with a different thing to do. A place that would play like the Pennypack is not one
- what salmon carry upstream, and who lives on it, with a source for each link
- whether the kelp and sea otter end belongs to the same river, or is a separate story

**Watch out**: name the tribes who led the work, with their own pages as sources. Numbers of fish are estimates, so give the method and year.

**Done when** a reader can say yes or no to the map, and sees how many new species it needs.
