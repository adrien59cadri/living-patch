---
name: new-place
description: Use when building a researched LivingPatch place into the game, from its place sheet to a playable, tested patch on the map. Use map-design and project-research before this.
---

# Build a place

New places go in the [campaign or Skirmish](../../../docs/story-campaign.md). The old world map is an archive: skip step 2.

Start from its [place sheet](../../../docs/sheets/README.md) and its task. Examples: Upper Pennypack and the oyster reef. `deck:inspect` shows a deck.

**1. The deck**, in its [pack](../../../docs/implementation.md). Fields and their meaning are in `pack-tools/lib/schema.ts`.
- `state: development`, with `missing` in plain words. Take its idea out of `planned`
- `species`, or `life_of` when it shares another deck's list. New species follow [species research](../species-research/SKILL.md)
- `lands`: one land. `starts` with a source for each: the two ways to begin, `on_map.start` for the map
- `real`: facts that a linked page states. Say in `about` what is invented
- `research`: step and link to the sheet

**2. On the map**
- `map_spot` next to its river, `paths` with what crosses, `waits_for` with what opens it. Check that no order of play gets stuck (`opening.test.ts`)
- Never change what opens or links an older place so that an opened place closes

**3. What it teaches**
- One new thing at most, or a known one used differently. Its special feature goes in `features.ts`
- Its own goals in `chapters.ts` (`landJob`, `goalsNow`), so that it plays unlike its neighbor
- A new rule needs [saved-game care](../../../docs/implementation.md#long-games-and-replay-versions) and its lines in game design and How to play

**4. Prove it**
- Old games: `npm run parity`. Add the place to `decks.test.ts`, `starts.test.ts` and `fixedGames.json`; keep every older entry
- Balance: the [simulation audit](../simulation-audit/SKILL.md) with both starts, against its nearest neighbor. Report turns to each chapter, losses, wins, and what a player who only plants reaches
- Looks: `npm run picture` of the map and the place at 360 pixels, with `--development`. A browser test opens it from the map
- `npm run check`, then `npm run test:e2e`

**5. Hand it in** as one pull request for the place. New species with their links, or a new rule, go first in their own when they are large. List what is left over.

Research that is missing does not stop a place when it says so. A made-up fact does.
