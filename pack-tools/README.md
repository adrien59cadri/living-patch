# LivingPatch data

The data behind the app, and the tools that check it.

## How it fits together

- **The catalogue** is written once: every species (`taxa.json`) and every link between them (`interactions.json`).
- **A guide** is a list of the species of one region. It says only what differs there: status, keystone role, a different description.
- **A deck** is the species and dangers of one game, chosen from one guide.
- A story campaign deck can name its available `campaign_tools` and explain deliberately omitted tools. Other game modes ignore this list.
- A story campaign uses `story: true` and only decks marked `campaign_only: true`. Those decks stay out of Skirmish, the archive and ordinary place lists. Do not publish a story deck until cross-patch knowledge and its starting snapshots are implemented.
- From rules 32 a story step may set `replace_goals: true` to use its exact goals instead of the ordinary chapter goals. `next` names a future place without making it playable.
- **A pack** is what people download: any number of guides and decks. Packs never change each other's data.

| Path | What it holds |
|---|---|
| `taxa.json` | What each species is, and how it usually lives: names, form, diet, photo, habitat, season, behavior, life stages |
| `interactions.json` | Every link, and the `regions` it is recorded in |
| `packs/*.json` | Guides and decks |
| `lib/vocabulary.ts` | Every word the data may use (regions, habitats, forms, diets, seasons, behaviors), with its label |
| `lib/interactions.ts` | The interaction verbs and what each one means |
| `lib/schema.ts` | The only definition of the data format. Types for the app and tools are inferred from it |
| `lib/dataset.ts` | Loads everything and runs the checks a schema can't express |
| `lib/bundle.ts` | Joins a pack with the catalogue into the file the app downloads |

| Pack | Guide | Deck | Notes |
|---|---|---|---|
| `0-base.json` | `northeast_pa`, shown as "Eastern Pennsylvania" | `pennypack` | Always on. Fills the Plant page |
| `1-france.json` | `france` | | Turned on in Settings |
| `2-florida.json` | `florida` | | Draft, not published |
| `3-maryland-to-maine.json` | `maryland_to_maine` | | Turned on in Settings |

Each region has one guide, so everyone who has it sees the same. Regions are plain names: the app does not know
that two of them overlap, and does not need to.

Regional plant records may include `soil` (dry, moist, wet), `shade` (the existing light vocabulary), and
`root_depth` (shallow, medium, deep). Each recorded field includes its own source and exact supporting quote.
These are broad descriptions, not measured depth thresholds or new game rules. Omit an unsupported field: missing
means unknown, and existing game behavior remains the default. Do not copy root-depth labels between regions.

## Words

Use a word that is already in `lib/vocabulary.ts` if it fits. Add one only when three species need it, or when it
changes a filter or the game. The validator refuses any other word, and says which one replaces an old one.

- **A habitat is land you could point to on a map.** A log, a flower or leaf litter is not one. `edge` marks those that only exist where two kinds of land meet, such as a forest edge.
- `lands` on a habitat says which kinds of land in the game it counts as.
- **Say a thing once.** What it eats is `diet`, when it is here is `season`, invasive is `status`, whom it needs is an interaction. None of these is a `behavior`.
- To rename a word, move the old one to `formerly`. Links that use it keep working.

## Commands

From the repo root:

```bash
npm run pack:validate                    # check all data
npm run test:data                        # tests for the tools
npm run fetch-images -- --only-missing   # fill in photos from Wikipedia
npm run fetch-images -- --credits --check # review credits for existing photos
npm run fix-broken-images -- --check      # report missing and broken photos
npm run fetch-conservation-status -- --only-missing
npm run fetch-names -- --lang fr          # fill in French names
npm run check:online                     # does the data still agree with its sources?
npm run data:suggest -- eltontraits --deck meadow  # review diet leads; never edits data
npm run data:suggest -- hosts --deck meadow --file /path/to/hosts.csv
npm run data:suggest -- pennsylvania --deck meadow
```

`data:suggest` currently reads EltonTraits 1.0 bird and mammal tables. It downloads the two data files and their
reference lists to the ignored `pack-tools/.cache/data-suggest/eltontraits/` directory, or accepts `--file <path>`
for one local bird or mammal table with its original `BirdFuncDatSources.txt` or `MamFuncDatSources.txt` alongside.
Omit `--deck` to consider all decks. JSON output records file checksums and modification dates, dataset version and
license, matches and unmatched names. With a single file, the other animal class is reported as unavailable, not
absent. Redirect output to a file outside git for review; `npm run --silent data:suggest -- ...` omits npm's banner.
The short synonym list is limited to names checked against GBIF. Original references are dataset citations, not
verified quotations. Missing or interpolated source information and certainty remain visible.

