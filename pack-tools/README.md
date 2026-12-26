# LivingPatch data

The data behind the app, and the tools that check it.

## Files

| Path | What it holds |
|---|---|
| `taxa.json` | Every species, once: names, Latin name, form, diet, photo, IUCN status |
| `packs/*.json`, `packs/*.toon` | One region each: which species occur there, and how they interact |
| `lib/schema.ts` | The only definition of the data format. Types for the app and tools are inferred from it |
| `lib/interactions.ts` | The interaction verbs and what each one means |
| `lib/dataset.ts` | Loads everything and runs the checks a schema can't express |

| Pack | Region | Notes |
|---|---|---|
| `0-base.json` | `northeast_pa` | Always on. Fills the Plant page |
| `1-france.toon` | `france` | Turned on in Settings |
| `2-florida.toon` | `florida` | Draft, not published |
| `3-maryland-to-maine.json` | `maryland_to_maine` | Coastal states from Maryland to Maine. Turned on in Settings |

A species found in two regions is one entry in `taxa.json` and one occurrence in each pack. Anything that
differs by place (status, habitat, season, keystone role, description) belongs to the occurrence.

## Commands

From the repo root:

```bash
npm run pack:validate                    # check all data
npm run test:data                        # tests for the tools
npm run fetch-images -- --only-missing   # fill in photos from Wikipedia
npm run fetch-conservation-status -- --only-missing
npm run fetch-names                      # fill in names
```

`npm run build` runs the same validation and stops if anything is wrong. The app never sees bad data.

## Adding a species

1. Look for it in `taxa.json`. If it is missing, add it:

   ```json
   {
     "id": "bird_hermit-thrush",
     "common_name": "Hermit Thrush",
     "latin_name": "Catharus guttatus",
     "form": "songbird"
   }
   ```

2. Add an occurrence to the region's pack:

   ```json
   {
     "taxon_id": "bird_hermit-thrush",
     "region": "northeast_pa",
     "habitat": ["forest"],
     "functional_description": "Ground-foraging thrush of cool woods."
   }
   ```

   `status` is `i` (invasive), `nb` (native bully) or `nnna` (non-native, not aggressive). Leave it out for natives.

Three optional fields are used by the Build a Patch game:

- `short_name` (taxon): an everyday name, such as "Inchworm" for the fall cankerworm.
- `familiarity` (occurrence): `familiar` if most people here know it, `discovery` if few do. Leave it out for the rest. This is a judgement, so correct it freely.
- `deer_damage` (occurrence): the source that says deer damage this plant badly. Pennsylvania's come from Rutgers bulletin E271: the species, or its whole genus ("sp."), is rated C or D there. Black cherry is left out although "Prunus sp." is rated D, because in Pennsylvania forests it is what grows back under heavy browsing.

To rename an ID, put the old one in the taxon's `aliases`. Links and life lists that use it keep working.

## Adding an interaction

```json
{
  "verb": "eats_fruit",
  "source": "bird_cedar-waxwing",
  "targets": ["plant_hackberry"],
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
- The academic category (mutualism, predation, …) comes from the verb. Don't write it.
- `fulfillment: "any"` means one of several targets is enough. `"all"` means every one is needed.
- `source_stage` / `target_stage`: only when the claim is about one life stage. Use the name of a stage listed under that species' `life_stages`, such as `"Larva"`.
- `strength`: `critical` (can't live here without it), `important`, or `incidental`.
- `confidence` and `evidence` go together. Use `documented` when the source names both species, and `inferred`
  when it only supports the claim more broadly ("owls", "Asteraceae").
- **No source? Leave both out.** The app says "No source recorded yet". Never invent one.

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

## Adding a place

A place is somewhere the game can be set. Add it to `places` in its region's pack, following `pennypack` in `0-base.json`:
the species recorded there, how the list was made (`about`), its `source`, and when it was `checked`.

## Adding a pack

Add a file to `packs/` with `metadata` and `data` (`occurrences`, `taxonomic_groups`, `interactions`, `relations`, `places`),
following `0-base.json`. Use `"status": "draft"` until it is ready: drafts are validated, but left out of the app
unless it is built with `INCLUDE_DRAFTS=true`.

`relations` is for undirected groupings (`members`), such as an ecological guild.
