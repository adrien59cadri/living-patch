# LivingPatch – shared repository instructions

Claude is the primary agent. Codex, Copilot and other assistants should use this file and the existing project docs. Keep shared rules here once. Do not create parallel agent instruction files or copy guidance between tools.

## Minimize tokens and model calls

- Start with the diff and a targeted search. Read only the relevant sections. Query large JSON files with a tool and return just the matching records or counts.
- Use existing commands for validation, formatting, data extraction and tests. Batch independent lookups and summarize results. Inspect detailed logs only where needed.
- Automate repetitive, deterministic work in scripts. Extend an existing script when possible. Keep one-off helpers temporary and commit reusable automation with the tools it serves.
- Reserve model calls for judgment, such as deciding whether a source supports a claim. Reuse verified findings across a batch. Never skip source review or required checks to save tokens.

## Before changing the project

- For data work, follow [pack instructions](pack-tools/.instructions.md). Preserve species IDs and aliases so links and saved sightings survive renames.
- For game rules, read [game design](docs/game-design.md). Saved games replay moves. Check whether a data or rule change alters old deals or outcomes and preserve prior behavior using the versioning guidance below. Update the design and [How to play](app/src/pages/HowToPlayPage.tsx) with rule changes.
- Run focused checks while working and `npm run check` from the root before pushing. Browser tests run separately with `npm run test:e2e` after a build.

## Project Overview

**LivingPatch** is an ecological literacy tool for NE Pennsylvania species. It provides an interactive, filterable database of local wildlife with rich relationships: symbiosis, habitat, keystones, conservation status, and ecological status (native/bully/invasive/non-native).

**Repository:** `adrien59cadri/living-patch`

### Stack
- **Frontend:** React 18 + Vite, TailwindCSS, Router, Zustand
- **Backend:** Static data packs (JSON, bundled)
- **Data tools:** TypeScript CLI for scraping Wikipedia (images, conservation status)
- **Architecture:** One species list plus one pack per region, validated together at build time

---

## Data model (v3) — read this first

This replaces what older sections below say about `species`, `symbiosis`, `type`, `data.interactions` and `pack-tools/types.ts`.
Full guide: `pack-tools/README.md`.

