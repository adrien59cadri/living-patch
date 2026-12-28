# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`, and take the first task that is **Open**, or the one you were asked for
2. Make a branch, set the status here to **Taken** with the branch name, and open a draft pull request early, so that nobody does it twice
3. One task per pull request. Set the status to **Done** with its number in the same pull request
4. Bring in `main` when it moved, and fix your own conflicts and red checks. Say in the pull request what you checked and what is left to decide. Then take the next task without waiting for the review

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 20 | [Take the herd out of game.ts](#20-take-the-herd-out-of-gamets) | Repo | Medium | Open, after 9 |
| 21 | [Sand and floods on the Loire](#21-sand-and-floods-on-the-loire) | Research | Medium | Open |
| 22 | [How water moves](#22-how-water-moves) | Research and design | Medium | Open |
| 6 | [Habitat in the Life List](#6-habitat-in-the-life-list) | Fix | Small | Open |
| 7 | [From a species to the game](#7-from-a-species-to-the-game) | Build | Small | Open |
| 11 | [Sources for the Basque Country](#11-sources-for-the-basque-country) | Research | Small | Open |
| 12 | [UK research](#12-uk-research) | Research | Small | Open |
| 13 | [A salmon river in the Northwest](#13-a-salmon-river-in-the-northwest) | Research | Medium | Open |
| 16 | [Keeping cats indoors](#16-keeping-cats-indoors) | Research | Small | Open |

**Order** 13, 7, 6, 22, 20, 21, 16, 11, 12. Check draft pull requests for existing claims.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a new place would be chosen, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)). Numbers are not used again.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| What follows the oyster trial | A design in `docs/`, no code | After task 18 |

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead.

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
- which other places could use it: the creek's own dam, Tinicum's marsh, and floods on the Loire (task 21)

**Test** each set of rules with a throwaway model, or on a copy of the rules that is not merged. Report how many turns the player waits for water, how often the pond is lost with and without beavers, and whether planning ahead beats acting late.

**Watch out**
- Seasons are [on hold](seasons-plan.md). Wet and dry spells only
- Any of this needs a new `LONG_RULES` number, and saved games keep their rules. Say what happens to daily patches
- Waiting for rain must leave something to do

**Done when** the page recommends one set of rules, shows the picture for it, and lists what is left for the player to decide.
