# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open**, or the one you were asked for
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request
4. Bring in `main` when it moved, and fix your own conflicts and red checks. Say in the pull request what you checked and what is left to decide. Then take the next task without waiting for the review

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 23 | [Weather and dams, a trial](#23-weather-and-dams-a-trial) | Build | Large | Done [#175](https://github.com/adrien59cadri/living-patch/pull/175) |
| 19 | [Tidy the documents](#19-tidy-the-documents) | Repo | Medium | Open |
| 20 | [Take the herd out of game.ts](#20-take-the-herd-out-of-gamets) | Repo | Medium | Done [#170](https://github.com/adrien59cadri/living-patch/pull/170) |
| 21 | [Sand and floods on the Loire](#21-sand-and-floods-on-the-loire) | Research | Medium | Open |
| 22 | [How water moves](#22-how-water-moves) | Research and design | Medium | Done [#168](https://github.com/adrien59cadri/living-patch/pull/168) |
| 18 | [Oyster trial](#18-oyster-trial) | Build | Medium | Done [#160](https://github.com/adrien59cadri/living-patch/pull/160) |
| 4 | [Playable replays](#4-playable-replays) | Build | Medium | Done [#154](https://github.com/adrien59cadri/living-patch/pull/154) |
| 5 | [Evidence for what animals do](#5-evidence-for-what-animals-do) | Research | Small | Done [#162](https://github.com/adrien59cadri/living-patch/pull/162) |
| 6 | [Habitat in the Life List](#6-habitat-in-the-life-list) | Fix | Small | Done [#166](https://github.com/adrien59cadri/living-patch/pull/166) |
| 7 | [From a species to the game](#7-from-a-species-to-the-game) | Build | Small | Done [#165](https://github.com/adrien59cadri/living-patch/pull/165) |
| 9 | [Scheduled simulation runs](#9-scheduled-simulation-runs) | Repo | Medium | Done [#161](https://github.com/adrien59cadri/living-patch/pull/161) |
| 10 | [New York Harbor species](#10-new-york-harbor-species) | Research | Medium | Done [#152](https://github.com/adrien59cadri/living-patch/pull/152) |
| 11 | [Sources for the Basque Country](#11-sources-for-the-basque-country) | Research | Small | Open |
| 12 | [UK research](#12-uk-research) | Research | Small | Open |
| 13 | [A salmon river in the Northwest](#13-a-salmon-river-in-the-northwest) | Research | Medium | Done [#163](https://github.com/adrien59cadri/living-patch/pull/163) |
| 14 | [A place without deer](#14-a-place-without-deer) | Build | Large | Done [#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153) |
| 15 | [Mussels and their fish in the catalog](#15-mussels-and-their-fish-in-the-catalog) | Data | Small | Done [#157](https://github.com/adrien59cadri/living-patch/pull/157) |
| 16 | [Keeping cats indoors](#16-keeping-cats-indoors) | Research | Small | Done [#173](https://github.com/adrien59cadri/living-patch/pull/173) |
| 17 | [Links between documents](#17-links-between-documents) | Repo | Small | Done [#155](https://github.com/adrien59cadri/living-patch/pull/155) |

**Order: 20, 23, 21, 16, 11, 12.** 22 comes early because the player asked for it. 5 and 21 are what the next place is chosen from.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a new place would be chosen, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)). Numbers are not used again.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| What follows the oyster trial | A design in `docs/`, no code | After task 18 |

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Tasks 20 and 23 may change `game.ts`**, within what they say.

**Decided**
- **Task 20** goes ahead in `game.ts`: move the herd out, keep every export and the order of a turn, change no rule
- **Water** ([plan](water-plan.md)): prototype C, as a trial. The overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet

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

**Check with** the [fixed games](simulation.md#fixed-games), after each step. They must pass without `npm run audit:refresh`.

**Build, as two pull requests**
1. `grazer` may be left out of a deck. Then there are no births, damage, warnings, actions, difficulty or chapter goals about a herd, also not in the quiet turns of chapter 4
2. What the herd does (growth, room, arrivals, browsing) becomes settings of a place, with today's numbers as defaults

**Files**: `game.ts`, `chapters.ts`, `level.ts`, `Land.tsx`, `actions.ts`, `pack-tools/lib/schema.ts`.

**Watch out**: no game of today may change, so this needs no new `LONG_RULES`. Compare `SAMPLES=1 npm run --silent audit:simulation` before and after: it must be the same to the byte. No new balance and no new place here. What takes the place of deer in a chapter is a decision about the game: list the options in the pull request.

**Done when** the fixed games are unchanged, a test deck without a grazer plays all four chapters without a word about deer, and one with deer plays as before.

## 15. Mussels and their fish in the catalog

**Goal.** Someone can read that a mussel needs a fish to raise its young. The [mussel river research](knowledge/mussel-river.md) found the sources, and suggests this as a first trial.

**Build** entries for eastern elliptio, yellow lampmussel, white perch and yellow perch, and the link from the American eel, which is there already. Follow the [data rules](../pack-tools/.instructions.md) and the [species research skill](../.claude/skills/species-research/SKILL.md).

**Watch out**
- Put none of them in a deck. That changes the cards dealt, and is a decision about the game
- The eel helps young mussels to grow up. It is not food, and grown mussels live without it. If no kind of link says that, propose one in the pull request
- Leave out the alewife floater: the research could not confirm its fish

**Done when** `npm run check` and `npm run check:online -- quotes --changed main` pass, the page of the elliptio names the eel and why, and the simulation audit is the same before and after.

## 16. Keeping cats indoors

**Goal.** Know what a neighborhood can do about cats, before it becomes an action in the game. The idea and its tone are in the [roadmap](roadmap.md#cats-and-community-action). Research only.

**Build** `docs/knowledge/cats.md`, and one line for it in the [knowledge README](knowledge/README.md):
- what cats in gardens catch in the eastern United States, by group, with how it was counted
- what was tried (cats kept in, collars, enclosures, talks with neighbors) and by how much the catch or the birds changed
- where sources disagree. Fewer animals caught is not yet more birds
- which species of our decks are hit, using only links with a source

**Watch out**: no harm to a cat is ever an answer here. Leave out what a source only claims about itself.

**Done when** a reader can say what one action would be, what it costs people, and what may be promised for it.

## 17. Links between documents

**Goal.** A moved heading or renamed file is noticed at once. Pages get tidied often, and nothing checks what points to them.

**Build** a script that reads every Markdown file and reports links to a file or heading that is not there. Run it from `npm run check`. Web links are out of scope.

**Watch out**
- Make headings into anchors as GitHub does, also with accents, dots and two headings of the same name
- Leave `docs/archive/` out, or only warn about it
- No new package if a few lines do it

**Done when** it passes on `main`, takes less than 2 seconds, and a test shows that it finds a missing file and a missing heading.

## 18. Oyster trial

**Goal.** [Two reefs, one boat](oyster-trial.md) can be played, as a switch under trials in Settings, off by default. Read the design first: it has the rules and their numbers.

**Build**
- The rules in one file of their own, `app/src/lib/reef.ts`: a deal from a seed, a move, a year. No screen code in it
- A test that plays the six ways of the table, a few hundred games each. Looking first must win at least 25 points more often than the best way that doesn't look
- A page at `/play/reef`, linked from the play menu while the switch is on. Two reefs side by side at 360 px, and the end with what was hidden
- A link to the real reefs, and one line that says the reefs and numbers are invented

**Watch out**
- Leave `game.ts`, saves, `LONG_RULES`, packs and the map alone. This game keeps nothing but the switch
- Color is never the only sign of where an oyster came from
- Never call a reef restored, and give no reef the name of a real place
- If a rule has to change to make it fun, change it, run the test and say so in the pull request

**Done when** a new player can finish it in about 3 minutes without the How to play page, and the test guards the table.

## 19. Tidy the documents

**Goal.** A reader finds the next task, the rules of today and old decisions without comparing lists.

**Build**
- Move to `docs/archive/`: `game-plan.md`, `interventions.md`, `plan-organism-type-preferences.md` and `keystone-plants-ecoregion5.md`. First list in the pull request what in each is not built and not in the roadmap, one line for each idea, and add those that are still worth it to the roadmap
- Keep: `seasons-plan.md` and `land-plan.md` (on hold, but still the plan), `late-game.md`, `research-notes.md`, `plan-fungi-support.md`
- Move the text of finished tasks out of this page. The line under "Done" with its pull request is enough
- Let `check:docs` also fail on a task number used twice, and on a row of this table without its section

**Watch out**: no rule or number changes. When two pages disagree, look in the code which one is right.

**Done when** `npm run check` passes and no page outside the archive describes something built as a plan.

## 20. Take the herd out of game.ts

**Goal.** `game.ts` has more than 2,500 lines, and every rule change touches it. Move one part out and see if that helps.

**Build** `app/src/lib/herd.ts` with growth, room, returns, appetite and what gets eaten. `game.ts` keeps the order of a turn and goes on exporting the same names, so that nothing else changes.

**Watch out**
- One part only. No renaming, no tidying on the way, no new `LONG_RULES`
- No circle of imports between the two files
- Do not refresh the fixed games

**Done when** the [fixed games](simulation.md#fixed-games) pass as they are, `SAMPLES=1 npm run --silent audit:simulation` is the same to the byte, and the pull request says how long the audit took before and after, and which part it would move next, or why none.

## 21. Sand and floods on the Loire

**Goal.** The Loire and Cher is the likely next place. Its [species and links](places-france.md) are there. What is missing is the river itself: floods clean the sand, terns nest on it, willows close it. Research only.

**Build**, as a section in `docs/knowledge/france.md`, for the middle Loire and the lower Cher:
- how a flood or low water changes a sandbank, how long one stays open, and what clearing it by hand does instead
- when little tern, common tern and little ringed plover nest, what loses them their nests (floods, people, predators), with counts over the years
- what people did there: clearing, fencing off nests, giving the river room, and one case that did not work
- the first two missing species of the list, water primrose and Asian clam: where they are, and what they do there
- a table of what is measured, what is only said, and what a game would have to invent

**Watch out**: much of what we have is about the Allier, upstream. Name the river for each number. French sources count as much as English ones.

**Done when** a reader can say what the player decides each spring, and which source stands behind it.

## 22. How water moves

**Goal.** At the Beaver pond, "Raise the water" lifts the water a step at once, and nobody sees why. The player asked for three things: weather brings and takes the water, actions shape the land, and the screen shows what the water is doing. Research and a design, no change to the game.

**Start from this idea, and say where it is wrong**
- **Weather**: rain raises the water a step and a dry spell lowers it, with a warning some turns ahead
- **The dam** sets how high the water can stay. Without a sound one, rain runs off
- **The player** mends the dam, builds it higher, or opens a notch in it. **Beavers** mend and build by themselves, as now

**Build** `docs/water-plan.md` with:
- how it works today, from `water.ts`, `game.ts` (`setWater`, the dry year, the dam break) and `Land.tsx`: each thing that moves the water, and what the player sees of it
- what sources say about dams people build for beavers, how they are kept up, how water is let out of a pond without breaking the dam, and how rain, drought and leaks change the level
- two or three sets of rules, from the smallest change to the fullest, one of them being the idea above
- a picture of the water for a phone 360 px wide, as a sketch for each state: the level now and how high the dam can hold it, rain or dry weather now and next, a leak and how bad it is, and which way the water is going. Say it in words too, not only by color or movement
- **stored water for dry years**, an idea from the player: on some patches, the player can build an extra pond ahead of time that feeds the ground in a dry spell. Say which patches suit it and why, how much it holds, how it refills, and what it does beside today's "Dig a pond", the dams and the hedges, which already soften some droughts. Look for a natural way first (beaver ponds, vernal pools, wet ground that holds rain) and a built one second. The [seasons plan](seasons-plan.md) had a first version
- which other places could use it: the creek's own dam, Tinicum's marsh, and floods on the Loire (task 21)

**Test** each set of rules with a throwaway model, or on a copy of the rules that is not merged. Report how many turns the player waits for water, how often the pond is lost with and without beavers, and whether planning ahead beats acting late. Compare a dry year with and without stored water, and make sure that building it is not always the right choice.

**Watch out**
- Seasons are [on hold](seasons-plan.md). Wet and dry spells only
- Any of this needs a new `LONG_RULES` number, and saved games keep their rules. Say what happens to daily patches
- Waiting for rain must leave something to do

**Done when** the page recommends one set of rules, shows the picture for it, and lists what is left for the player to decide.

## 23. Weather and dams, a trial

**Goal.** The player asked why "Raise the water" lifts it at once. In this trial, weather moves the water, and the player and the beavers work on the dam. It answers one question: is getting ready for rain and dry spells fun, or is it waiting?

**Build** prototype C of the [water plan](water-plan.md)
- A switch in Settings under Game (beta). With it on, a **new** Long game or Let them come at the Beaver pond uses the new rules. The game remembers which rules it began with, like the [slower pace](slower-pace.md)
- **Weather**: wet, steady and dry turns, drawn from the game's own seed in a stream of their own, so that no other deal moves. It takes the place of the dry year and the dam break there
- **Actions**: "Mend the dam", "Build the dam higher", and an outlet that sets a lower level and can be closed again. "Raise the water" and "Let some water out" go away in the trial
- **The picture**, in the water tile: the level, how high the dam can hold it, a leak, the weather now and in the next two turns, and where the water goes at the end of this turn. In words too
- Codes, replay, undo, the log and the forecast all know the weather
- One line in How to play, and a section in the game design

**Watch out**
- With the switch off, or in a game already begun, nothing changes: the [fixed games](simulation.md#fixed-games) pass without a refresh. Daily patches stay as they are
- Every turn without rain needs something worth doing. Report what a player who plays with care can do on each of them
- Beavers must stay worth having: they mend and build, but never above the level the player set
- Numbers in the plan are invented. Run the audit with real food webs before choosing them, and give effort a price that lets the player do other things too
- If it takes more than one pull request, begin with the rules and their tests, then the picture

**Done when** a browser test at 360 px starts a trial game, mends the dam before a dry spell and keeps the pond, and the pull request compares losses, turns with nothing to do, and effort spent with today's rules.
