---
name: species-research
description: Use to find or verify species, local occurrence and ecological relationships for LivingPatch guides, decks and scenarios. Use ecological-data for implementing records and species-catalog for UI work.
---

# Research a species for play

Start with the place, habitat and gameplay question. Check [coverage](../../../docs/knowledge/coverage.md) and the deck for missing food, hosts or shelter. Prioritize candidates connecting residents. Keep research separate from pack edits unless requested.

For leads, run `npm run data:suggest -- <eltontraits|hosts|pennsylvania> --deck <id>`; keep version, checksum, reference and uncertainty. Verify local use and original sources. EltonTraits may interpolate; HOSTS omits studies. Pennsylvania nativity is statewide.

1. **Resolve identity.** Run the [pack inspectors](../../../docs/implementation.md#inspect-source-packs) for names, synonyms, IDs, aliases and deck gaps. Check relationships both ways, including groups. Reuse records across regions.
2. **Verify place.** Check names against a taxonomic authority. Prefer local surveys, agency inventories and verified observations. Record locality, date, habitat, native status and uncertainty. Separate historical, stocked, captive or planned returns from current wild populations. A regional record supports consideration for the guide; a starting resident needs site-scale evidence. An empty search cannot establish absence.
3. **Verify each relationship.** Open the primary study or authoritative species account. Save a direct link, locator and short exact supporting passage. Read the claim as actor → [verb](../../../pack-tools/README.md#adding-an-interaction) → target. Record life stage, part taken, geography and alternatives. Mark both species named as documented and broader evidence as inferred only when defensible. Judge dependency strength separately. A flower visit alone cannot establish pollination. Omit unverifiable links. Follow the [license rules](../../../docs/licenses.md).
4. **Test the fit.** Identify food and critical providers actually available in the deck, who benefits, and what could disappear if the species leaves. Flag missing providers or mechanics. Check the [simulation guide](../../../docs/simulation.md) before promising a gameplay effect.

## Return a decision per candidate

| Taxon and ID | Place and dated occurrence source | Recommendation and reason | Missing evidence |
|---|---|---|---|
| Scientific name, existing ID or new | Site, habitat, status, link | Reuse, guide only, deck, restoration goal or defer | What would change the decision |

Under each candidate list proposed links with direction, strength, confidence and cited evidence. For example, [Pennypack brook trout](../../../docs/knowledge/README.md#pennypack-creek) illustrates why a regional fish might be a restoration goal.

For requested edits follow [ecological-data](../ecological-data/SKILL.md) and [pack conventions](../../../pack-tools/PACK-CONTEXT.md). Report affected decks, validation and unresolved gaps. Keep interaction evidence in the pack once implemented.