- **`pack-tools/lib/schema.ts` is the only definition of the data.** Types are inferred from it; the app imports them. Never redeclare them.
- **`pack-tools/lib/vocabulary.ts` holds every word the data may use** (regions, habitats, forms, diets, seasons, behaviors, keystone types), once, with its label and the old words it replaces. App labels, filters and game lands come from it. Read its rules before adding a word.
- **Catalogue**, written once: species in `pack-tools/taxa.json` (with how they usually live), links in `pack-tools/interactions.json` (with the `regions` they hold in). Renamed IDs go in `aliases`, so links and life lists keep working.
- **Guide** (`guides` in a pack): the species of one region, by ID, with only what differs there (status, keystone role, familiarity, a different description). One guide per region. Regions are plain names: no nesting or overlap logic.
- **Deck** (`decks` in a pack): the species, lands, setbacks and grazer of one game, chosen from one guide in the same pack.
- `pack-tools/lib/bundle.ts` joins these into what the app downloads, where a guide entry becomes a full **Occurrence**. Tests use the same code through `app/src/test/realData.ts`.
- **Two languages**: a text people read is plain English or `{ en, fr }` (`TextSchema`). `localize.ts` picks one when `buildIndexes` joins the packs (`preferences.speciesLanguage`), so components get plain strings: never read `.en` or `.fr` in one. Write texts for France in both. The app's own words are still English only. `docs/places-france.md` has the plan for the French places.
- **All species data belongs in the catalogue or a pack**, never in `app/src`. The app holds only rules, descriptions of words, and drawings.
- Regions: `northeast_pa` (shown as "Eastern Pennsylvania", always on), `maryland_to_maine` and `france` (turned on in Settings), `florida` (draft).
- **Interaction**: `source` *verb* `targets`. Verbs live in `pack-tools/lib/interactions.ts`; the category (mutualism, herbivory, …) is derived, never stored. `takes` says what is eaten when it is not the whole (eggs, bark), and `by` that only the young do it. Always put a link in words with `wordsOf`, so a crow "eats eggs and goslings of" a goose, not "eats" it.
- **Evidence**: `confidence` (`documented` | `inferred`) and `evidence` go together. Every link needs a source, or the build stops: leave the link out if there is none. Never invent a citation or a quote. After adding links, run `npm run check:online -- quotes --changed main`: it looks for each quote on its page. The other parts (`names`, `ranges`, `status`) are in `pack-tools/README.md`.
- `buildIndexes` (`app/src/data/index.ts`) joins packs: a species in two regions is one `Species` with several `occurrences`. Use `occurrencesOf` / `viewInRegion` (`app/src/lib/occurrences.ts`) for anything regional.
- `/` is the home page (`HomePage.tsx`): a food chain of the day (`lib/chainOfDay.ts`, from the links), then Explore and Play, picking up the player's last game (`lib/resume.ts`). It must not import `game.ts`, which only loads with the game. The species list is at `/species` (`SpeciesPage.tsx`); old `/?habitat=…` links are sent there.
- `app/src/lib/filterSections.ts` drives both the chip bar and the filter panel. Add filters there once.
- `impact.ts` and `planting.ts` depend on verb direction, `strength` and `fulfillment`.
- `app/src/lib/game.ts` (rules, no React), `PlayPage.tsx` and `components/game/` are the Build a Patch game. `buildPuzzle` deals again when a puzzle is too thin or too easy; if you change points, check that planning still beats random play. Its puzzles are generated from the interactions, so data changes change the daily patch. Species with many links in a patch are its "pillars"; `is_keystone` lowers how many they need. Every species has a number (`count`) and breeds each turn (`birthsOf`, `roomFor`). Invaders come from `suppresses` links: an invasive plant smothers and is pulled out; an invasive animal is a pest (`Invader.pest`), held back only by what eats it. Animals use up what they eat (`feed`); a species with `outbreaks` runs wild when nothing here hunts it (`isUnhunted`). `state.long` / `board.isLong` is the long game: no last turn, wishes that follow each other, `setbackOf` and `nextArrival` instead of `board.setback` and `arrives`. `lib/ahead.ts` is view only: the order the cards are shown in, and what the "What could come" panel lists. A nursery raises the scarcest plant unless a `raise` move picked one (`long.raises`, `raisedNext`). `Views.tsx` holds the other ways to see the patch (land, graphs, story); `lib/turns.ts` replays the game for them. "Copy full details" in the game log ends in a replay code: `codeIn` (`lib/debugLog.ts`) reads it from a pasted log, to play a reported game again; `shortCodeIn` reads the one-line "Short code", which needs the board dealt again. `board.rules` is the version of the rules a long game began with: saved games are replayed from their moves, so give any change to dealing or prices in a long game a new `LONG_RULES` number and keep the old behaviour for older games. Since rules 3 a long game has chapters: `isOver` is true at the end of the first (`long.stood`) until a `goOn` move, so a loop that plays a long game must handle that. The pond (`pond` move, `board.pondLife`) comes after it. Since rules 4 species with `nest_boxes` stop at `HOLES_HOLD` until the player puts up a `box` (`board.takesBox`, `long.boxes`). Since rules 5 a dam (`dam` move, `isWet`, `board.wetLife`) wets the ground: `builds_dams` marks the beaver, and `wetland_rating` in a guide says which plants gain (OBL, FACW) or lose room (FACU, UPL). **Changing a Northeast PA link** (adding, dropping, or its verb, targets, strength or fulfillment) changes how games are dealt, and would wipe saved long games: raise `LONG_RULES` and record the old links in the deck's `old_links` (rules 6 did this). Since rules 7 chapters have goals (`lib/chapters.ts`: `board.chapters`, `goalsNow`, `state.long.chapter`, `isDone`): `isOver` is true at the end of each until `goOn`, `Chapter.brings` holds species back until then, and `standsAt` is only for older games. Since rules 8 there are four, also in "Let them come" (`hands_off` counts from `long.lastHelp`, which every move but `end` and `goOn` sets). Since rules 9 (`isLasting`) long games offer nature's way first and what is bought lasts: no brush wall, `protect` stays (`long.protected`), the player's dam holds, one beaver mends, `hunts_fawns` species halve deer breeding, and `MIX_KINDS` plant kinds halve a blight. Keep new actions to that principle (`docs/game-design.md`). **Adding a species to a deck** changes dealing too: since rules 10 list it in the deck's `added` with a new `LONG_RULES` number, and older games are dealt without it. No goal may ask for more than was dealt; `chapters.test.ts` plays every land through. Since rules 11 a deck can have `neighbors`: their species (`board.comers`) come over by themselves in long games (`comersOf`), are never cards, and each needs `arrives` with a source in `taxa.json`. Since rules 12 `answersFor` keeps an answer to each problem among the next cards (a hunter of what runs wild, a beaver, beaver food). Since rules 13 a `dry_year` can come (`long_setbacks` on a deck's land, long games only): `dryTurn` lowers and refills the water, and only plants standing in water grow. A long game can start with help from another patch of the player (`board.help`, `lib/patches.ts`, `paths` in the pack; `MapPage.tsx` draws them from `lines` and each deck's `map_spot`): always pass a saved game's `help` to `longGameIn`, or its replay differs. The `meadow` deck is on land `old_field`: `state.woody` (0 open to 3 young woods) and `growth.ts` decide what can live there, and voles (`eats_seedlings`) and mowing hold the trees back. Since rules 14 some plants wait for chapters 2 and 3 (`laterPlants`, `holdsPlants`), plants of damp ground are at home on a pond's edge (`hasEdge`), and chapter 4 is 5 quiet turns. Since rules 15 an animal can come without its usual food or home, but is at risk (`board.soft`, `risksOf`, `firstToLeave`; not in "Let them come"), a plant is always on offer while any are left, and a field deals `FIELD_PLANTS` grasses and wildflowers. `old_links` is a list: add an entry for each change of links. Since rules 17 there are more hawks, owls and snakes. Since rules 18 a pest with `only_slowed` (the ash borer) is slowed by what eats it and never driven out, in long games. Since rules 19 chapter 2 in the Pennypack valley is about the trouble of its land (`landJob` in `chapters.ts`: creek banks, bare forest floor, invaders in the meadow). Name chapters, goals and stories after what is wrong in that place: water comes back only where it is missing. Daily patches are calm (`board.isCalm`, `breedsAt`, `DAILY_CLOSES_EVERY`): keep them casual, `casualDaily.test.ts` checks it. World actions: `open` (a blocked stream, `opens` on a path; `openedStreams` in `gameStorage.ts`) and `share` (the nursery) help later games elsewhere, through `board.help.brought` and `.stock` (`withRiver`, `helpFrom` in `patches.ts`). They change nothing in the patch that pays. `corridor` (a `road` on a path, `madeCorridors`, way `land`) lets those with `arrives` by `land` walk over. `lib/actions.ts` describes every action once, for the info behind the tiles (the rules stay in `priceOf`); add a new move there. Streams and corridors are only offered to places in `playedPlaces()`. `lib/tree.ts` says what must be learned in a patch before each is offered: it only hides buttons (`Land.tsx`), never touches `priceOf`, so replays stay the same. Since rules 16 Tinicum has midges, so fish can live there. The `backyard_wood` deck is on land `shady_woods`: `state.light` (0 deep shade to 2 sunny gaps) and `light.ts` decide what can live there from each plant's `light`; `girdle`, `fell` and `gap_plan` open it, the crowns close it, and `begins_with` in the deck says what is there at the start. `board.animalsCome` is "Let them come" (`wildGameIn`), the way the map is played: cards are only plants, and `nearbyOf` / `lackOf` / `settle` bring animals in. A deck's `starts` are other ways a long game can begin (a flood, too many deer): the start is part of the seed (`~flood`, `startOf` in `decks.ts`), gives chapter 1 a goal of its own, and must not change once players have it. `HowToPlayPage.tsx` (`/play/how`) explains the rules with numbers taken from `game.ts`; update it with any rule change. Read `docs/game-design.md` before changing a rule, and update it in the same commit. The game is set in the Pennypack Creek valley: the `pennypack` deck in `0-base.json` lists which species it may use. The `tinicum` deck is a marsh in the same region (land `marsh`). The `beaver_pond` deck starts behind a dam: `state.water` (0 meadow to 3 pond) and `water.ts` decide what can live there, and the `dam_break` setback, beavers and the `dam` / `drain` moves change it. The `elorn` deck in `1-france.json` is on land `hedgerows` (Brittany): `makes_hedge` plants (`HEDGE_KINDS`, `isHeldByPlants`) stop the `runoff` setback, which drives out species with `clean_gravel`, and a drought there. The map shows one region at a time, and `planned` in a pack lists places that are not a game yet. A deck's `name`, `near` and `about` can be in two languages. `docs/places.md` lists other places, and what would make one worth a game. `familiarity` in a guide says which species players know, so a deck is mostly familiar; mark little-known new species `discovery`. `short_name` on a taxon is its everyday name in the game, and `deer_damage` marks plants deer damage badly. `holds_banks` marks trees and shrubs that make a living bank against floods. `gameVariety.test.ts` plays four months of puzzles to check they stay varied.
- The slower pace (`lib/slow.ts`, `board.isSlow`) is a trial behind `preferences.betaSlow`, for new long games. It is part of the seed (`slow-…`, not `long-…`), so it needs no rules number until players have saved games worth keeping. What animals live on is `grownOf(state)`, not `state.patch`; whether they stay goes by the whole patch.
- The campaign (`campaigns` in a pack, `lib/campaign.ts`, `/play/campaign`) is a trial behind `preferences.betaCampaign`. Its missions go on with the same patches, kept in `CampaignSave` and not with the long games. `events` (`lib/events.ts`, `EVENT_IDS`) are what happened between visits, played as `event` moves. Never rename the ID of a step or choice, and add events only at the end. `components/game/Game.tsx` is the game itself, used by `PlayPage` and `CampaignPage`.
- `docs/knowledge/` holds graded studies and official reports on restoration, where they disagree, and what they mean for the game. Check it before adding a scenario, and add new sources there as links.