Food percentages are broad, global estimates, not measured local diets or species-to-species interactions. "Agrees"
means an explicit local diet label matches the category; "missing here" means that exact label is not explicit, not
that the animal cannot eat it. For example, "insectivore" alone does not establish a general invertebrate diet.
EltonTraits groups nectar with pollen and plant exudates, seeds with spores, and carrion with refuse; none identifies
a particular food within that group. D1 and D2 diet values are genus or family interpolations, not species records.
Counts are distinct food species in the deck, including members of targeted groups, and
sort animals with fewer recorded foods first. No new links are inferred. An absent diet record is not evidence that
the animal does not eat that food. Review every lead independently before any data change.

For HOSTS, supply an NHM CSV using `--file`, or put it at
`pack-tools/.cache/data-suggest/hosts/hosts.csv`. The museum website refused the scripted request, so the command
does not download it. If `hosts-manifest.json` is alongside the file, the output includes its query DOI and export
date; otherwise both are reported as not supplied. CC0 is reported in the task but was not stated in the supplied
files. The export does not identify original studies; no record is a verified link. It retains location, lab-rearing
flag, subspecies and record ID for review.

An exact plant already used by the caterpillar in the deck agrees; an exact plant in the deck with no recorded
larval link is a proposed new link; an exact plant outside the deck is missing here. Genus- and family-only records
are uncertain, not claims about every species in that group. A group-targeted existing link counts when the named
plant belongs to that group. Unknown scientific names are not automatically treated as synonyms.
For EltonTraits, `agrees` means a local diet label overlaps the dataset's food category; `missing here` means no
matching diet label was found, not that the food is absent or that a contradiction is proven.

For Pennsylvania's plant list, `pennsylvania` downloads the published checklist to the ignored cache or reads it
with `--file`. The checklist's license and release version are not stated; output records its checksum and the 2023
FSUS taxonomic standard, not a claimed release date. Results compare scientific names and nativity separately.
Only exact names and explicit equivalent concepts are matched conclusively; narrower, broader and starred
nativity records need review. The checklist covers the entire state: native there does not establish a native range
at a particular patch. Its page describes a synthesis, not a source for each individual record.

### Checking the data

`pack:validate` needs no network and runs on every pull request. As well as the format, it stops a link without a
source and a plant that eats, and warns when a link and a `diet` disagree.

`check:online` compares the data with the outside world, and changes nothing. Name one or more parts to run only those:

| Part | Asks | Wrong when | To look at when |
|---|---|---|---|
| `quotes` | the cited pages and PDFs | a quote is not there word for word, or the page is gone | the site shuts out scripts |
| `names` | GBIF | a bird turns out to be a frog | the name is unknown, misspelt or has changed |
| `ranges` | iNaturalist | | no confirmed record in the region |
| `status` | Wikipedia | the IUCN rating differs | no IUCN rating there |

After adding links, `npm run check:online -- quotes --changed main` checks only the new ones. Pages are kept for 30
days in `pack-tools/.cache`; `--fresh` reads them again. PDFs need `pdftotext` (the poppler-utils package). GitHub runs
all of it once a month, and from the Actions tab (Check data online). A name on which we knowingly differ from GBIF
goes in `NAMES_LOOKED_AT` (`lib/online-check.ts`), with the reason.

**What no script can tell:** whether the quote really supports the claim, and whether the verb and strength fit.
Read those yourself.

### Fetching and repairing data

The four fetch and repair commands accept `--check` to report without changing `taxa.json` or writing their cache;
`check:online --check` also avoids writing its page cache. `--fresh` asks again instead of reading cached answers.
`--delay <ms>` sets the delay between species or image checks; `--max <count>` limits species in the three
`fetch-*` commands. `--only-missing` skips filled fields in those commands. `fetch-names` requires `--lang`;
`fetch-conservation-status --overwrite` includes existing statuses. `fetch-images --fix-authors` targets missing
or placeholder authors.

Summaries distinguish found, not found and could not ask; for the fetch and repair commands an
unavailable request gives a nonzero exit status. `check:online` only reports a page that refuses scripts, and fails
when something is wrong or a check could not finish. `--strict` makes it fail on either.
`fix-broken-images` replaces an existing image only after its address answers 404 or 410, never after a refusal
or timeout. In write mode, completed changes are saved after every ten updates and at the end, using an atomic
file replacement; an interrupted run may lose up to nine updates. `--check` writes no checkpoints.

