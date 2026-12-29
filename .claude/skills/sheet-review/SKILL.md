---
name: sheet-review
description: Use to review LivingPatch place sheets in docs/sheets, before marking a sheet pull request ready or before merging it. Use project-research to write them.
---

# Review place sheets

The writer does this before marking the pull request ready, the reviewer again before merging. Read only the sheets that changed.

## 1. Let the script look first

Run `npm run check:docs`. It finds missing [fields](../../../docs/maps.md#place-sheet), unknown source numbers and places on the map without their sheet.

## 2. Open the sources

- Open every source behind a **verdict**, a **number** or a **result**. Of the rest, open two for each place.
- Check that the page says it: same site, same species, same years, same unit.
- Keep planned work apart from done work, and done work apart from a measured result.
- A result from elsewhere is an example, never proof for this site.
- Links between places need a recorded journey, or water that really runs there.
- "Not found" is a good answer when it says where one looked.
- No quotes are needed. Say what the source found in your own words, with the link and the page or section. A short quote is fine, in its own language and word for word. Follow the [licenses](../../../docs/licenses.md). Never give the exact place of a rare species.

## 3. Ask what the place adds

- What does it ask that no other place asks, and how is it fixed in its own way? Compare with the [maps](../../../docs/maps.md#what-makes-a-good-map).
- Does each side of the choice give something up?
- Which river drains it, and is it in the [watershed table](../../../docs/maps.md#one-map-one-watershed)?
- Is a new rule needed, and is it the smallest one?

## 4. Decide

| Verdict | When |
|---|---|
| Ready | The choice and what changes the land have a source, and the species are mostly known |
| Missing something | Name the one or two gaps that matter |
| Drop it | It repeats another place, or its main rule has no source |

A gap that the sheet names does not hold back a merge. An unsupported claim does.

The sentence on the map (`research.says`) gives the same verdict in plain words, in each language of the region, without source numbers.

## 5. Report

In the pull request, one table: place, verdict, sources opened, what was corrected, what is still missing. Say which place to build first.