---

## Feature: Ecological Status Taxonomy (June 5, 2026)

### What was implemented

Refactored `invasive?: boolean` field to `status?: EcologicalStatus` enum capturing the full four-category ecological taxonomy:
- **N (Native, default)** — undefined status; species evolved in region, no action needed
- **NB (Native Bully)** — `'nb'`; native species spreading aggressively, outcompeting other natives
- **NNNA (Non-Native Non-Aggressive)** — `'nnna'`; introduced by humans but not spreading, low ecological threat
- **I (Invasive)** — `'i'`; non-native AND spreading aggressively/causing ecological damage

Eight invasive species updated from `invasive: true` to `status: 'i'` in the `0-base` pack (northeast_pa):
1. Japanese honeysuckle, porcelainberry, oriental bittersweet (vines)
2. Canada thistle, garlic mustard, common periwinkle (wildflowers)
3. Multiflora rose, Japanese wineberry (shrubs)

Each species includes full ecological context in `functional_description` (e.g., "smothers native shrubs", "allelopathic to mycorrhizal fungi").

### Key Files

#### Data Model
- **`app/src/types/index.ts`** — `EcologicalStatus` type alias + `status?: EcologicalStatus` field on `Species`
- **`pack-tools/lib/schema.ts`** — Zod schema with `status: z.enum(['nb', 'nnna', 'i']).optional()`