The commands share a request client that identifies the bot, spaces requests by site, retries busy responses and
keeps successful GET answers in `pack-tools/.cache/requests` for 30 days. It does not cache refusals, blocked
pages, authenticated requests or image HEAD checks. Wikipedia asks scripts to say who runs them, so put a web page
or an address first: `WIKIMEDIA_CONTACT=https://… npm run fetch-images -- --only-missing`. Shared cloud servers
are refused more often than a home connection.

Photo authors, licenses, file pages and any explicit attribution come from the Commons API. `--credits` checks
the current files in batches of up to 50 without selecting replacement photos; it reports rate-limit waits.
Public-domain and CC0 photos do not need a license link. `--fix-authors` limits checks to missing or placeholder
authors. Incomplete credits, unknown licenses and GFDL-only images are listed for a person, not filled by guessing.
`fix-broken-images` remains separate: it tests existing URLs and only proposes a replacement after a confirmed
404 or 410, whereas finding photos and checking credits are different operations.

### Data and photo credits

For imported data, list the dataset IDs in `datasets` at the top of `taxa.json` or `interactions.json`, or under a pack's `metadata`. Add each source once in [credits.ts](lib/credits.ts). Record its authors, version, source URL, what we took and what we changed. Check the [license rules](../docs/licenses.md) before adding a license link to the accepted list. The validator checks these declarations. It cannot detect the origin of pasted facts.

