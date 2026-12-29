# Tasks to pick up

Self-contained work that any agent or person can take. The shared rules are in [CLAUDE.md](../CLAUDE.md); this page only says what to do. The wider plan is the [roadmap](roadmap.md).

**How to take one**
1. Pull `main`. Check open pull requests, including drafts, and take the first unclaimed **Open** task in order, or the one requested.
2. Open one draft pull request per task with the task number in its title (for example, `Task 12 — UK research`). That draft is the claim and stays claimed through review.
3. Leave the task table unchanged in the task pull request. Claude marks the task **Done** with the pull request number after merging.
4. Bring in changes from `main`, fix conflicts and failing checks, and say what you checked and what remains to decide. Mark the pull request ready and continue without waiting for review.

| | Task | Kind | Size | Status |
|---|---|---|---|---|
| 51 | [A drought that matters in the meadow](#51-a-drought-that-matters-in-the-meadow) | Design | Small | Open |
| 52 | [One land that changes: field, meadow, thicket, wood](#52-one-land-that-changes) | Design | Medium | Open |
| 53 | [Fish passages where they make sense](#53-fish-passages-where-they-make-sense) | Design, data | Medium | Open |
| 54 | [Effort that can't be hoarded](#54-effort-that-cant-be-hoarded) | Rules | Medium | Waits for the player |
| 55 | [A map with real choices](#55-a-map-with-real-choices) | Design | Medium | Waits for the player |
| 48 | [One place, one starting point](#48-one-place-one-starting-point) | Design | Medium | After 52 |
| 45 | [Split game.ts](#45-split-gamets) | Repo | Large | After 51 |

**Order** 51, 52, 48, then 45 when no other open pull request touches `game.ts`.

**Without the player, until the morning of 29 December 2026.** The player can't send prompts to Codex. If you are running, go on without waiting for an answer:
1. Finish [#218](https://github.com/adrien59cadri/living-patch/pull/218) (51): bring in `main`, get the six checks green, mark it ready. Keep the words and the proposal, build no new drought rule
2. Finish [#219](https://github.com/adrien59cadri/living-patch/pull/219) (52): the plan only, then mark it ready
3. Then 48, also a plan only. Then 45, if nothing else that touches `game.ts` is open
4. If you have to stop halfway, push what works, leave the pull request a draft, and write in it what is done and what comes next. Claude goes on from there
5. Put questions for the player in the pull request, with your recommendation. Build nothing that rests on an answer

Claude reviews and merges meanwhile.

**Stop and ask** in the pull request, and go on with the next task, when: a saved game would play differently, a place that no task names would be added, a rule rests on a source that does not say it, or a task turns out twice its size.

**Done:** 47 When Let them come runs out of choices ([#210](https://github.com/adrien59cadri/living-patch/pull/210)), 49 What the work really is ([#212](https://github.com/adrien59cadri/living-patch/pull/212)), 50 What "more open" means ([#215](https://github.com/adrien59cadri/living-patch/pull/215)), 37 The oyster reef as a patch ([#206](https://github.com/adrien59cadri/living-patch/pull/206)), 1 world overview ([#145](https://github.com/adrien59cadri/living-patch/pull/145)), 2 fixed games ([#150](https://github.com/adrien59cadri/living-patch/pull/150)), 3 mussel river research ([#148](https://github.com/adrien59cadri/living-patch/pull/148)), 8 faster unit tests ([#147](https://github.com/adrien59cadri/living-patch/pull/147)), 20 Take the herd out of game.ts ([#170](https://github.com/adrien59cadri/living-patch/pull/170)), 22 How water moves ([#168](https://github.com/adrien59cadri/living-patch/pull/168)), 18 Oyster trial ([#160](https://github.com/adrien59cadri/living-patch/pull/160)), 4 Playable replays ([#154](https://github.com/adrien59cadri/living-patch/pull/154)), 5 Evidence for what animals do ([#162](https://github.com/adrien59cadri/living-patch/pull/162)), 6 Habitat in the Life List ([#166](https://github.com/adrien59cadri/living-patch/pull/166)), 7 From a species to the game ([#165](https://github.com/adrien59cadri/living-patch/pull/165)), 9 Scheduled simulation runs ([#161](https://github.com/adrien59cadri/living-patch/pull/161)), 10 New York Harbor species ([#152](https://github.com/adrien59cadri/living-patch/pull/152)), 13 A salmon river in the Northwest ([#163](https://github.com/adrien59cadri/living-patch/pull/163)), 14 A place without deer ([#151](https://github.com/adrien59cadri/living-patch/pull/151) and [#153](https://github.com/adrien59cadri/living-patch/pull/153)), 15 Mussels and their fish in the catalog ([#157](https://github.com/adrien59cadri/living-patch/pull/157)), 16 Keeping cats indoors ([#173](https://github.com/adrien59cadri/living-patch/pull/173)), 17 Links between documents ([#155](https://github.com/adrien59cadri/living-patch/pull/155)), 11 Sources for the Basque Country ([#174](https://github.com/adrien59cadri/living-patch/pull/174)), 12 UK research ([#176](https://github.com/adrien59cadri/living-patch/pull/176)), 19 Tidy the documents ([#169](https://github.com/adrien59cadri/living-patch/pull/169)), 21 Sand and floods on the Loire ([#171](https://github.com/adrien59cadri/living-patch/pull/171)), 23 Weather and dams, a trial ([#175](https://github.com/adrien59cadri/living-patch/pull/175)), 24 Find the trials ([#178](https://github.com/adrien59cadri/living-patch/pull/178)), 25 Copy the world map ([#179](https://github.com/adrien59cadri/living-patch/pull/179)), 26 The valley without us, a trial ([#181](https://github.com/adrien59cadri/living-patch/pull/181)), 27 Weather and dams, easier to read ([#180](https://github.com/adrien59cadri/living-patch/pull/180)), 28 One list of trials ([#185](https://github.com/adrien59cadri/living-patch/pull/185)), 29 Maps between devices ([#191](https://github.com/adrien59cadri/living-patch/pull/191)), 31 The nursery in pictures ([#186](https://github.com/adrien59cadri/living-patch/pull/186)), 32 Water and weather in the graphs ([#188](https://github.com/adrien59cadri/living-patch/pull/188)), 33 In development or published ([#187](https://github.com/adrien59cadri/living-patch/pull/187)), 34 Water in every patch, the plan ([#189](https://github.com/adrien59cadri/living-patch/pull/189)), 36 Species of the oyster reef ([#190](https://github.com/adrien59cadri/living-patch/pull/190)), 30 A late choice worth weighing ([#192](https://github.com/adrien59cadri/living-patch/pull/192)), 35 Water in every patch, the rules ([#194](https://github.com/adrien59cadri/living-patch/pull/194)), 38 Enough life for the reef ([#195](https://github.com/adrien59cadri/living-patch/pull/195)), 39 A fresh start for saved games ([#197](https://github.com/adrien59cadri/living-patch/pull/197)), 40 The water box ([#199](https://github.com/adrien59cadri/living-patch/pull/199)), 41 Safe updates ([#202](https://github.com/adrien59cadri/living-patch/pull/202)), 43 Unused code ([#203](https://github.com/adrien59cadri/living-patch/pull/203)), 44 Shorter game documents ([#205](https://github.com/adrien59cadri/living-patch/pull/205)), 42 First run of the monthly checks ([#201](https://github.com/adrien59cadri/living-patch/pull/201)), 46 The water level in the top bar ([#208](https://github.com/adrien59cadri/living-patch/pull/208)). Numbers are not used again.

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

**Goal.** `game.ts` has 2,530 lines. Each change to the game means reading most of it. The herd, water and rules already have their own files.

**Build**
- Move whole subjects to their own files, one commit each: invaders and pests, hunting and predators, mowing and trees, nursery and seeds, and prices with `canDo`. `play` and the end of a turn stay
- No circular imports, no new layers and no renamed functions
- Drop exports that nothing uses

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
2. **Places change while they wait**, one step for each place finished elsewhere, shown on the map in advance: the field grows shrubs, reed spreads in the marsh, the dam wears. A later start is different, not simply worse: a thicket has birds that a meadow lacks. Fit this with [one place, one starting point](#48-one-place-one-starting-point)
3. **Upstream or downstream first**: what is done above changes the water and mud below, for good or bad. Needs [task 53](#53-fish-passages-where-they-make-sense)
4. **Goals that pull apart** for the whole map: most species, fewest turns, or one traveler that reaches every place

Claude suggests 1 first, then 2.

**Plan** what each choice gains and gives up, two orders of play that both make sense and end differently, how it looks on a phone, and how started maps keep their rules.

**Done when** the plan shows for one map at least three moments with a real choice, and no code has changed.