#### Data
- **`pack-tools/packs/0-base.json`** — 8 species updated to `"status": "i"` (total 120 species, 45+ taxonomic groups)

#### Design & Labels
- **`app/src/lib/designTokens.ts`** — `ECOLOGICAL_STATUS_LABELS`, `ECOLOGICAL_STATUS_COLORS`, `ECOLOGICAL_STATUS_DESCRIPTIONS` mappings
- **`app/src/lib/labels.ts`** — `ecologicalStatusLabel()` and `ecologicalStatusDescription()` helpers

#### Filters
- **`app/src/lib/filters.ts`** — `ecological_statuses: string[]` in `FilterState`; filter logic for status matching

#### UI Components
- **`app/src/components/EcologicalStatusBadge.tsx`** — styled pill badge (red/amber/sky) per status
- **`app/src/components/EcologicalStatusSection.tsx`** — Learn page section (expandable, I→NB→NNNA, shows species per status)
- **`app/src/components/TagRow.tsx`** — shows badge on detail page with filter link (`?ecological_status=`)
- **`app/src/components/FilterPanel.tsx`** — ecological status checkboxes (desktop)
- **`app/src/components/QuickFilterBar.tsx`** — ecological status chips (mobile-friendly)
- **`app/src/pages/SpeciesPage.tsx`** — URL sync for `ecological_status` param
- **`app/src/pages/LearnPage.tsx`** — renders new `EcologicalStatusSection`