The Credits page uses the same list offline. The PhyloPic entries use image IDs as versioned source links. We checked the [image API](https://api.phylopic.org/) on 2 January 2027 and used its attribution where present, otherwise the contributor. Other shapes are local drawings. The tests check every imported shape and every catalog photo. Keep evidence links on individual facts. Files used only to suggest research leads are outside the app.

See [photo coverage and licensing](../docs/licenses.md#our-photos-today) for the January 2027 count.

`npm run build` runs the same validation and stops if anything is wrong. The app never sees bad data. It also
prints each pack's gzip size and warns, without failing, above 400 KB.

## Two languages

Any text people read (`common_name`, `short_name`, `functional_description`, `keystone_description`, life stages, `notes` of links, relations and groups) can be plain English, or both languages:

```json
"functional_description": { "en": "Small songbird of hedges.", "fr": "Petit passereau des haies." }
```

Write new texts for France in both. The reader picks one in Settings; a text without French is shown in English. The languages are in `LANGUAGES` (`lib/vocabulary.ts`). `app/src/data/localize.ts` picks the text once, when packs are joined, so the rest of the app only ever sees plain strings. Quotes stay in the language of their source.

## Adding a species

1. Look for it in `taxa.json`. If it is missing, add it, with how it usually lives:

   ```json
   {
     "id": "bird_hermit-thrush",
     "common_name": "Hermit Thrush",
     "latin_name": "Catharus guttatus",
     "form": "songbird",
     "functional_description": "Ground-foraging thrush of cool woods.",
     "habitat": ["forest"],
     "active_months": [{ "from": 4, "to": 10 }]
   }
   ```

   Months are numbers. `{ "from": 11, "to": 2 }` runs over New Year.

2. Add its ID to `species` in the region's guide. Often that is all: `{ "id": "bird_hermit-thrush" }`. Add a field only where it differs there:

   ```json
   { "id": "bird_hermit-thrush", "season": ["winter"], "familiarity": "discovery" }
   ```

   `status` is `i` (invasive), `nb` (native bully) or `nnna` (non-native, not aggressive). Leave it out for natives.

Three optional fields are used by the Build a Patch game:

- `short_name` (taxon): an everyday name, such as "Inchworm" for the fall cankerworm.
- `nest_boxes` (taxon): the source that says it takes nest boxes, for species that nest in holes they can't dig. Not for woodpeckers.
- `outbreaks` (taxon): the source that says this animal sometimes multiplies until it strips plants. In the game it runs wild when nothing hunts it.
- `only_slowed` (taxon): for a pest, the source that says what eats it can't stop it alone. In long games each kind that eats it makes it spread less often.
- `familiarity` (guide): `familiar` if most people there know it, `discovery` if few do. Leave it out for the rest. This is a judgement, so correct it freely.
- `deer_damage` (guide): the source that says deer damage this plant badly. Pennsylvania's come from Rutgers bulletin E271: the species, or its whole genus ("sp."), is rated C or D there. Black cherry is left out although "Prunus sp." is rated D, because in Pennsylvania forests it is what grows back under heavy browsing.
- `light` (taxon): for plants, the light it grows well in: `sun`, `part_shade`, `dappled`, `shade`. All from the [NC State plant database](https://plants.ces.ncsu.edu/), which is written for gardens in North Carolina. Leave it out when a plant is not there.
- `opens` (path): the stream between two places is blocked until the player opens it. `to` is the place that gains, `brings` the fish, each with `arrives` by stream. They need not be in its deck.
- `begins_with` (deck): what is in the patch from the start, and which weeds. An animal is left out unless the rest of that list feeds it.
- `builds_dams` (taxon): the beaver. Enough of them wet the ground in the long game.
- `wetland_rating` (guide): for plants, from OBL (nearly always in wetlands) to UPL (nearly never), from the National Wetland Plant List for that region. Leave it out when a plant is not rated.

To rename an ID, put the old one in the taxon's `aliases`. Links and life lists that use it keep working.

## Adding an interaction

Add it to `interactions.json`, or add your region to `regions` if the link is already there.

```json
{
  "verb": "eats_fruit",
  "source": "bird_cedar-waxwing",
  "targets": ["plant_hackberry"],
  "regions": ["northeast_pa", "maryland_to_maine"],
  "strength": "incidental",
  "notes": "Waxwings eat the small dark berries.",
  "confidence": "documented",
  "evidence": [
    {
      "title": "Celtis occidentalis",
      "url": "https://en.wikipedia.org/wiki/Celtis_occidentalis",
      "quote": "The small berries, hackberries, are eaten by a number of birds, including robins and cedar waxwings, and mammals."
    }
  ]
}
```

- Read it as a sentence: *source* verb *target*. The species that acts or benefits is always the source.
- `regions`: where it holds. Both species must be in the guide of each. Keep `notes` true for all of them.
- The academic category (mutualism, predation, …) comes from the verb. Don't write it.
- `fulfillment: "any"` means one of several targets is enough. `"all"` means every one is needed.
- `takes`: what is eaten, when it is not the whole: `["eggs", "goslings"]` with `eats`, `["bark", "twigs"]` with `eats_plant`. The app then says "eats eggs and goslings of". Add it whenever the source says so. Leave it out when adults are taken too.
- `by`: only when the young do it and the adults don't, such as `"tadpole"`.
- `strength`: `critical` (can't live here without it), `important`, or `incidental`.
- `confidence` and `evidence` go together. Use `documented` when the source names both species, and `inferred`
  when it only supports the claim more broadly ("owls", "Asteraceae").
- **No source? Leave the link out.** The build stops on a link without one. Never invent one.

| Category | Verbs |
|---|---|
| Mutualism | `pollinates`, `spreads_seeds_of`, `trades_nutrients_with` |
| Herbivory | `eats_plant`, `eats_seeds`, `eats_fruit`, `sips_nectar`, `drinks_sap`, `raises_young_on` |
| Commensalism | `nests_in`, `uses_home_made_by`, `uses_habitat_made_by`, `shelters_in`, `forages_on`, `decomposes`, `associates_with` |
| Predation | `eats` |
| Parasitism | `parasitizes` |
| Competition | `competes_with` |
| Amensalism | `suppresses` |

"What if it disappeared?" and "What should I plant?" are worked out from these entries, so direction and strength matter.

## Adding a deck

A deck is a place to play. Add it to `decks` in the pack that has its guide, following `pennypack` in `0-base.json`:

- Set `state` to `development` and give a one-line `missing` description until the player approves `published`. Unplayable ideas go in `planned` with `state: "idea"`.

- `species`: those recorded at that place, with how the list was made (`about`), its `source`, and when it was `checked`.
- `lands`: the kinds of land, which take turns by day, and the `setbacks` that take turns on each.
- `grazer`: the animal that multiplies and eats the plants, such as the white-tailed deer.

What else can go wrong is worked out from the guide: an invasive plant is a danger when `suppresses` links say which
plants it harms. An invasive insect with `suppresses` links to trees is a pest, and the animals with `eats` links to it are
the answer. Only add `suppresses` where a source says the plant is killed or crowded out, not just fed on. Costs, timing and points are the same for every deck, in the app. A deck needs roughly 90 species with
two links each to make good games. Run the checks in `app/src/lib/__tests__/gameVariety.test.ts` on it before publishing.

## Adding a pack

Add a file to `packs/` with `metadata`, `guides` and `decks`, following `0-base.json`. Use `"status": "draft"` until it is
ready: drafts are validated, but left out of the app unless it is built with `INCLUDE_DRAFTS=true`.

In a guide, `relations` is for undirected groupings (`members`), such as an ecological guild.
