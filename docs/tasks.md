# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 51 | [A drought that matters in the meadow](#51-a-drought-that-matters-in-the-meadow) | Design | Small | Started, [#218](https://github.com/adrien59cadri/living-patch/pull/218) |
| 52 | [One land that changes: field, meadow, thicket, wood](#52-one-land-that-changes) | Design | Medium | Started, [#219](https://github.com/adrien59cadri/living-patch/pull/219) |
| 48 | [One place, one starting point](#48-one-place-one-starting-point) | Design | Medium | After 52 |
| 58 | [Place sheets: Pennsylvania](#58-place-sheets-pennsylvania) | Research | Medium | Open |
| 53 | [Fish passages where they make sense](#53-fish-passages-where-they-make-sense) | Design, data | Medium | Open |
| 59 | [Place sheets: the French Atlantic](#59-place-sheets-the-french-atlantic) | Research | Large | Open |
| 60 | [Does the order matter? A trial of the map](#60-does-the-order-matter-a-trial-of-the-map) | Script | Medium | After 48 |
| 61 | [Tidy the documents](#61-tidy-the-documents) | Docs | Medium | After 52 |
| 45 | [Split game.ts](#45-split-gamets) | Repo | Large | Open |
| 62 | [Smaller screens](#62-smaller-screens) | Repo | Medium | After 45 |
| 63 | [Types of land in the data](#63-types-of-land-in-the-data) | Data | Medium | After 52 |
| 64 | [Place sheets: the coast](#64-place-sheets-the-coast) | Research | Medium | Open |
| 65 | [Place sheets: the Loire, the mountains and the north](#65-place-sheets-the-loire-the-mountains-and-the-north) | Research | Large | After 59 |
| 66 | [Place sheets: the salmon river and one UK map](#66-place-sheets-the-salmon-river-and-one-uk-map) | Research | Medium | After 64 |
| 69 | [See which species hold up the others](#69-see-which-species-hold-up-the-others) | Design, then game | Medium | Later |
| 70 | [Photo licenses and one shared way to ask](#70-photo-licenses-and-one-shared-way-to-ask) | Script, data | Medium | Open |
| 71 | [Species facts from open datasets](#71-species-facts-from-open-datasets) | Script, data | Medium | Open |
| 72 | [Warn when a pack gets too big](#72-warn-when-a-pack-gets-too-big) | Script | Small | Open |
| 73 | [A page for credits](#73-a-page-for-credits) | App | Small | After 70, 71 |
| 67 | [Bird facts from Cornell's guide](#67-bird-facts-from-cornells-guide) | Script, skill | Medium | After 71, needs Cornell's terms |
| 54 | [Effort that can't be hoarded](#54-effort-that-cant-be-hoarded) | Rules | Medium | Waits for the player |
| 55 | [A map with real choices](#55-a-map-with-real-choices) | Design | Medium | Waits for the player |

**Order** as in the table. Finish 51 and 52 first: bring in `main`, get the checks green, and build no new drought rule. Research can go side by side with the rest. Only one open pull request at a time touches `game.ts`.

**Where this leads.** The player wants whole maps with all our ideas and a good strategy, and land that can become something else. The [maps page](maps.md) holds the draft and the [player's decisions to come](maps.md#decisions-for-the-player). The sheets fill it in, 48 and 60 test its strategy, 63 carries the land.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 57 Sources for how land changes ([#232](https://github.com/adrien59cadri/living-patch/pull/232)), 68 Safer extractors ([#230](https://github.com/adrien59cadri/living-patch/pull/230)), 56 No more "alone" on the map ([#228](https://github.com/adrien59cadri/living-patch/pull/228)), 47 When Let them come runs out of choices ([#210](https://github.com/adrien59cadri/living-patch/pull/210)), 49 What the work really is ([#212](https://github.com/adrien59cadri/living-patch/pull/212)), 50 What "more open" means ([#215](https://github.com/adrien59cadri/living-patch/pull/215)), 37 The oyster reef as a patch ([#206](https://github.com/adrien59cadri/living-patch/pull/206)), 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)), 28 One list of trials ([#185](https://github.com/adrien59cadri/living-patch/pull/185)), 29 Maps between devices ([#191](https://github.com/adrien59cadri/living-patch/pull/191)), 31 The nursery in pictures ([#186](https://github.com/adrien59cadri/living-patch/pull/186)), 32 Water and weather in the graphs ([#188](https://github.com/adrien59cadri/living-patch/pull/188)), 33 In development or published ([#187](https://github.com/adrien59cadri/living-patch/pull/187)), 34 Water in every patch, the plan ([#189](https://github.com/adrien59cadri/living-patch/pull/189)), 36 Species of the oyster reef ([#190](https://github.com/adrien59cadri/living-patch/pull/190)), 30 A late choice worth weighing ([#192](https://github.com/adrien59cadri/living-patch/pull/192)), 35 Water in every patch, the rules ([#194](https://github.com/adrien59cadri/living-patch/pull/194)), 38 Enough life for the reef ([#195](https://github.com/adrien59cadri/living-patch/pull/195)), 39 A fresh start for saved games ([#197](https://github.com/adrien59cadri/living-patch/pull/197)), 40 The water box ([#199](https://github.com/adrien59cadri/living-patch/pull/199)), 41 Safe updates ([#202](https://github.com/adrien59cadri/living-patch/pull/202)), 43 Unused code ([#203](https://github.com/adrien59cadri/living-patch/pull/203)), 44 Shorter game documents ([#205](https://github.com/adrien59cadri/living-patch/pull/205)), 42 First run of the monthly checks ([#201](https://github.com/adrien59cadri/living-patch/pull/201)), 46 The water level in the top bar ([#208](https://github.com/adrien59cadri/living-patch/pull/208)). Numbers are not used again.

A task that turns out to need a change to `game.ts` or a new `LONG_RULES` number should stop there. Say so in the pull request instead.

**Decided**
- **On the world map a place is one place.** (Player, December 2026.) It has one land and one starting point. Another condition of a similar place is another patch on the map. Picking a start, and dealing a land by chance, belong to single patches and Practice. Task 48 plans how to get there
- **Water** ([plan](water-plan.md)): the overflow pond waits, because in the plan's test it cost about as many ponds as it saved
- **Ideas kept from the old plans** stay in the roadmap. None becomes a task yet
- **One fresh start, only once.** Games begun before rules 24 were dropped in [#197](https://github.com/adrien59cadri/living-patch/pull/197). From now on every rule that a saved game began with stays supported, as before. Only the player can ask for another reset. No agent proposes one as part of a task
- **Late in a game**: no shared work budget. It would have mattered in 4 of 268 turns. Measure again once the water box is in, then look at one [great work](late-game.md)
- **One system.** A new place is a patch on the map, with its own species, land and actions, played like every other patch. No more separate small games
- **New places go straight on the map**, marked as in development until the player says that they are ready. They need no trial first. The Élorn valley stays in development until the player has played it
- **The oyster reef waits for the player's verdict.** In the review the first chapter took 15 turns (median), and its only goal is to survey ten times. Whether that is fun is for the player to say. Its goals changed before anyone could save a game, but from now on a change needs a new rules number
- **Late in a game, a summary first?** #210 recommends an optional summary when no cards are left. The player has not decided yet, so nobody builds it
- **Water belongs to every patch** and to every turn. The rules are in since number 23, the picture since #199

## 45. Split game.ts

**Goal.** `game.ts` has about 2,570 lines. Each change to the game means reading most of it. The herd, water and rules already have their own files.

**Build**
- Move whole subjects to their own files, one commit each: invaders and pests, hunting and predators, mowing and trees, nursery and seeds, and prices with `canDo`. `play` and the end of a turn stay
- No circular imports, no new layers and no renamed functions
- Drop exports that nothing uses
- Break up the longest functions as they move: `buildBoard` (354 lines), `endTurn` (165) and `playMove` (121). `priceOf` is one long chain of cases: give each subject its own prices, so that [task 54](#54-effort-that-cant-be-hoarded) can change them in one place

**Watch out**: no rule changes, and the same `LONG_RULES`. Prove it with `app/sim/audit/parity.ts` against `main`.

**Done when** `game.ts` is under 1,200 lines, the proof is in the pull request, and the fixed games are untouched.

## 48. One place, one starting point

**Goal.** The player asks for a world where each spot on the map is a real scenario of its own, and where its neighbors help without being asked. Work out what that means, and plan the way there. **No code changes to the game in this task.**

**How it is today**
- *Pennypack is dealt as woods, meadow or creek by chance*, about a third each, also on the world map. A stream then runs from the Beaver pond into what may be a dry meadow
- Six other starts are offered in "New game": Pennypack after a flood or with too many deer, the Beaver pond after the dam broke or choked with reeds, the Meadow as a mown lawn or an overgrown field. On the map nothing shows which was chosen
- With a neighbor already played, "New game" asks: "Start next to your Beaver pond", or "New patch, without help". With several neighbors only one can be picked
- Help is copied when a game starts. What a neighbor gains later does not arrive
- Tinicum and the Backyard wood open through goals at other places (`waits_for`), and the campaign uses two of the starts

**What the player wants**
- On the map a new game always starts within its map, so there is no question. All connected places help. Single patches stand alone, as now
- One land and one start for each place on the map. Starts to pick stay in single patches and Practice
- A similar biome in another condition is another patch on the map

**Work out**
Start from the draft of the first map in [maps](maps.md#1-from-the-mountains-to-the-marsh), and correct it.

1. **Places.** For each of the 3 lands of Pennypack and the 6 starts: own patch on the map, only for single patches, or dropped? Say why, with the restoration evidence that we have. Which have enough species of their own to feel different, and which would feel like the same patch twice?
2. **Shared life.** Similar patches use much of the same species list. How can several patches share one list, without copying it in the packs? Look at `species`, `lands`, `starts` and `begins_with` of a deck
3. **Help from all neighbors.** What if several help at once: limits, balance, and which species come. Compare help that is copied at the start with help that arrives while playing. The second must still replay exactly from its moves, whatever happens to the neighbor later
4. **The map.** Room for more spots on a phone, streams and corridors between them, names, and what opens what. An order in which the first places are easy and quick
5. **Length.** With more patches, how long is each? See [the late game](late-game.md): a real ending fits a map of many patches
6. **Restart.** Without a choice of start, what is left of "New game" on the map: restart with the same cards, or with new ones?
7. **Saves.** A world in progress keeps working, with its rules. No reset. What happens to a Pennypack that was begun as woods, or to a pond that began after the dam broke? How do achievements, best scores, replay codes and copied maps go on?
8. **New places.** What someone has to write to add a scenario to a map, before and after. Include the planned mussel river, mountain brook and Pine Barrens, and France

**Deliver**
- `docs/world-plan.md`, at most 2,000 words: the answers, a sketch of the Pennsylvania map with its new patches, and a table of what each change touches
- A path in steps that can each be merged alone, the smallest useful one first. Name for each the size, the risk for saves and whether rules need a new number
- The questions that only the player can answer, with a recommendation for each. At most five

**Done when** the pull request holds the plan, and no file outside `docs/` has changed.

## 51. A drought that matters in the meadow

**Goal.** In the Meadow a drought can take none of the 43 plants, since it only takes plants that live on wet ground alone. Still the game warns of it and sells protection for 8 effort. A player bought it on turn 12: without it their game ends the same, with 93 species and none lost.

Care bot, 50 turns, plants that dried out per game without and with the protection. Pennypack has only 7 to 10 games per land, the others 24:

| Place | Plants at risk in the deck | Long | Let them come |
|---|---|---|---|
| Pennypack, woods | 23 of 96 | 3.1 → 0 | 4.1 → 2.4 |
| Pennypack, meadow | 23 of 96 | 3.3 → 0 | 1.1 → 0 |
| Pennypack, creek | 23 of 96 | 7.9 → 3.0 | 0.1 → 0.1 |
| Backyard wood | 10 of 88 | 6.0 → 0.1 | 2.3 → 0.1 |
| Meadow | **0 of 43** | 0 → 0 | 0 → 0 |
| Élorn valley | 6 of 38 | 0.4 → 0.4 | 0.2 → 0.2 |

**First, words only**
- Where no plant here or in the deck can dry out, the tile says so: "No plant here can dry out. Growth slows while the soil is empty". It does not recommend the protection, and says what 8 effort would still change
- Where some can, it names those that are here now
- The protection stays possible, so that old games and codes replay

**Then a proposal, not built**
- What does a drought really do to a meadow near Philadelphia? Find sources for its grasses and flowers, their insects, and for young plants against settled ones
- Compare two or three ways for it to matter there, with the care bot: young plants of that spring suffer first, fewer flowers for insects, or another danger in place of drought. New rules need a new number, and games begun before keep theirs
- Why does the protection change nothing in the Élorn valley?
- Check the other dangers the same way: is there a place where one can never do harm, or where paying never helps?

**Done when** the words are in with a test for every place, and the proposal is in `water-plan.md` with a recommendation. The player chooses.

## 52. One land that changes

**Goal.** The player sees that mowing in the Meadow and cutting trees in the Backyard wood are the same thing: a field becomes a meadow, a thicket, a young wood and a shady wood, and work or animals push it back. Today these are two games that never meet. Analyze how one land could go all the way, and plan it. **No game code changes in this task.**

**Start from [types of land](land-types.md).** The player wants one general list of types and of the changes between them. That page has a first one, with what is missing. Check it, fill in the sources marked "Needed", correct it where a source disagrees, and plan how the code reads from it. Do not make a second list.

**How it is today**

| | Steps | Stops at |
|---|---|---|
| Meadow (`growth.ts`) | Open meadow, meadow with shrubs, thicket, young woods | Young woods: "Trees have taken over. Mow to begin again" |
| Backyard wood (`light.ts`) | Deep shade, dappled shade, sunny gaps | Sunny gaps. It never becomes a thicket or a meadow |
| Beaver pond (`water.ts`) | Pond, marsh, wet meadow, meadow | Meadow. No trees come after it |
| Woods, meadow and creek of Pennypack, Tinicum, Élorn valley | None | |

The earlier [land plan](archive/land-plan.md) had this idea: name the land from its light and its water. Its light data and the Backyard wood are built. One shared `land.ts`, patches that turn into each other, and leaf litter are not. Start from it and check it against rules 24 and the water box.

**Work out**
1. **One ladder.** Which steps from bare field or lawn to old shady wood, with one name each? Where do the seven steps above overlap, such as young woods and dappled shade? How does wetness go beside it, so that a pond can drain, become a meadow and then a wood?
2. **What pushes it.** Forward: time, seedlings, planted trees, birds that carry seeds. Back: mowing, girdling, felling, beavers, deer, voles, storms, disease. Which are in the game, and which have a source?
3. **Speed.** Real change takes 10 to 100 years. How many turns for each step, so that a player lives through more than one, and still has time to enjoy each?
4. **A choice, not a slide.** The player decides what this land should be: hold the meadow, let it go, or keep a mix. Each must be worth it. Check that no single step has the most species or points
5. **Species.** Who comes and goes at each step? Do the Meadow and Backyard wood lists cover the way between, and what is missing? What is lost has to be told ahead, and how many losses are fun?
6. **Late in a game.** New steps bring new plants as cards, when they now run out. Would this do more for [the late game](late-game.md) than its other ideas? Measure on a branch, with the care bot
7. **The map.** [Task 48](#48-one-place-one-starting-point) gives each place one starting point. This says what it can become. Is a place that changed still the same place for its neighbors, for what opens it, and for the goals?
8. **On the screen.** The strip of steps from #215 and the water box, together, without more on a phone than now
9. **Saves.** A new number for new games. Older ones keep their two separate ladders

**Deliver**
- `docs/land-plan.md`, at most 2,000 words, in place of the archived one: the ladder with its sources, a table of what pushes it, and a small trial that shows whether it is fun
- Steps that can each be merged alone. The first joins the code of the ladders without changing any game, and is proven with `parity.ts`
- At most five questions for the player, each with a recommendation

**Done when** the pull request holds the plan, and no file outside `docs/` has changed.

## 53. Fish passages where they make sense

The player asked why a fish would climb a ladder to the Backyard wood. Nothing would, so new games no longer offer it. The rest of the idea needs the same check. **A plan first**, in the pull request.

**The player's rules**
1. A ladder is only for a dam that stays and is too high to pass. A natural stream needs none, as salmon climb it by themselves
2. Beaver dams need no ladder
3. Fish go only where the water is deep enough for them. Salmon do not go up a creek that is too shallow
4. A place offers only the barriers that are really there

**What we have read**
- In a creek of the Klamath basin, 91% of young coho salmon and 54% of young steelhead moved below small dams like a beaver's were found above them within 21 days ([2022 study](https://pmc.ncbi.nlm.nih.gov/articles/PMC9129030/), abstract). It was one place, at low water
- Dams stop fish, and so do pipes under roads that are "too small or steep" or hang too high ([NOAA](https://www.fisheries.noaa.gov/insight/barriers-fish-migration))
- **Our stream to Tinicum runs the wrong way.** Three dams on Darby Creek came out. That joined 2.6 miles of upper stream to the lower 9.7 miles, which link to the Delaware ([NOAA](https://response.restoration.noaa.gov/node/1216)). The tidal part at the refuge is on the lower side, so the dams kept fish out of the creek above, not out of the marsh
- We found no checked number for how deep a creek a salmon needs. Look for one before a salmon place is built

**What to plan**
- Turn the stream around: which place lies above the barrier, and gains fish? Check whether Pennypack Creek had such dams
- What a path must say: the barrier, how high it is, which side is upstream, how deep the stream is, and which fish travel that far
- When a ladder is offered, and which fish can use it, each with a source
- How saved games keep what they opened. `once_opened` on a path already does this for the wood

**Done when** the plan has a source for each barrier and fish, and no code has changed.

## 54. Effort that can't be hoarded

The player saves for a big job, and once it is paid for plays "a ton of cards" in one turn. Work can't be stored for later either. **Wait for the player's yes before building.**

**Measured in the player's five runs** (codes in [late game](late-game.md)): the three busiest turns hold 42% to 96% of all cards. A card costs 1.0 to 1.3 effort on average, a big job 15 to 25. The marsh ended with 81 effort unused.

**The proposal, for new long games**
1. **Keep at most 15 effort** from one turn to the next. Say so before End, when some would be lost
2. **Jobs of 10 or more are paid over turns**, 5 a turn, one at a time. The work shows as under way
3. **Planting a lot at once costs more**: two cards at their price, the third 1 more, the fourth 2 more, and so on

**Trial, December 2026.** A simple player, "Let them come", 24 deals in each of five places, 60 turns. Outside the game's code, and jobs took effect when begun, which is kinder than the proposal.

| | Species at the end, by place | Most cards in one turn, average |
|---|---|---|
| Today | 77 to 100 | 5 to 9 |
| Rule 3 alone | 77 to 99 | 3 to 4 |
| Keep 15, big jobs over turns | 77 to 101 | 5 to 10 |
| Keep 10, big jobs over turns | 42 to 101. The meadow falls from 83 to 42 | 4 to 9 |
| Keep 10, big jobs paid at once | 12 to 80. No big job is ever paid for | 4 to 5 |

So a limit alone does not stop the big planting turns, and it only works if big jobs are paid over time. Rule 3 stops them. All three were not tried together.

**Do**
- Try all three together, with jobs that take effect only once paid for. Try real strategies too, such as planting first
- Review every price: which jobs are big, and which would now be too cheap or too dear
- Check daily games. They are short, so leave them as they are unless a trial says otherwise
- Put it behind a new rules version. Games from rules 24 on keep theirs. Update the design and How to play

**Done when** the trial shows no place losing more than three species on average, and no turn above five cards for the simple player.

## 55. A map with real choices

The player finished all five places and was "pretty much forced on the order", with no strategy. **A plan first**, then the player chooses.

**Why there is no choice today**
- Three places are open from the start, and each of the other two waits for one of two things. Most players do both on the way
- Every place gets finished in the end, and nothing is lost by waiting
- Helping a neighbor is only good. One patch can do all of it, for all its neighbors

**Ideas to weigh.** The player has ruled out one work budget shared by all places.
1. **One gift per finished chapter**: seed, a shared nursery, a corridor or an open stream, to one neighbor. The others wait for the next chapter. So the order and the aim matter
2. **Places change while they wait** (Claude would drop this one, as it goes against one start for each place), one step for each place finished elsewhere, shown on the map in advance: the field grows shrubs, reed spreads in the marsh, the dam wears. A later start is different, not simply worse: a thicket has birds that a meadow lacks. Fit this with [one place, one starting point](#48-one-place-one-starting-point)
3. **Upstream or downstream first**: what is done above changes the water and mud below, for good or bad. Needs [task 53](#53-fish-passages-where-they-make-sense)
4. **Goals that pull apart** for the whole map: most species, fewest turns, or one traveler that reaches every place

Claude suggests 1 first, with more places than one needs to finish. See [maps](maps.md).

**Plan** what each choice gains and gives up, two orders of play that both make sense and end differently, how it looks on a phone, and how started maps keep their rules.

**Done when** the plan shows for one map at least three moments with a real choice, and no code has changed.

## 58. Place sheets: Pennsylvania

**Goal.** Fill in the [place sheet](maps.md#place-sheet) for the ten places of the [first map](maps.md#1-from-the-mountains-to-the-marsh), in `docs/sheets/pennsylvania.md`.

**Do**
- Reuse [places](places.md), the packs and the [mussel research](knowledge/mussel-river.md). Look up only what is missing
- The mountain brook needs most: hemlocks, adelgids, brook trout, and one real stream with results
- For the two that are starts today, "After the dam broke" and "Overgrown field", say whether they have enough life of their own to be places
- For each pair of neighbors: which species really travel between them, and how
- Correct the draft map where the facts say otherwise

**Done when** ten sheets are filled in, each at most 250 words, with a verdict. No pack or game changes.

## 59. Place sheets: the French Atlantic

**Goal.** The same for five places: Élorn valley, Bay of Arcachon, Les Landes, marshes of the Adour, and Basque Country. In `docs/sheets/france-atlantic.md`.

**Do**
- Start from [places in France](places-france.md) and [the French research](knowledge/france.md). Prefer French public bodies, parks and studies
- Choose one real site for each place, with restoration work that has a result
- What joins them: test the idea that eels, salmon and birds link them. Name the rivers. Drop a link that no source supports
- One new thing for each place: hedges, tides, one kind of tree everywhere, water let back in, grazing. Say if two feel alike
- Compare with the species in the French guide: how many we have, and which ten to add first

**Done when** five sheets and a corrected line of the map are there, with the best next place to build and why. Quotes stay in their language, with a short English summary.

## 60. Does the order matter? A trial of the map

**Goal.** Before anyone builds a [map with choices](#55-a-map-with-real-choices), see whether the rules would make the order matter.

**Build** a script under `app/sim/` that plays a whole map with simple players, outside the game's code:
- Today's rules as the baseline, on today's five places
- Then one gift per finished chapter to one neighbor, and a map that is done after six of about ten places. Use stand-ins for places that do not exist yet, and say so
- At least four ways to go: from the springs down, the easy places first, the best helper first, and by chance

**Report** in `docs/simulation-audit.md`: turns and species for each way, how far the best and worst lie apart, whether one way always wins, and how often a gift changed a result. If one way always wins, there is no real choice. Say what would fix that.

**Done when** the script runs in under five minutes, gives the same result twice, and the report has a clear answer. No game changes.

## 61. Tidy the documents

**Goal.** A reader finds today's rules, the plans and the history without comparing pages.

**Do**
- **Water**: move what the game does now from `water-plan.md` to the game design. Keep open questions in a short plan and archive the rest
- **Late game**: keep the proposals and the player's codes. Archive trials that were settled
- **Roadmap**: refresh "Next", drop what shipped, and send ideas for places to [maps](maps.md). One home for each idea
- **Places**: `places.md`, `places-france.md` and `river-ideas.md` keep evidence. The maps page keeps the plan
- **Stubs**: remove `seasons-plan.md` once nothing links to it. Move `research-notes.md` into the knowledge folder
- **Archive**: list what each old file was, and which are safe to delete. Delete none
- **Tasks**: one line for each task done, with its pull request, on a page of its own

**Watch out**: the player's decisions and quotes stay word for word. Every rule on a page is checked against the code. Run `check:docs`.

**Done when** the pull request has a table of what went where, and the docs outside knowledge and archive have fewer words than before.

## 62. Smaller screens

**Goal.** Four screens each do too much in one function. Changes to them collide, and mistakes hide.

| File | Function | Lines |
|---|---|---|
| `components/game/Land.tsx` | `tilesFor` | 384 |
| `pages/SettingsPage.tsx` | `SettingsPage` | 464 |
| `pages/MapPage.tsx` | `MapPage` | 351 |
| `components/game/Game.tsx` | `Game` | 257 |

**Build**
- One pull request for each file, `Land.tsx` first: a small function for each group of tiles (water, light, animals, people, other places)
- Settings: one component for each section. Map: the map, the place details and the new game apart
- Move code, do not redesign. Same words, same order, same keyboard steps

**Done when** no function in these files is over 120 lines, unit and browser tests pass unchanged, and pictures at 360 px before and after are the same.

## 63. Types of land in the data

**Goal.** One list of land types and changes that the game, the map and the species data can share. The base for land that changes.

**Build**, following the plan of [task 52](#52-one-land-that-changes)
- In `pack-tools/lib/vocabulary.ts`: the types with their two answers (how grown, how wet), and the changes with from, to, cause and source
- A place in a pack may name its first type and the changes that can happen there. The validator refuses an unknown type, a change without a source, and a change that does not begin at a type that the place can reach
- Fill it in for the five places on the map, only with changes that the game does today
- A test that today's steps of the pond, the meadow and the wood each match one type
- The map inspector shows what each place can become

**Watch out**: no rule uses this yet. Fixed games and replays stay the same.

**Done when** the data passes, and [types of land](land-types.md) points to the list as the one source of names.

## 64. Place sheets: the coast

**Goal.** Sheets for the [coast map](maps.md#2-the-coast), in `docs/sheets/coast.md`: oyster reef, a second reef, clam bay, brackish marsh, Pine Barrens and cedar swamp.

**Do**
- **Fire first**: how often the Pine Barrens burned and are burned now, what returns, what is lost with too much or too little. It is our largest gap
- Salt in the Delaware's marshes, and what a rising sea does there
- Whether these places belong on one map: which fish, birds or water really join them
- Reuse [New York Harbor](knowledge/new-york-harbor.md) and [places](places.md)

**Done when** six sheets are filled in with verdicts, and the page says whether this is one map, two or none.

## 65. Place sheets: the Loire, the mountains and the north

**Goal.** Sheets for Loire and Cher, Sologne and Tronçais, Chartreuse, Vercors, Écrins, and Nord–Pas-de-Calais, in `docs/sheets/france-inland.md`. As in [task 59](#59-place-sheets-the-french-atlantic).

**Look for**
- Loire: sandbanks, floods and terns, and the willows that close them in
- Sologne and Tronçais: are they one place or two?
- Mountains: is living by altitude a rule of its own, or a type of land with a short summer? Do three mountain places ask three different things?
- North: a spoil heap that goes from bare ground to meadow and wood, with years

**Done when** six sheets are there with verdicts, and the one to build first.

## 66. Place sheets: the salmon river and one UK map

**Goal.** Sheets for five reaches of the [Klamath](knowledge/salmon-river.md) and for the best of the [five UK candidates](knowledge/uk.md), in `docs/sheets/salmon-river.md` and `docs/sheets/uk.md`.

**Do**
- Klamath: each reach with its barrier, its depth and its water, following the player's rules for fish ladders in [task 53](#53-fish-passages-where-they-make-sense). Is the kelp at the sea part of the same story?
- Collect what the Tribes say themselves, and list what needs their review
- UK: compare the five on evidence, new play and species that we have. Choose one, name four to six places on it, and fill in their sheets

**Done when** both pages have verdicts, and one clear reason to build or to wait.

## 67. Bird facts from Cornell's guide

**Goal.** A script and a skill that help to add bird facts from Cornell Lab's All About Birds, such as the [Pileated Woodpecker](https://www.allaboutbirds.org/guide/Pileated_Woodpecker). Today our scripts read photos, names and conservation status from Wikipedia. Food, nest place and habitat are looked up by hand.

**First, before any code.** The site refuses automated readers. In December 2026 the guide, its `robots.txt` and the terms of use all answered 403 to us, so we have not read the terms. The player opens the terms in a browser, or asks Cornell Lab, and records the answer here. **Never get around the block**: no disguised browser, proxy or copy from another site.

**Build, as far as the terms allow**
- If Cornell offers or allows access: use that way, slowly, and keep a local copy so that no page is asked for twice
- If not, but pages may be saved by hand: a command that reads a page which a person saved. It never goes online
- **From the player's own browser** (idea from the player): a small button, such as a bookmarklet, that copies the facts of the page that is open. A person opens each page and presses it, and the results are collected in one file. The player's five places have 85 birds, so this is an evening's work. First check that the terms allow it
- **Many pages at once from that browser** is automated reading too, even when a person is signed in. Build it only if Cornell's terms or a written yes allow it. It may suit other sites that do allow it: list which of our sources would gain from it
- It proposes food, nest place, habitat and behavior for a bird. Each has a link to its page and one short quote. It writes to a file for review, never into a pack
- Facts only. No photos, sounds, maps or whole paragraphs
- "Eats ants" is a group, not a species. Mark such links as inferred, as in the guides today
- Add the steps to the [species research skill](../.claude/skills/species-research/SKILL.md), not as a second skill

**First see what [open datasets](#71-species-facts-from-open-datasets) already give.** This task may then be needed only for nest places and behavior.

**Watch out**: `check:online` cannot open Cornell's pages to check a quote. Plan how a person confirms it.

**Done when** the terms are recorded, ten birds from Pennsylvania have been tried, and the pull request compares what was found with what the packs hold.

## 70. Photo licenses and one shared way to ask

**Goal.** Credit every photo properly, and give new sources one base to build on. The safety fixes came in [#230](https://github.com/adrien59cadri/living-patch/pull/230). Left: no photo has its license, 50 of 740 name only "Wikimedia Commons", and both are cut out of web pages.

**Build**
- One place that asks politely, waits, tries again and keeps a local copy. All commands and `check:online` use it
- Author and license from the Wikimedia API instead of cut out of pages. Compare the two on 30 photos first, and put the table in the pull request
- Decide whether `fix-broken-images` should be a part of `fetch-images`
- Say what each command could fill in now: for example 234 of 740 species have no conservation status, and many plants and groups never will

**Check each license** against [our list](licenses.md). A first look by the Commons API, 50 files a request, found an accepted license for all 738 photos. Record for each: license name and link, author, source page, and the author's own credit line if there is one (46 have it). Seven are under GFDL alone, among them the monarch and the sweet chestnut: look for another photo. Wait between requests, as Commons answers 429 when asked twice in a row.

**Then the data**, in its own pull request: licenses, the 50 missing authors and the 21 missing `source_url`. The app shows author and license with a photo. A person looks at every photo that changes.

**Watch out**: tests use saved answers, never the network. Long runs respect the limits of each site.

**Done when** each photo has an author, a page and a license, or is on a list of those that need a person.

## 69. See which species hold up the others

**Goal.** From the player: not every link can be drawn at once, as that is unreadable. A hint on the symbol itself could show that a species supports more of the local life, or could do so. **The cards already say it** ("Keystone", and who it links to). This task is only for the symbols in the pictures: the web and the Land view.

**Today**
- In the web, a **pillar** has a small 🔗 with its number of links: 5, or 3 for a keystone species. Links count both ways, so a hunter that eats a lot can be a pillar without supporting anyone
- The symbols never show "keystone". The Land view shows neither that nor links
- A photo in the web can already carry a count, 🔗, points, a danger sign, a star and a fence, and its ring already shows what is selected, linked, scored or in danger. There is no room for one more sign on top

**What the data says** (December 2026, all recorded links among the species of a place)

| Place | Typical species: used by | Top tenth: used by | Most used |
|---|---|---|---|
| Pennypack | 3 others | 10 or more | 19: black cherry |
| Backyard wood | 2 | 9 or more | 19: white oak, black cherry |
| Tinicum | 3 | 7 or more | 14: common cattail |
| Beaver pond | 2 | 7 or more | 14: common cattail, grasshopper |
| Meadow | 2 | 6 or more | 15: goldenrod |

So few species stand out, and they are the right ones. Only about a third of the keystone species are in the top tenth. [They are two things](game-design.md#scores-and-daily-goals): **how many depend on it** is counted, and **keystone** is a judgement with a reason. Do not mix them in one sign.

**First, pictures only.** Try these on one crowded patch and one small one, at 360 px:
1. **A wider pale frame** the more others depend on it here, in three steps. Claude's first choice, as it needs no new sign and replaces 🔗
2. **A slightly larger photo**, in two or three sizes
3. **Small roots or dots** under the photo
4. For what a species **could** support: the same mark as an outline, filled in as those species arrive
5. For keystone species: one small shape of its own, the same in the web and the Land view

**Rules for the mark**
- Never color alone: shape, width or size too. It must work with colors that some people cannot tell apart
- Red stays for harm and amber for reward. Danger and selection stay stronger than the mark
- At most three steps. In a full patch, about one species in ten has the highest
- A tap says it in words: "11 species here use it", and who. Screen readers get the same
- Show the links only for the species that is tapped, as now
- Few recorded links can also mean that little was written down. Say "that we know of"

**Then build** the one that the player picks, in the web and the Land view. The cards stay as they are, and the mark uses their words. Points and pillars keep their rules. If the mark counts something else than a pillar does, make the difference clear or propose one meaning for both. A change of points needs a new rules number and the player's yes.

**Done when** the pictures are in the pull request with a recommendation, and the player has chosen. Building is a second pull request.

## 71. Species facts from open datasets

**Goal.** From the player: use public datasets as another source, with scripts wherever possible. They suggest what our data lacks, and a person or an agent decides.

**Tried in December 2026**

| Dataset | What it gives | License | Tried on our species | Verdict |
|---|---|---|---|---|
| [EltonTraits 1.0](https://doi.org/10.6084/m9.figshare.3559887.v1) | Share of each food in the diet of birds and mammals, and where birds feed: ground, bushes, canopy, water | CC0 | 204 of 232 found. Most of the rest have a newer scientific name. 3 MB | **First.** Checks `diet`, and shows gaps in food links |
| [HOSTS](https://data.nhm.ac.uk/dataset/hosts), Natural History Museum | Which plants caterpillars eat, 140,485 records | CC0 | 18 of 22 butterflies and moths found. It agrees with 39 of our links and has 115 more | **First.** Has an API |
| [Global Biotic Interactions](https://www.globalbioticinteractions.org/data) | Who eats, pollinates or lives on whom, collected from many datasets | CC0 for the [collected files](https://zenodo.org/records/14640564). Credit each original dataset | 58 of 60 animals found. It agrees with 193 of our 411 links and has 913 more, some of them odd | **Second.** API for a few species, or a file of 3 GB |
| [Avian Diet Database](https://pmc.ncbi.nlm.nih.gov/articles/PMC8490446/) | Amounts of each food by study, season and place, mostly North American birds | To check | Not tried | **Second** |
| [AVONET](https://doi.org/10.6084/m9.figshare.16586228) | Habitat, food group and body size of all birds | None given on the download page | Not tried. 22 MB | To check |
| [eBird state summaries](https://www.birds.cornell.edu/home/us-state-level-conservation-data-summaries/), Cornell | How much of a bird's population a state holds, by season | [Own terms](https://ebird.org/about/products-access-terms-of-use): limits on number of species and on passing the data on | The page refuses scripts. The player can download the file | **Not used** without Cornell's written yes |
| [Kaggle bird dataset](https://www.kaggle.com/datasets/samuelayman/bird-dataset) | 950 photos with boxes around the birds, to train a computer | Apache 2.0 | Looked at its file list | **No.** No facts about species |
| [Virginia Tech's list](https://guides.lib.vt.edu/BIOL4404/Datasets) | Links to eBird, BirdLife, Avibase and re3data | | Read | Use re3data to look for more |
| [Pennsylvania plant list](https://www.naturalheritage.state.pa.us/PlantChecklist.html), Pennsylvania Natural Heritage Program | Native or introduced, newest scientific name and family for all 3,586 wild plants of the state | None stated. Facts with a credit, no text word for word | 129 of the 132 plants in our Pennsylvania guide found. The other three are a group of goldenrods, green algae and a garden forsythia. Two leads: stinging nettle and flowering dogwood | **Third.** All its facts. One [file](https://www.naturalheritage.state.pa.us/docs/PlantChecklist.txt), open to scripts |
| [Pennsylvania plant fact sheets](https://www.naturalheritage.state.pa.us/factsheets.aspx), same program | Habitat, threats and care of about 170 plants, most of them rare | None stated. Facts with a credit, no text word for word, no photos | Only 3 are ours: American holly, southern red oak, wild rice | As a source to cite, and for choosing rare plants. No reader needed |
| [Pennsylvania plant communities](https://www.naturalheritage.state.pa.us/Communities.aspx), same program | Which plants grow together, on which soil, for over 100 types of land | None stated. Facts with a credit, no text word for word | Not tried | **For the maps**: compare each place with its real community, and find plants that are missing |

**Look for more** where our data is thin, one good dataset for each: pollinators and their flowers, fish, amphibians and reptiles, seeds that animals spread, and French species. Add a row for each, also for those that are no use.

**Build**
- One command, `npm run data:suggest -- <dataset> [--deck <id>]`, with a small reader for each dataset. EltonTraits and HOSTS first
- It downloads politely, or reads a file that the player has downloaded: `--file <path>`. Large files stay in `pack-tools/.cache` and never go into git. Keep the version, date, license and a checksum of each
- Match by scientific name, with a short list of old and new names. Say which species were not found
- Its answer is a list to review, never a change to the data: **agrees**, **new link**, **says otherwise** and **missing here**. Each with the dataset, its version and the original study
- The Pennsylvania plant list comes third, for [its facts](licenses.md#sites-with-their-own-rules): cite the page, write in our own words, and keep the file itself out of git. It compares whether a plant is native, and its name. The list says "native" for the whole state, so keep its warning that a plant may be native in the northwest only. Look at the two leads: it calls *Urtica dioica* introduced where we do not, and *Cornus florida* is now *Benthamidia florida* there. Keep our IDs
- Sort by use: first animals with no food in their place, then those with only one
- Steps for the review go into the [species research skill](../.claude/skills/species-research/SKILL.md). No new skill

**Rules**
- **A record is a lead, not yet a link.** A dataset may say that a hawk eats a mouse because of one stomach a century ago, in another country. Check that it is usual, and true in our region
- A new link still needs a source that says it. Prefer the original study with a quote. If only the dataset has it, propose how to record that, and wait for an answer
- **License first**, by [our rules](licenses.md). Open: use and credit. Private or none stated: not used. So AVONET and the Avian Diet Database until their license is found. `data:suggest` refuses a dataset without a recorded license on the accepted list
- No access around a login or a refusal. A person may download a file that the terms allow
- **New links can change old deals and saved games.** They come in later pull requests of their own, by place, with the replay check

**Large files.** The player offers to download them and to let an agent on their computer read them. The 3 GB file is the only one that needs this. Everything above can be done without it.

**Done when** both first datasets run from one command, the pull request shows the 30 most useful suggestions for the five places with a verdict on each, and no pack or `taxa.json` has changed.

## 72. Warn when a pack gets too big

**Goal.** Players download packs, so we want to know before one gets heavy. In December 2026, compressed as the website sends them: Northeast Pennsylvania 200 KB, Maryland to Maine 128 KB, France 75 KB.

**Build**
- `build-dataset.js` prints the compressed size (gzip) of each pack, and warns above **400 KB**. The limit is one named constant
- It is a warning. The build does not fail
- The warning says what to do first: move the source quotes out of the pack. They are about a quarter of it, but the game reads some of them, so that is a task of its own
- A test for a pack below and one above the limit, and a line in the [pack tools guide](../pack-tools/README.md)

**Not in this task.** What is saved for use without internet, splitting `taxa.json` or `interactions.json`, and moving the quotes.

**Done when** `npm run build` shows the three sizes without a warning, and the test shows the warning.

## 73. A page for credits

**Goal.** From the player: data and photos under an open license need a credit somewhere in the app, and under a photo when we show it. The rules are in [licenses](licenses.md).

**Build**
- One page, "Credits", linked from Settings and from Learn more. For each dataset: name, authors, what we took from it, version, license with a link, and whether we changed it
- It reads one list, kept with the pack tools. `npm run check` fails when a dataset is used without an entry or with a license that we do not accept
- Photos: author, license and a link to the photo's page wherever a photo is shown large: the species page and the details in a game. Small round photos on the map and in the web need none beside them, as a tap opens the details
- Sites we only cite stay where they are, next to each link between species
- Works without internet, at 360 px, and with a screen reader

**Done when** each dataset in use is on the page, and each large photo shows its author and license or is on the list of those that need a person.