### Data Model Design
```ts
export type EcologicalStatus = 'nb' | 'nnna' | 'i';

interface Species {
  id: string;
  common_name: CommonName;
  latin_name?: string | null;
  form: string;                      // vine, wildflower, shrub, etc.
  region: string;                    // northeast_pa, france, etc.
  status?: EcologicalStatus;         // 'nb', 'nnna', or 'i'; default undefined = native
  functional_description: string;    // ecological impact narrative
  // ... other fields
}
```

**Key insight**: Status is regional by design. The same species (e.g., porcelainberry) appears with `status: 'i'` in the PA pack but not in a hypothetical East Asia pack. No merge conflicts; each pack's truth is its own. Future: add native species with `status: 'nb'` (Salix spp., some Cornus spp.) and non-native localized species with `status: 'nnna'` (e.g., forget-me-not cultivars).

### UI Features
- **Badges**: Red (invasive), Amber (native bully), Sky blue (non-native non-aggressive); clickable on detail page links to filtered list
- **Learn Page**: New `EcologicalStatusSection` with expandable rows per status, definitions, and example species
- **Filters**: Checkboxes + chips in FilterPanel/QuickFilterBar; URL param sync with `ecological_status=i,nb,nnna`
- **Color Scheme**: Matching conservation status pattern (badge + background colors)

### Code Conventions
- Pack JSON stores `status: "i"|"nb"|"nnna"` only (omit if undefined = native)
- UI checks `species.status === 'i'` (or uses defensive `status?.includes()`)
- Type alias `EcologicalStatus` enforces valid enum values at compile-time
- Each species is a full `Species` record (reuses existing schema; status is just one more optional field)

---

## Feature: IUCN Conservation Status

### What was implemented
The **Endangered Species Roadmap** adds IUCN Red List status to every species. Status codes (LC, NT, VU, EN, CR, EW, EX, DD) are:
1. **Scraped from Wikipedia** infoboxes via a new `fetch-conservation-status` CLI tool
2. **Stored in pack JSON** as shorthand codes only (e.g., `"conservation_status": "CR"`)
3. **Displayed on the UI** as badges on species tiles and detail cards
4. **Filterable** in the list view (FilterPanel + QuickFilterBar)
5. **Documented** in a new Learn page section with definitions and example species

### Key Files

#### Data Model
- **`app/src/types/index.ts`** — `ConservationStatus` type + `conservation_status?` field on `Species`

#### Scraper & CLI
- **`pack-tools/lib/wikipedia-scraper.ts`** — `extractConservationStatus(html)` + `scrapeConservationStatus(latin, common)`
- **`pack-tools/cli/fetch-conservation-status.ts`** — CLI tool with `--only-missing`, `--overwrite`, `--delay`, `--max` flags
- **`pack-tools/package.json`** — npm script `fetch-conservation-status`

#### Design & Labels
- **`app/src/lib/designTokens.ts`** — `CONSERVATION_STATUS_COLORS`, `ICONS`, `LABELS` + `getConservationStatusLabel()`
- **`app/src/lib/labels.ts`** — `conservationStatusLabel()` helper

#### Taxonomy
- **`app/src/lib/taxonomies/conservation.ts`** — `CONSERVATION_DEFINITIONS` (descriptions per tier) + `CONSERVATION_ORDERED` (sort key EX→DD)
- **`app/src/lib/taxonomies/index.ts`** — re-exports

#### Filters
- **`app/src/lib/filters.ts`** — `conservation_statuses: string[]` in `FilterState`; filter logic; options sorted by threat

