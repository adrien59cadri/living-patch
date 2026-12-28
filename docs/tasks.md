# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 24 | [Find the trials](#24-find-the-trials) | Fix | Small | Open |
| 25 | [Copy the world map](#25-copy-the-world-map) | Build | Medium | Open |
| 26 | [The valley without us, a trial](#26-the-valley-without-us-a-trial) | Build | Large | Open |
| 27 | [Weather and dams, easier to read](#27-weather-and-dams-easier-to-read) | Build | Small | Open |

**Order** 24, 25, 27, 26.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a new place would be chosen, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)). Numbers are not used again.

**Being worked on elsewhere, so leave these files alone where you can**

| Work, in this order | Files | State |
|---|---|---|
| What follows the oyster trial | A design in `docs/`, no code | After task 18 |

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead. **Task 26 may change `game.ts`**, within what it says.

**Decided**
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **The next place** is not chosen. The Loire leads, and nothing is built for it before the player has tried the trials

## 24. Find the trials

**Goal.** The player looked for the oyster game on the map. There "Oyster reef" says "Future idea" and leads nowhere, while the trial hides behind a switch in Settings and a row at the bottom of the play menu.

**Build**
- On the map, the panel of "Oyster reef" says that a small trial can be played, and one tap turns it on and opens it. The place itself stays a future idea
- The page of a trial that is off has a button "Turn it on and play", instead of only a link to Settings
- "Try new features" on the play menu lists each trial with a way in: the reefs, weather and dams, the campaign, the slower pace

**Done when** a browser test at 360 px goes from the map of Pennsylvania to the first year of the reefs without opening Settings, and no other place or saved game changes.

## 25. Copy the world map

**Goal.** A player can copy one game as a code, but not the state of the map. So nobody can look into a problem that spans patches, or move a map to another device.

**Build**
- "Copy map" on a map: a few lines to read (each place with its turn, species and chapter, what is open, streams, ladders, corridors, what was learned, the difficulty), then one compact code that holds the rest
- The code holds each "Let them come" game on that map as the short codes do, with its rules and help, and what `gameStorage.ts` keeps for the map: `opened`, `ladders`, `corridors`, `learned`, `played`, `open` and `level`, for that region only
- "Load a map", where a copied map can be pasted. It shows what it would replace and asks first. The old map can be brought back until the page is left
- A code that does not fit is refused whole, and nothing is written

**Watch out**
- No sightings, settings or names of the player in it. Say so next to the button
- Single patches, records and the campaign are left alone
- A pack that is off, unknown places, older versions and very long codes each need an answer in words

**Done when** a browser test plays on two patches, copies the map, restarts the world, loads the code and finds both patches, the streams and the tree as before.

## 26. The valley without us, a trial

**Goal.** A grown patch has nothing left to do. In a real game of the player (`beaver_pond`, Let them come, 65 turns), no species was lost for good. After turn 36 the only work that was needed was pulling one weed about every six turns. Each weed went in one move, always replaced by native plants, and 86 effort was left at the end. The nursery planted the same species 19 times in a row.

The player's idea: the highest goal is a patch that stands **without volunteers**, and weeds are what makes that hard. This is also the "Wild" path of the [great works](late-game.md), tried in one place.

**Build**, behind a switch in Settings, for new "Let them come" games at the Beaver pond
- After chapter 4, one lasting choice: "Step back". It is paid over at least 6 turns, and one group of volunteers leaves at a time
- From then on weeds come more often, and nobody pulls them for free. What holds them back is the land: ground that is covered, many kinds of plants, and beavers that keep the water. Say on the screen how well the land holds them, and why
- It is reached after 10 turns in a row with no volunteers, no weeding and no species lost. It can stall and start again. It gives one achievement, and nothing else yet

**Before building**, find sources in `docs/knowledge/` or outside it on two questions: do dense and varied plantings keep weeds out, and can a small wild patch do without care? If the honest answer is "less care, not none", make the goal one small group of volunteers, and say why in the game.

**Watch out**
- Off, or in a game already begun, nothing changes: the fixed games pass without a refresh. It remembers its rules in the seed, like the weather trial
- It must not be reached by only ending turns. Compare playing with care, playing for points and only ending turns, over 12 seeds each
- Let the nursery choose among the plants that need it most, so that it is not the same one each turn, in this trial only

**Done when** the pull request shows how often each way of playing gets there, how many turns after chapter 4 held a real choice, and what the sources said.

## 27. Weather and dams, easier to read

**Goal.** The [trial](water-plan.md) works, but the player asked to **see** the water, the rain and the leak. At 360 px they are a few lines of dense text and three small bars with signs that nobody explains.

**Build**, in the trial only
- A wide picture in place of the narrow tile: the water, the dam with its height, a leak where water runs out, and the weather now and in the next two turns, each with an icon and a word
- One sentence on what happens at the end of this turn and why, such as "It rains, but the dam leaks: the water falls to a marsh"
- What each job would change, shown before it is paid for
- Movement only as an extra, and none when the device asks for less of it

**Watch out**: no rule and no number changes. Everything in the picture is also said in words.

**Done when** screenshots at 360 px of a full pond, a leak, a dry spell and an open outlet are in the pull request, and someone who has not read the rules can tell from each what comes next.
