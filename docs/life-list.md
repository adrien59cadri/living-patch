# How My Life List works

A sighting records something a person observed. A game arrival never creates a sighting. The guide's regional `familiarity` helps deal recognizable species in Play. Your personal tier comes from your own sightings.

## From a sighting to a tier

[SpeciesCard](../app/src/components/SpeciesCard.tsx) opens [SightingModal](../app/src/components/SightingModal.tsx). The [store](../app/src/stores/lifeList.ts) assigns a sighting ID and creation timestamp. The record includes a species ID and observation date. The form accepts location, notes, weather and time of day. A separate entry summarizes each species. Its first date starts with the first record entered. Adding an earlier observation later increments the count without recomputing that field.

[Badge logic](../app/src/lib/lifeListUtils.ts) uses the observation date, not the creation time. Each badge is worth one step and can be earned once.

| Badge | Requirement |
|---|---|
| Seen | At least one sighting |
| Recurring | At least two distinct month numbers |
| Long-term | At least two calendar years |
| Wide-ranging | At least two distinct recorded habitat types. Missing habitat contributes nothing. |

One through four badges give **Noticed**, **Familiar**, **Know It Well** and **Steward**. A species without observations has no tier. The stored entry starts at `noticed`. Use the [derived tier](../app/src/hooks/useLifeList.ts) for display because the entry's tier field can lag behind.

Choose an optional habitat when logging a sighting. Habitats for that species appear first. Location text does not count. Under Recent sightings, expand Add habitat or Edit habitat to update an observation immediately. Choose Unspecified to clear it. Older sightings still count toward the other badges.

For example, in a backup with habitats, a woodland visit in May 2025 earns Seen. Another in May 2026 adds Long-term, giving Familiar. A meadow record in June 2026 adds both Recurring and Wide-ranging, giving Steward. Repeated visits in the same month, year and habitat increase the sighting count without adding badges.

## Storage and restore

[My Life List](../app/src/pages/LifeListPage.tsx) offers All, By Tier, Calendar and Stats. Entries and sightings persist under `living-patch-life-list-v1` in browser local storage. The enabled catalog provides names and photos. Disabling a pack can hide species details without deleting the observation records.

[Settings](../app/src/pages/SettingsPage.tsx) exports version 1 JSON with `entries`, `sightings`, `exportedAt` and `version`. The file may contain private locations and notes. Use synthetic records for tests. Back up the current list before restoring. Confirmation replaces both collections. The file excludes games and preferences.

Import checks the two arrays and basic string fields. It does not verify every date, reconcile counts or enforce the version number. [Alias resolution](../app/src/hooks/useCurrentLifeListIds.ts) runs again when entries or the alias index change. When old and new IDs collide, it merges counts, keeps the earliest recorded first date and latest update, and rewrites all associated sightings. It does not deduplicate separate sightings.

## Checks

- Run `npm --prefix app test -- lifeList.test.ts` for store behavior. Check the example above, missing habitat and a backdated observation when changing tiers or dates.
- For an ID change, restore a synthetic backup with both IDs. Load the relevant guide, check one combined entry and all observations, then reload to confirm counts remain stable.
- After a build run `npm --prefix app run test:e2e -- life-list.spec.ts`. For import changes also check malformed JSON, cancellation and confirmed replacement with a disposable browser profile.