#### UI Components
- **`app/src/components/ConservationBadge.tsx`** — styled pill badge per tier
- **`app/src/components/ConservationStatusSection.tsx`** — Learn page section (expandable, EX→DD, shows species)
- **`app/src/components/SpeciesTile.tsx`** — shows badge for EX/EW/CR/EN/VU/DD (omits NT/LC)
- **`app/src/components/TagRow.tsx`** — shows badge on detail page with filter link
- **`app/src/components/FilterPanel.tsx`** — conservation status checkboxes (desktop)
- **`app/src/components/QuickFilterBar.tsx`** — conservation status chips (mobile-friendly)
- **`app/src/pages/SpeciesPage.tsx`** — URL sync for conservation_status param
- **`app/src/pages/LearnPage.tsx`** — fifth section for conservation status

### Data Pipeline
```bash
# Fetch images from Wikipedia (existing)
npm run fetch-images -- --only-missing

# NEW: Fetch conservation status from Wikipedia infoboxes
npm run fetch-conservation-status -- --only-missing

# taxa.json now contains both image.url and conservation_status
# UI displays them automatically
```

### Code Conventions

#### Type naming
- Conservation status codes are always uppercase: `'LC'`, `'CR'`, `'VU'`, etc.
- The `ConservationStatus` union type enforces valid codes at compile-time.

#### Labels vs codes
- **Pack JSON stores codes only** (e.g., `"LC"`) — never full text like `"Least Concern"`
- **Full labels are resolved at render time** via `CONSERVATION_STATUS_LABELS` map
- This keeps packs compact and unambiguous

#### UI thresholds
- Badges shown on tiles only for **threatened/notable** tiers: `EX`, `EW`, `CR`, `EN`, `VU`, `DD`
- `NT` and `LC` are omitted to reduce visual clutter (but still filterable and visible on detail pages)

---

## Project Structure

```
living-patch/
├── app/                           # React frontend
│   ├── src/
│   │   ├── components/            # React UI components
│   │   ├── pages/                 # Page-level components (routing)
│   │   ├── lib/
│   │   │   ├── filters.ts         # Filter state & logic
│   │   │   ├── labels.ts          # Human-readable labels
│   │   │   ├── designTokens.ts    # Colors, icons, CSS variables
│   │   │   └── taxonomies/        # Form, habitat, keystone, conservation
│   │   ├── hooks/                 # Custom React hooks (useDataset, useLifeList, etc.)
│   │   ├── stores/                # Zustand state (packs, user prefs)
│   │   ├── types/                 # TypeScript definitions
│   │   └── data/                  # Dataset indexing
│   └── public/packs/              # Bundled JSON packs (generated)
│
├── pack-tools/                    # CLI data tools
│   ├── cli/
│   │   ├── fetch-images.ts        # Scrape Wikipedia for images
│   │   ├── fetch-conservation-status.ts  # Scrape Wikipedia for IUCN status
│   │   └── ...                    # Other CLIs (validate, merge, etc.)
│   ├── lib/
│   │   ├── wikipedia-scraper.ts   # Cheerio-based HTML parsing
│   │   ├── schema.ts              # The data format; all types come from here
│   │   └── interactions.ts        # Relationship verbs
│   │   ├── vocabulary.ts          # Every word the data may use
│   ├── taxa.json                  # Every species, once
│   ├── interactions.json          # Every link, once
│   └── packs/                     # Guides (one per region) and decks
│
├── build-dataset.js               # Merge packs into public/packs/
├── package.json
├── docs/roadmap.md                # Planned features
├── docs/archive/                  # Finished plans and old notes. Do not follow these
└── CLAUDE.md                      # This file

```

---

## Relationship Data Conventions

### Two shapes

| Where | Schema | Shape | Use for |
|---|---|---|---|
| `interactions.json` | `InteractionSchema` | `verb` + `source` + `targets[]` + `regions[]` + `fulfillment?` + `source_stage?` / `target_stage?` | Directional ecological interactions |
| `relations` in a guide | `RelationSchema` | `members[]` | Undirected groupings (taxonomic, ecological guild) |

### source / target convention

**`source` = the species that benefits or acts. `targets` = the species being depended on or acted upon.**

This applies across all categories:
- **herbivory**: source = the animal, target = the plant
- **commensalism**: source = beneficiary (uses habitat/structure), target = provider (unaffected)
- **predation**: source = predator, target = prey
- **parasitism**: source = parasite/dependent, target = host/victim
- **mutualism**: source = primary actor (e.g., pollinator), target = plant
- **competition**: source = the challenger, target = the established species

