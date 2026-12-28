# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open**, or the one you were asked for
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 1 | [World overview and resets](#1-world-overview-and-resets) | Build | Medium | Done [#145](https://github.com/adrien59cadri/living-patch/pull/145) |
| 2 | [Fixed games to compare with](#2-fixed-games-to-compare-with) | Repo | Medium | Done [#150](https://github.com/adrien59cadri/living-patch/pull/150) |
| 3 | [Mussel river research](#3-mussel-river-research) | Research | Medium | Done [#148](https://github.com/adrien59cadri/living-patch/pull/148) |
| 4 | [Playable replays](#4-playable-replays) | Build | Medium | Open |
| 5 | [Evidence for what animals do](#5-evidence-for-what-animals-do) | Research | Small | Open |
| 6 | [Habitat in the Life List](#6-habitat-in-the-life-list) | Fix | Small | Open |
| 7 | [From a species to the game](#7-from-a-species-to-the-game) | Build | Small | Open |
| 8 | [Faster unit tests](#8-faster-unit-tests) | Repo | Medium | Done [#147](https://github.com/adrien59cadri/living-patch/pull/147) |
| 9 | [Scheduled simulation runs](#9-scheduled-simulation-runs) | Repo | Medium | Open, better after 2 |
| 10 | [New York Harbor species](#10-new-york-harbor-species) | Research | Medium | Open |
| 11 | [Sources for the Basque Country](#11-sources-for-the-basque-country) | Research | Small | Open |
| 12 | [UK research](#12-uk-research) | Research | Small | Open |
| 13 | [A salmon river in the Northwest](#13-a-salmon-river-in-the-northwest) | Research | Medium | Open |
| 14 | [A place without deer](#14-a-place-without-deer) | Build | Large | Open after 2 |

**Why this order.** It follows the [plan of who does what](roadmap.md#next). 1 to 5 each make room for something that comes after, and 8 saves time on every pull request that follows. Take the others as they suit.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| Difficulty that no longer changes the deal | `game.ts`, `level.ts`, `decks.ts` | Next. Finished before task 14 begins |
| Places that open as you go (step 4) | `MapPage.tsx`, `patches.ts` | After task 1 |

Except for task 14, a task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead.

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

## 2. Fixed games to compare with

**Goal.** Know at once when a change to the rules alters a game that it should not. The [plan for places without deer](roadmap.md#generalize-ecological-mechanisms) rebuilds how the herd works, and must leave every game of today as it is.

**Build**
- a file of short codes: a daily, a long and a Let them come game in each place of Pennsylvania and France, at each level at least once, and some with older `rules`
- a test that plays each code and compares it turn by turn: cards dealt, moves allowed, herd, numbers of each species, losses with their reason, goals and score. Keep the file small, for example with one short checksum a turn
- a message that names the first game, turn and value that differ
- a command that writes the file again, for changes made on purpose

**Start with** `shortCodeIn` in `lib/debugLog.ts`, the bots in `app/sim/audit/`, and the [simulation audit skill](../.claude/skills/simulation-audit/SKILL.md).

**Watch out**
- A new species changes deals too. Say in the message when the data changed, so that nobody looks for a mistake in the rules
- Unit tests are slow already. Aim for less than 10 seconds
- Don't change `game.ts`

**Done when** a changed number in `game.ts`, tried and taken back, fails the test and names the turn.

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

## 4. Playable replays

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

## 5. Evidence for what animals do

**Goal.** The game gives some species a behavior with a flag: `hunts_fawns`, `eats_seedlings`, `builds_dams`, `outbreaks`. Know which of these are supported by a source, before more are added. This is the reading for step 3 of [P4.1](roadmap.md#generalize-ecological-mechanisms). Research only.

**Build** a table in `docs/knowledge/behaviors.md`, and one line for it in the [knowledge README](knowledge/README.md). For each species with a flag:
- what it does, to which prey or plant, at which stage of life, and where that was seen, with source and grade
- whether it only happens or also changes numbers. That a coyote takes fawns does not say that there are fewer deer
- keep, narrow or drop the flag

**Start with** `npm run species:inspect` and `pack-tools/taxa.json`, and the [species research skill](../.claude/skills/species-research/SKILL.md).

**Done when** every flag has a verdict and a source, or says that none was found.

## 6. Habitat in the Life List

**Goal.** The badge "Wide-ranging" needs sightings in two habitats, but the form never asks for one. So nobody can earn it with new sightings.

**Build** a field for the habitat, which may be left empty, in `SightingModal.tsx`. Use the habitats of `pack-tools/lib/vocabulary.ts`, first those that the species lives in.

**Start with** `habitatType` in `lib/lifeListUtils.ts`, and [the Life List](life-list.md).

**Done when** old sightings without a habitat still open, edit and export, and two habitats earn the badge. Test it in the browser, at 360 px too.

## 7. From a species to the game

**Goal.** Someone who reads about an animal can go and play with it. Today the two halves of the app hardly meet.

**Build** a short "In the game" part on the page of a species: the places whose deck has it, each a link to its map (`playPaths.ts`), and what it needs there in one line.

**Watch out**
- Being in a deck does not mean it is in the game under way. Say "can appear at", not "is at"
- `RealLinks.tsx` on the same page already lists real places. Show the two together, without naming a place twice
- Species in no deck show nothing

**Done when** a browser test goes from a species to a map, and a page of a species in no deck is unchanged.

## 8. Faster unit tests

**Goal.** Shorter waits on each pull request. The job with lint, type-check, unit tests and build takes longer than the browser tests, and nearly all of that is the unit tests.

**Measured in CI on pull request #144**

| Job | Time | Longest step |
|---|---|---|
| Lint, type-check, test and build | 207 s | Unit tests 151 s. Lint 12, build 10, type-check 9 |
| Browser tests | 147 s | The tests 95 s |
| Pack data and tools | 19 s | |

The slowest files, which play many games: `casualDaily` 48 s, `nativesOnly` 31 s, `campaign` 22 s, `gameVariety` 17 s, `game` 17 s, `hedges` 11 s, `decks` 11 s, `backyardWood` 10 s, `borer` 9 s. Files run side by side, so these add up to more than the step.

**Try in this order, and measure each in CI**
1. Give tests that need no page the `node` environment. All of them load `jsdom` now (`vitest.config.ts`)
2. Profile `casualDaily` and `nativesOnly`. If the time goes into dealing or `buildIndexes`, make that faster or share it within a file. A faster deal helps players too, but every deal must stay the same
3. Split the unit tests over two or three jobs (`vitest --shard`), and give lint, type-check and build a job of their own. Installing takes about 25 s in each job, so more jobs help less and less

**Watch out**: the same tests must run, with the same number of games. No test is skipped, shortened or run less often. `deploy.yml` and the rules of the `main` branch may depend on the names of jobs.

**Done when** the number of tests is the same before and after, and the longest job takes less than 2.5 minutes in two runs in a row. The pull request lists the times before and after.

## 9. Scheduled simulation runs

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

## 10. New York Harbor species

**Goal.** Close the gaps that keep the [oyster reef](knowledge/new-york-harbor.md) from being a game. Research only.

**Build**, in that note:
- dated species lists for Head of Bay and Soundview Park, with their sources
- what an oyster eats and how the game could show it, as the pack has no food for it: algae in the water, as one group or several
- what lives on a reef that would leave without it, with a source for each link
- what the tables of the [2025 monitoring report](https://www.billionoysterproject.org/media/reports/nyc-oyster-monitoring-report-2025) say on survival and new young at the two sites

**Watch out**: young that settled, oysters that were planted and oysters alive are three numbers. The project's own pages give different totals for one site.

**Done when** the note says which species and links a first deck needs, and which of them have no source.

## 11. Sources for the Basque Country

**Goal.** Every place on the page "In real life" says something true. The Basque Country is the only one without.

**Build**
- `real` for "Basque Country" in `pack-tools/packs/1-france.json`, in English and French, like its neighbors: one or two facts, and links to the pages that say so
- A better source for the marshes of the Adour than Wikipedia, such as the nature reserve of the Marais d'Orx

**Start with** [places-france.md](places-france.md) and [knowledge/france.md](knowledge/france.md).

**Done when** `npm run check` passes, and each fact can be found on a page it links to.

## 12. UK research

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

## 13. A salmon river in the Northwest

**Goal.** Know whether a river from the sea to the headwaters can be a map of its own, with places that open as barriers go. The idea and first sources are in the [roadmap](roadmap.md#more-regions). Research only.

**Build** `docs/knowledge/salmon-river.md`:
- one river to choose, the Klamath or the Elwha, and why. What came back, how fast, and what did not
- four to six places along it, each with a different thing to do. A place that would play like the Pennypack is not one
- what salmon carry upstream, and who lives on it, with a source for each link
- whether the kelp and sea otter end belongs to the same river, or is a separate story

**Watch out**: name the tribes who led the work, with their own pages as sources. Numbers of fish are estimates, so give the method and year.

**Done when** a reader can say yes or no to the map, and sees how many new species it needs.

## 14. A place without deer

**Goal.** A place such as an oyster reef can be played without a herd. This is [P4.1](roadmap.md#generalize-ecological-mechanisms), steps 1 and 2. Read it first, as it lists the checks too.

**Begin after** task 2, whose fixed games show whether anything changed, and after the change to difficulty.

**Build, as two pull requests**
1. `grazer` may be left out of a deck. Then there are no births, damage, warnings, actions, difficulty or chapter goals about a herd, also not in the quiet turns of chapter 4
2. What the herd does (growth, room, arrivals, browsing) becomes settings of a place, with today's numbers as defaults

**Files**: `game.ts`, `chapters.ts`, `level.ts`, `Land.tsx`, `actions.ts`, `pack-tools/lib/schema.ts`.

**Watch out**: no game of today may change, so this needs no new `LONG_RULES`. Compare `SAMPLES=1 npm run --silent audit:simulation` before and after: it must be the same to the byte. No new balance and no new place here. What takes the place of deer in a chapter is a decision about the game: list the options in the pull request.

**Done when** the fixed games are unchanged, a test deck without a grazer plays all four chapters without a word about deer, and one with deer plays as before.
