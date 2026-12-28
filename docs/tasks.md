# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open**, or the one you were asked for
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request
4. Bring in `main` when it moved, and fix your own conflicts and red checks. Say in the pull request what you checked and what is left to decide. Then take the next task without waiting for the review

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 23 | [Weather and dams, a trial](#23-weather-and-dams-a-trial) | Build | Large | Open |
| 20 | [Take the herd out of game.ts](#20-take-the-herd-out-of-gamets) | Repo | Medium | Open |
| 21 | [Sand and floods on the Loire](#21-sand-and-floods-on-the-loire) | Research | Medium | Open |
| 11 | [Sources for the Basque Country](#11-sources-for-the-basque-country) | Research | Small | Open |
| 12 | [UK research](#12-uk-research) | Research | Small | Open |
| 16 | [Keeping cats indoors](#16-keeping-cats-indoors) | Research | Small | Open |

**Order** 20, 23, 21, 16, 11, 12. Check draft pull requests for existing claims.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a new place would be chosen, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)). Numbers are not used again.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| What follows the oyster trial | A design in `docs/`, no code | After task 18 |

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Tasks 20 and 23 may change `game.ts`**, within what they say.

**Decided**
- **Task 20** goes ahead in `game.ts`: move the herd out, keep every export and the order of a turn, change no rule
- **Water** ([plan](water-plan.md)): prototype C, as a trial. The overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet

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

## 16. Keeping cats indoors

**Goal.** Know what a neighborhood can do about cats, before it becomes an action in the game. The idea and its tone are in the [roadmap](roadmap.md#cats-and-community-action). Research only.

**Build** `docs/knowledge/cats.md`, and one line for it in the [knowledge README](knowledge/README.md):
- what cats in gardens catch in the eastern United States, by group, with how it was counted
- what was tried (cats kept in, collars, enclosures, talks with neighbors) and by how much the catch or the birds changed
- where sources disagree. Fewer animals caught is not yet more birds
- which species of our decks are hit, using only links with a source

**Watch out**: no harm to a cat is ever an answer here. Leave out what a source only claims about itself.

**Done when** a reader can say what one action would be, what it costs people, and what may be promised for it.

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