❌ Wrong: `{ source: "bird_pileated-woodpecker", targets: ["bird_american-kestrel"] }` — woodpecker doesn't benefit  
✅ Right: `{ source: "bird_american-kestrel", targets: ["bird_pileated-woodpecker"] }` — kestrel benefits from cavity

### fulfillment: "any" — one-of-N providers

When a species can satisfy its dependency from **any one** of multiple providers, use a single entry with multiple targets and `fulfillment: "any"`:

```json
{
  "verb": "uses_home_made_by",
  "source": "bird_american-kestrel",
  "targets": ["bird_pileated-woodpecker", "bird_northern-flicker"],
  "fulfillment": "any",
  "strength": "important",
  "notes": "..."
}
```

Do **not** create two separate entries. The `fulfillment: "any"` pattern correctly models "needs one of these". Use `fulfillment: "all"` only when all targets are simultaneously required (rare).

### Commensalism cavity-provider pattern

Several cavity-nesting species depend on either Pileated Woodpecker or Northern Flicker. All are modelled as `source → [pileated, flicker]` with `fulfillment: "any"`:
- `bird_american-kestrel`
- `bird_great-crested-flycatcher`
- `bird_white-breasted-nuthatch`

Single-provider dependencies (pileated only) follow the same direction convention:
- `bird_great-horned-owl`, `bird_wood-duck`, `mammal_flying-squirrel` → `[bird_pileated-woodpecker]`

---

## Development Workflow

### Running the app
```bash
npm run dev              # Start Vite dev server (app/)
npm run build            # Full build: merge packs + build app
npm run lint             # ESLint check (app/)
npm run test             # Run vitest (app/)
```

### Working with data
```bash
npm run pack:validate                      # Check all data
npm run fetch-images -- --only-missing     # Fill in photos in taxa.json
npm run fetch-images -- --fix-authors      # Re-fetch only placeholder/bad authors
npm run fetch-conservation-status -- --only-missing
npm run bundle:packs                       # Rebuild app/public/packs/
npm run test:data                          # Tests for the data tools
```

### Image author conventions
- `fetch-images` scraper: `source` = beneficiary, `target` = provider (same as symbiosis)
- Placeholder authors recognized: `"This file is lacking author information."`, `"Unknown"`, `"Photographer"`, `"No machine-readable author provided. X"` (strips prefix, keeps X)
- When author is a placeholder, scraper falls back to the **Source** field (e.g., `"U.S. Fish & Wildlife Service"`)
- Use `--fix-authors` flag to re-scrape only the 3 remaining `"Wikimedia Commons"` fallbacks if better data becomes available

### Typical changes
1. **Add a new species field** → update `pack-tools/lib/schema.ts` (taxon or guide); the types follow
2. **Add labels** → `app/src/lib/labels.ts` + `app/src/lib/designTokens.ts`
3. **Add filter** → `app/src/lib/filters.ts` + UI components
4. **Add Learn page section** → new component file + render in `LearnPage.tsx`

---

## Common Tasks

### Adding a new filter type
1. Add the field to `FilterState` and `EMPTY_FILTERS`, and handle it in `filterSpecies()` and `getFilterOptions()` (`app/src/lib/filters.ts`)
2. Add a section in `app/src/lib/filterSections.ts`; both filter UIs pick it up
3. Sync to URL params in `SpeciesPage.tsx`

### Updating Learn page sections
Follow the pattern of `KeystoneTypesSection.tsx`:
- Query `speciesById` to find matching species
- Render expandable rows with definitions
- Show example species with links

### Scraping new data from Wikipedia
1. Add `extract*()` function to `pack-tools/lib/wikipedia-scraper.ts`
2. Create new CLI in `pack-tools/cli/fetch-*.ts` (copy `fetch-images.ts` pattern)
3. Add npm script to `pack-tools/package.json`
4. Update pack type definitions

---

## Important Notes

### Data & Privacy
- All data is **static JSON**, bundled at build time
- No backend server or database
- User preferences (life list, favorites) stored in **browser localStorage**
- Wikipedia images linked directly to Wikimedia Commons (external URLs)

