# LivingPatch implementation notes

[Data flow](#from-catalog-to-screen) · [Storage](#what-survives-a-reload) · [Replay compatibility](#long-games-and-replay-versions) · [Code reference](#data-and-explore)

## Inspect source packs

From the root, query one name, deck or region. Add `--json` for compact JSON or `--verbose` for full results including evidence, dependencies or shared IDs. Default lists of matches, interactions and gaps show the first ten.

```sh
npm run --silent species:inspect -- "Eastern Oyster"
npm run --silent deck:inspect -- pennypack --json
npm run --silent map:inspect -- northeast_pa
```

Species lookup includes drafts and matches IDs, aliases, common and scientific names. Group links appear under the original target. Maps and decks use published packs. A region with no decks returns an empty list. Paths describe possible connections, independent of a player's save.

Deck inspection counts local interaction records after expanding group targets. Isolated species have no local link in either direction. Reachable species include plants and consumers whose needs can be met starting from plants. Blocked candidates lack a food path or critical provider. The grazer and species with a special status are outside these two counts. Habitat, random selection and individual saves can further limit a deal.

## From catalog to screen

1. **Source data.** The global catalog contains taxa and interactions. A guide describes regional occurrences. A deck selects recorded species and starting conditions for a playable place within a guide. A region can have a guide without a game. See the [data guide](../pack-tools/README.md) for formats and evidence requirements.
2. **Build.** [build-dataset.js](../build-dataset.js) validates the source and uses [bundle.ts](../pack-tools/lib/bundle.ts) to join it into regional packs. The manifest and JSON under `app/public/packs/` are generated. Edit source files in `pack-tools/` and regenerate them. The [real-data test helper](../app/src/test/realData.ts) uses the same bundling logic.
3. **Load.** The [pack store](../app/src/stores/packs.ts) fetches the manifest and enabled packs, starting with `0-base`. [useDataset](../app/src/hooks/useDataset.ts) calls [buildIndexes](../app/src/data/index.ts) with loaded packs and the preferred species language. A shared taxon has one identity and several occurrences. Use the regional view for ecological status and deck selection.
4. **Render.** [App.tsx](../app/src/App.tsx) uses hash routing. Explore reads the indexes directly. The home page can show a chain and resume link without loading the game engine. Play routes load on demand.
5. **Simulate.** [PlayPage](../app/src/pages/PlayPage.tsx) plays one mode in one place, as its address says ([playPaths.ts](../app/src/lib/playPaths.ts)). [decks.ts](../app/src/lib/decks.ts) selects regional species and orders links consistently across pack combinations. [deal.ts](../app/src/lib/deal.ts) deals a board. [game.ts](../app/src/lib/game.ts) creates the initial state, applies moves and ends the turn, without React. Each subject of the rules has [its own file](#where-the-rules-are). [Game.tsx](../app/src/components/game/Game.tsx) renders the result and uses a `Shelf` supplied by the page to read and save moves. Campaigns reuse this component.

If a species appears in Explore but is missing from Play, check the deck's species list, region, saved rules and chapter restrictions before changing the catalog.

## What survives a reload

Browser storage holds user data. The [service worker](../app/service-worker.js) caches resources for offline use. Rebuilding the packs cannot restore a player's records.

| State | Owner and lifetime |
|---|---|
| Settings and enabled regions | [Preferences](../app/src/stores/userPreferences.tsx) and the pack store persist choices. Pack contents load from the build. |
| Life List | [Life List store](../app/src/stores/lifeList.ts) persists entries and sightings. [Settings](../app/src/pages/SettingsPage.tsx) exports and replaces those collections independently of games. |
| Daily and practice | [gameStorage.ts](../app/src/lib/gameStorage.ts) scopes progress to the day and moves to the seed. Best scores are stored separately. |
| Long games | Each place has separate slots for standard play and Let them come (`placeId/wild`). Restart keeps the deal and starting help. Starting another game replaces the slot. |
| Map | Current moves and retained world state determine open streams and corridors. Opened places are kept by region (`readOpen`), and a save without them keeps every place. Undo can reverse an active game's work. Lessons persist by region. |
| Achievements | [recordStore.ts](../app/src/lib/recordStore.ts) keeps high scores and firsts. Starting a patch or the map over leaves them. Only Settings clears them. It must not import `game.ts`. What earns them is in `records.ts`. |
| Campaign | `CampaignSave` holds its own per-place games, mission progress, choices and undo boundary. Keep step and choice IDs stable and append events to `EVENT_IDS` in [campaign-events.ts](../pack-tools/lib/campaign-events.ts). |

The story campaign uses a separate storage key from the older trial. Version 2 starts a new story and keeps the version 1 save untouched, with a notice. Each new patch snapshots knowledge from the replayed earlier patches; its replay code includes the campaign ID and snapshot. An unreadable current save blocks play rather than being overwritten. Its `story` campaigns and `campaign_only` decks are exposed separately from ordinary place indexes; the map offers only the next unfinished patch. No story deck is published yet.

[World resets](../app/src/lib/gameStorage.ts) remove only `/wild` games. A regional reset filters retained connections and visits by the pack’s place IDs. It overrides legacy shared lessons with an empty regional list. Other regions inherit the original lessons until they write their own. The world reset also covers disabled packs. A standalone game keeps its moves and starting help. Its slot records `countedFrom` so pre-reset moves cannot silently restore cleared connections. A regional restart advances only that region’s score history.

### Archive boundaries

The [audit](audit.md) calls for separating the old world map without deleting it before [task 164](tasks.md#164-take-the-old-world-away):

- [App](../app/src/App.tsx) routes `/play/world` to the map and its patches to `PlayPage` in `wild` mode; `/play/map` and `/play/reef` are older entry points. [Play paths](../app/src/lib/playPaths.ts) also supply links to the map.
- [MapPage](../app/src/pages/MapPage.tsx) reads map progress and connections. [PlayPage](../app/src/pages/PlayPage.tsx) shares daily and long-game setup with `wild`, including map openings, world difficulty, neighboring help, connections and `/wild` save slots. A saved board is reconstructed with its saved rules and help.
- [Game](../app/src/components/game/Game.tsx) is shared with the campaign. Pages supply its archive-world reader and, for map games, lesson persistence; the reader runs on each game render so moves and undo see current connections. Replay and the older campaign retain their existing world display, while the story campaign has no archive inputs.
- [gameStorage](../app/src/lib/gameStorage.ts) combines retained world history with contributions from `/wild` games, and owns world resets and regional transfer alongside other saves. [Settings](../app/src/pages/SettingsPage.tsx) exposes world difficulty and map options. These paths need their own replay and storage checks before any later removal.

Isolate one boundary at a time. Keep keys, place IDs, saved help, moves and rules unchanged; do not infer that shared long-game or campaign code is archive-only.

See [Life List behavior](life-list.md) for badge calculations, viewing and backup limitations.

### Renaming a species

Keep the old ID in the taxon's `aliases`. [useCurrentLifeListIds](../app/src/hooks/useCurrentLifeListIds.ts) applies the alias index to entries and sightings, including after a restore. [lifeListUtils.ts](../app/src/lib/lifeListUtils.ts) resolves collisions and derives familiarity from sighting history. Test a backup containing both IDs and verify repeated resolution preserves the sightings. Check saved game moves separately. Life List migration only updates Life List records.

## Long games and replay versions

For the turn sequence and a worked short code, see the [simulation walkthrough](simulation.md).

A long save contains the seed, ordered moves, rules version and any starting help. The place and mode select the slot. The board and intermediate states are reconstructed.

The transition to rules 24 retired older games and codes. Any older saves still on a device are kept, but cannot replay; startup must not clear them or their map progress. [rules.ts](../app/src/lib/rules.ts) keeps `OLDEST_RULES` fixed at 24. Only increase `LONG_RULES`. Never repeat the reset. The daily patch keeps its own storage and simulation. Its exported codes carry the current version too.

1. Check the saved version with `playable`. New games use `LONG_RULES`. Preserve the entire seed, including the `slow-` prefix for slower games, the level after it (`long-hard-…`, [level.ts](../app/src/lib/level.ts)) and optional start suffix such as `~flood`. Existing start IDs and their definitions must remain stable.
2. Rebuild with `longGameIn` or `wildGameIn` and the original `saved.help`. Pass the saved rules to the dealer in either mode. Recomputing help from today's map can change the opening board.
3. [timelineOf](../app/src/lib/timeline.ts) applies each move and keeps intermediate states in memory for undo, redo and replay. If a move is invalid it returns `null`. Daily, long and world games refuse to play over a failed save. On confirmation, the original storage bytes are copied to a `-recovery-` local-storage key before starting over; a failed copy prevents replacement. A valid replay can also drift if a changed rule produces different populations or cards.

### Changing a deal or rule

| Change | Preserve earlier games |
|---|---|
| Prices, dealing or simulation outcomes | Increment `LONG_RULES` when behavior changes. Branch on the saved board version and retain the previous behavior. Storage key suffixes are independent of rules versions. |
| Species added to a deck | Version the deal and filter new species out of earlier deals before selecting cards. |
| Interaction added, removed or changed | Review all affected decks. Preserve previous link definitions and order for saved versions in the dealer. Add a tested versioned data path when first needed. |
| Display or action discovery | Keep presentation separate from move legality. For example, the map tree hides buttons while `priceOf` still accepts historical moves. |

From rules 38, an unblocked flood removes vulnerable plants added this turn or starting End with one cover. Other vulnerable plants lose half their cover at impact, rounded up, after growth and feeding. A single remaining unit at impact is lost. Flood-tolerant plants, living banks and spill thresholds work as before. Daily games and saves through rules 37 keep full removal.

Rules 31 introduce gradual meadow-plant losses and crowding. Rules 32 allow exact story beat goals and track weed-free and quiet turns only on story boards. Rules 35 ensure the dry creek deals its available water-dependent species. Rules 36 stop newly arriving weeds from resetting story goal counters. Rules 37 deal the first story creek's bank mix in its opening chapter. The reserved wood ladder remains above `LONG_RULES`; its longer steps must not be enabled for existing saves.

For example, if a link changes strength in version N, hide the current link for versions through N−1 and restore its earlier strength. A version bump alone cannot reconstruct old data.

### Verify compatibility

For the one-time rules 23 to 24 comparison, give `npx tsx app/sim/audit/parity.ts` the path to a separate checkout of `316f545` with dependencies installed. It uses each revision’s own packs. The old care bot supplies the same moves to both. Compare the deal, starting state, every turn and points for 48 games per land and mode, then compare daily puzzles across 30 dates.

- Before editing, capture a representative old seed, rules, help and moves. Record opening cards and the resulting state. [decks.test.ts](../app/src/lib/__tests__/decks.test.ts) checks independence from other enabled packs.
- Rebuild from those inputs after the change. Assert the same deal, a non-null timeline and matching outcomes. Test a fresh game for the new behavior. Cover both modes when shared logic changes.
- Run `npm --prefix app test -- decks.test.ts patches.test.ts chapters.test.ts campaign.test.ts` for focused coverage, then `npm run check` from the root. For UI changes run `npm run e2e:local` as well.
- For a player report, [debugLog.ts](../app/src/lib/debugLog.ts) parses full details with `codeIn`. A short code parsed by `shortCodeIn` requires dealing the board again.

## Code reference

Paths below are relative to the repository root or to `app/src/` for frontend modules. See [game design](game-design.md) for the reasoning behind the rules.

### Data and Explore

| Task | Where to work |
|---|---|
| Add a data field or vocabulary term | Start with `pack-tools/lib/schema.ts` or `pack-tools/lib/vocabulary.ts`. The app imports inferred types. Keep species content in the catalog or a pack. |
| Display a region or language | Use `occurrencesOf` and `viewInRegion` in `lib/occurrences.ts`. Write French content in English and French. `localize.ts` resolves `TextSchema` during indexing. Components receive strings. |
| Describe a dependency | `pack-tools/lib/interactions.ts` defines verbs and categories. Use `wordsOf` to include life stages and what is eaten. Review `impact.ts` and `planting.ts` when changing direction, strength or fulfillment. |
| Change home or search | `HomePage.tsx` uses `lib/chainOfDay.ts` and `lib/resume.ts`. Keep `game.ts` out of this route. `SpeciesPage.tsx` owns search URL state. `lib/filterSections.ts` drives both filter interfaces. |

### Build a Patch

| Concern | Implementation and regression checks |
|---|---|
| Daily difficulty | `buildPuzzle` retries thin or easy deals. The page tries several side by side in workers (`findPuzzle.ts`) and picks the same one. Preserve casual play with `board.isCalm`, `breedsAt` and `DAILY_CLOSES_EVERY`. Check `casualDaily.balance.test.ts` and `gameVariety.test.ts` after changing scores or the interaction graph. |
| Population | `birthsOf`, `roomFor` and `feed` govern growth and consumption. `isUnhunted` checks outbreaks. Invasive plants can be pulled. Predators only slow pests marked `only_slowed` in newer long games. |
| Chapters | `chapters.ts` sets place-specific goals through `landJob` and `goalsNow`. `Chapter.brings` holds back species. Simulation loops must handle `isOver` at chapter boundaries and continue with `goOn`. Check every land with `chapters.test.ts`. |
| Cards and arrivals | `answersFor` keeps solutions available. `risksOf` and `firstToLeave` handle vulnerable animals. In Let them come, `board.animalsCome` restricts cards to plants and `nearbyOf`, `lackOf` and `settle` govern arrivals. `settling.ts` is view only: which animals are ready, here or raising young. Deck neighbors use `comersOf` and sourced `arrives` data. |
| Map | Pack `paths`, `lines` and deck `map_spot` feed `MapPage.tsx`. Deck `on_map` gives a place with several lands one name and one start there, read by `mapPlaces.ts`. Older games keep their land and show it in the name. A deck with `life_of` borrows the species of another (`fillDecks` in `bundle.ts`) and is only on the map. A path with `is_past` is there for older games alone. Deck `waits_for` says what opens a place, and `opening.ts` checks it. `patches.ts` computes starting help with `helpFrom` and `withRiver`. A ladder (`ladder` on a path's `opens`) brings only the kinds listed for it, and the stream stays blocked. `once_opened` keeps a stream that new games no longer offer, so that old ones replay. Opening streams, sharing nursery stock and creating corridors benefit future games. Only Let them come does this. Long games since rules 21 stand alone (`ALONE_SINCE` in `gameStorage.ts`, `board.standsAlone`), while older ones still count. |
| Actions and views | Add move descriptions to `actions.ts`. `tree.ts` and `Land.tsx` control visibility. `ahead.ts` orders cards for display. `Views.tsx` uses `turns.ts` for history. |

`riverMaps.ts` groups Pennsylvania places for the Pennypack and Delaware views. Their stable map IDs are URL query parameters; the old regional map remains available. Progress, opening, lessons, reset and LPMap2 transfer still use the full region, including paths between the two views.

The tools catalogue reads the action registry and learning tree; `toolCatalog.ts` supplies place context and links to existing real-life lessons. Keep its entries complete when adding an action. Campaign availability comes from the playable story and its decks in the enabled packs.

For player-facing rules, update [How to play](../app/src/pages/HowToPlayPage.tsx) alongside [game design](game-design.md).

### Where the rules are

All in `app/src/lib`. `game.ts` holds `startGame`, `play`, `endTurn` and the cards. A rule lives with its subject:

| File | What it decides |
|---|---|
| `board.ts`, `numbers.ts` | Types of a game, and the numbers that several files share |
| `deal.ts`, `puzzle.ts` | The deal, what each animal needs, the best game and the daily patch |
| `ground.ts`, `needs.ts`, `population.ts` | What suits the ground, what leaves with what, food, room, hunters and births |
| `arrivals.ts`, `nextWish.ts` | Who comes by itself, the next wish and the cards that answer it |
| `invaders.ts`, `herd.ts`, `trouble.ts` | Invaders and pests, deer, and floods, blights and the like |
| `land.ts`, `landSteps.ts`, `waterBudget.ts` | Mowing, trees, shade and ponds, and how water moves |
| `nursery.ts`, `prices.ts`, `score.ts` | Nursery and seeds, what a move costs, links and points |

Import from the file that has the function. `game.ts` passes nothing on, and only `import type` may go in a circle.

### Decks and regional data

Pennsylvania decks live in `pack-tools/packs/0-base.json`. The Élorn deck lives in `1-france.json`. Planned places have state `idea`. Decks require `published` or `development`. [Place visibility](../app/src/hooks/usePlaces.ts) filters navigation, paths and progress while preserving saves. A development deck needs a `missing` note and stays out of new daily games. Replay uses the full dataset.

**In real life** (`/real`, `RealLifePage`) gathers what is true: `real` on a deck or planned place (facts and links, each fact found on a linked page) and every topic of `lessons.ts`. Set `real.fictional` for an invented place whose sources describe analogues, so links do not call it a real site. Link to it with `realPlace` and `realTopic` from `realLife.ts` wherever a player may want to know more. Put new sources there, not in the text of a screen. `topicsOf` picks a species' topics from its traits.

| Deck | Distinctive rules |
|---|---|
| `pennypack` | Chapter two depends on creek banks, the forest floor or meadow invaders. |
| `tinicum` | Marsh habitat with midges supporting fish. |
| `beaver_pond` | `water.ts` tracks water from meadow to pond. Dam breaks, beavers, building and draining alter the level. |
| `meadow` | `land.ts` tracks woody succession. Voles and mowing slow it. See [types of land](land-types.md). |
| `backyard_wood` | `land.ts` tracks canopy gaps. `begins_with` supplies the opening community. |
| `elorn` | `makes_hedge` plants protect species needing `clean_gravel` from runoff. |

Check [restoration research](knowledge/README.md) and [place proposals](places.md) before adding scenarios. A guide's `familiarity` describes how recognizable species are to players. It is independent of a player's Life List tier.

### Experiments

- `preferences.betaSlow` offers slower new long games. [slow.ts](../app/src/lib/slow.ts) limits additions and delays plant maturity. Use `grownOf(state)` for available food and habitat, and the whole patch when deciding whether existing animals stay.
- `preferences.betaCampaign` enables `/play/story`. Pack `campaigns` supply missions, `lib/campaign.ts` handles progression and `lib/events.ts` applies effects between visits as moves.

## Commands for daily work

- `npm run check` runs the checks side by side and shows the output only of what failed. When nothing but documents changed since `main`, it leaves the app and data to GitHub. Tests that judge how hard daily patches are (`*.balance.test.ts`) also run there. `-- --all` runs everything
- `npm run task -- done <number> <pull request> "<short name>"` moves a finished task, and `task -- next` gives the next free number
- `npm run sheets` renews the [list of places](sheets/README.md)
- `npm run parity` plays the same deals and moves on `main` and here, in every place, in about a minute and a half. `-- <place>` or `-- daily` for a part, `--from <commit>` for another start, `--any` for random moves. Run it after a change to rules, places or links
- `npm run audit:ways` compares eight ways to play on the same deals in every place, in under a minute. `-- <place>` for one
- `npm run audit:trails` plays a whole map in eight orders, to see whether the order matters
- `npm run audit:goals` tries starts and goals for daily patches
- `npm run audit:waits` tries places that cannot be finished without a neighbor
- `npm run audit:known` tries games without the trained group or the nursery, and compares rules 24 and 25, before and after native plants could smother weeds
- `npm run picture -- <address> <file>` takes a picture of a page of the built app as a phone shows it. `--place <place>` chooses the place of the daily patch (one of the pack that is on from the start), `--full` takes the whole page, `--width 360` a narrower phone, and `--development` shows and opens places in development
- `npm run ship -- <pull request>`, for the reviewer, waits for the checks and merges the commit that passed

## Regional map codes

[Map transfer](../app/src/lib/mapCode.ts) stores one LPMap2 JSON line after a readable summary. It keeps regional history separately from current wild games so undoing a stream move still works. Each game uses the short replay format including original help and rules. Preview validates the region and replays every patch before confirmation. The limits are 100,000 characters and 3,000 moves per patch. A new format needs a new prefix. Other regions share the world difficulty, so a conflicting import is refused. Restart and import refuse unreadable map or long-game collections, including regional lessons and openings they would replace, rather than overwriting them. Undo lasts until leaving the map.