### Performance
- **Packs loaded lazily** via Zustand store
- Dataset is **memoized** in `useDataset()` hook
- Species indexed by ID for O(1) lookups

### Linting & Types
- TypeScript strict mode enabled
- ESLint enforces no unused vars, consistent imports
- Both `app/` and `pack-tools/` have separate tsconfig files

---

## Recent Changes

### Symbiosis Convention Audit + Author Scraper Fixes (June 7, 2026 — latest)
- **Branch:** `claude/indiana-bat-symbiosis-author-c4vxo`
- **Status:** ✓ Complete, PR #60 open
- **Changes:**
  - Indiana Bat: added 4 symbiosis entries (predation on moths/beetles, commensalism with pileated, competition with cave-sharing bats); fixed image author to `"U.S. Fish & Wildlife Service"`
  - Fixed 7 reversed commensalism entries (provider was listed as source; beneficiary should be source); 3 consolidated with `fulfillment: "any"` (kestrel, great crested flycatcher, white-breasted nuthatch all depend on pileated OR northern flicker)
  - `wikipedia-scraper.ts`: author placeholder detection (`"This file is lacking author information."`, `"Photographer"`, `"No machine-readable author provided. X"`); falls back to Source field; strips prefix for "No machine-readable" to recover username
  - `fetch-images.ts`: new `--fix-authors` flag re-fetches only species with placeholder/bad authors
  - 8 species author values corrected across pack (Velela, Mdf, MPF, Own work, FWS, etc.)
  - `SpeciesCard.tsx`: Wikipedia credit link moved to its own line below author text
  - CLAUDE.md: added **Relationship Data Conventions** section documenting source/target direction, fulfillment: "any", and two-array structure

### Image Credit Line + Test Infrastructure (June 6, 2026)
- **Branch:** `claude/wizardly-archimedes-BL71D`
- **Status:** ✓ Complete, pushed to origin
- **Changes:**
  - `image` object gains `source_url?: string` — Wikipedia page URL for the species
  - `app/src/components/SpeciesCard.tsx` — renders `Photo: [author] · Wikipedia ↗` under hero image; graceful fallback when missing
  - `pack-tools/lib/wikipedia-scraper.ts` — `scrapeSpeciesImage()` now returns `source_url`
  - `pack-tools/lib/schema.ts` — image URL validated as proper URL (`z.string().url()`); `source_url` added to schema
  - `pack-tools/packs/0-base.json` — **126 species backfilled** with `source_url`
  - `app/e2e/species-detail.spec.ts` — 3 new e2e tests for credit line (Photo: text, Wikipedia link href, target=_blank)
  - `pack-tools/__tests__/lib/wikipedia-scraper.test.ts` — mocking fixed (`vi.mock('node-fetch')`), all 28 pack-tools tests now pass
  - `pack-tools/__tests__/lib/rate-limiter.test.ts` — fake timer tests fixed using `vi.runAllTimersAsync()`
  - `.github/workflows/ci.yml` — added `pack-tools-tests` job; e2e now depends on both `ci` and `pack-tools-tests`

### PA Endangered & Threatened Species (June 6, 2026)
- **Commit:** `96c8cef` — "feat(data): add 11 PA endangered and threatened species with conservation status"
- **Status:** ✓ Complete
- Dataset expanded: **120 → 126 species** total (including later additions)
- Added 11 PA endangered/threatened: 6 birds (bittern, shrike, plover, owls, harrier), 5 mammals (bats, woodrat, water shrew)

### Ecological Status Taxonomy (June 5, 2026)
- **Commit:** `25111e0` — "feat(ecology): refactor invasive flag to full N/NB/NNNA/I taxonomy"
- **Status:** ✓ Complete
- Refactored `invasive?: boolean` → `status?: EcologicalStatus` (`'nb' | 'nnna' | 'i'`)
- 8 invasive species updated to `status: "i"`; full UI: badges, filters, Learn page section

### Conservation Status Implementation
- **Status:** ✓ Complete
- IUCN Red List codes scraped from Wikipedia, stored per species, displayed as badges and filterable

---

## Contact & Contributing

Repository: https://github.com/adrien59cadri/living-patch

For questions or issues, see GitHub issues or contact the maintainer.
