# Audit before the story campaign

Reviewed against main at `d82e59c`. This is a snapshot, not permission to change rules or remove the archive. Sizes are estimates. Save risk describes the proposed work, not a claim that existing saves have already changed.

**Follow-up, December 2026.** The replay protection (1), campaign knowledge (2), separate story slot (3) and pricing cycle correction (4) have shipped; see [done tasks](tasks-done.md). The Skirmish guide is labelled (5); a campaign introduction is [task 172](tasks.md#172-new-players-start-in-the-campaign). The dry-creek and summary decisions (8) remain in tasks 169 and 166. The cited stale plan status (9) has been updated. The remaining checks are [pricing boundary](tasks.md#178-guard-the-action-pricing-boundary), [guide organization](tasks.md#177-put-the-modes-first-in-how-to-play), [archive isolation](tasks.md#180-separate-archive-inputs-from-the-game-screen) and [unused-code findings](tasks.md#179-inspect-unused-code-findings). The [archive inventory](implementation.md#archive-boundaries) is a starting point, not permission to remove it.

**Unused-code follow-up, December 2026 (task 179).** With project dependencies installed, `npm run check:unused` reports one unused export and no unused files, types or duplicates. Its configured entry points include the service worker, simulations and `game.ts` ([configuration](../app/knip.json)); the app and tests were also searched for the symbol.

- **Not dead code:** [`worldPlaces`](../app/src/lib/gameStorage.ts) is used inside its own module by map restart and region replacement. Removing the function would change archive storage behavior; map storage tests exercise these paths in `world.test.ts` and `mapCode.test.ts`.
- **Candidate:** no other file imports `worldPlaces`, so removing only its `export` appears safe. This is a true unused-export finding, not evidence that the implementation is unused. It is proposed separately as [task 181](tasks.md#181-unexport-the-internal-world-places-helper); no code is removed here.
- **False positives:** none identified for the export finding. The tool's result is limited to the configured entry points and cannot prove that unreported code is used.

At 360 px in a fresh, isolated browser, Play opened the six-step guide. Skipping it opened Today's patch; returning to Play showed Campaign (coming soon), Skirmish, Archive and the older trial. How to play began with the guide, then the goal and a long Ways to play section. This checks the current path, not whether a real player understands or enjoys it.

## Findings, most important first

### 1. An unreadable game can look like a new one

**Certain in code; frequency unknown.** [timeline.ts:17](../app/src/lib/timeline.ts#L17) rejects a move that no longer fits. For ordinary games [Game.tsx:82](../app/src/components/game/Game.tsx#L82) falls back to an empty timeline, and [Game.tsx:152](../app/src/components/game/Game.tsx#L152) saves a new move. A player could overwrite a saved game after a failed replay without being told. The older campaign explicitly checks first ([CampaignPage.tsx:74](../app/src/pages/CampaignPage.tsx#L74)).

**Do:** refuse to play over the failed save, explain the problem and retain the original for recovery; test a broken replay and a valid one. **Size:** medium. **Save risk:** high if handled incorrectly; preserve the bytes and all rules 24 onward.

### 2. Campaign knowledge is not carried or snapshotted yet

**Certain; already planned as task 139 part 2.** [game.ts:46](../app/src/lib/game.ts#L46) starts campaign knowledge empty, while [game.ts:196](../app/src/lib/game.ts#L196) learns from moves. A new patch starts from a seed, moves and rules ([campaign.ts:49](../app/src/lib/campaign.ts#L49)); it does not receive knowledge from earlier patches. This cannot yet meet the [first-use and replay decisions](story-campaign.md#the-technology-tree).

**Do:** save each new game's starting knowledge, carry learned work between patches, and test undo, revisiting and replay without deriving old starts from later knowledge. Do not ship an opted-in story deck first. **Size:** medium. **Save risk:** high; add a compatible path without changing existing games.

### 3. The old trial cannot hold a second campaign beside it

**Certain; already task 158.** [gameStorage.ts:223](../app/src/lib/gameStorage.ts#L223) has one campaign slot; [gameStorage.ts:289](../app/src/lib/gameStorage.ts#L289) reads by ID but writes to that same slot. [CampaignPage.tsx:203](../app/src/pages/CampaignPage.tsx#L203) chooses the first playable campaign. Reusing these unchanged for the story could hide or replace the trial.

**Do:** give the new campaign its own storage and selection, and test both in either order. The trial's year and ending are intentional, not defects in the unbuilt story. **Size:** medium. **Save risk:** high if the old key is overwritten; retain it unchanged.

### 4. Action pricing and presentation form a runtime cycle

**Certain on the reviewed main.** [actions.ts:8](../app/src/lib/actions.ts#L8) imports prices, and [prices.ts:3](../app/src/lib/prices.ts#L3) imports actions. This conflicts with [implementation.md:125](implementation.md), makes initialization order fragile and makes the campaign boundary harder to change. Correction [#350](https://github.com/adrien59cadri/living-patch/pull/350) is already ready for review; do not duplicate it.

**Do:** review that correction and consider an automated cycle check separately. **Size:** small for the correction; medium for a useful guard. **Save risk:** low for import-only work, but verify parity.

### 5. The first lesson teaches a different mode from the planned story

**Certain about the screens; whether it confuses players is a guess.** A new player is sent straight to Today's patch ([PlayMenuPage.tsx:32](../app/src/pages/PlayMenuPage.tsx#L32)). The guide asks them to add animals and earn points ([Guide.tsx:32](../app/src/components/game/Guide.tsx#L32)); it calls the 16-turn puzzle “the real game” ([Guide.tsx:68](../app/src/components/game/Guide.tsx#L68)). In the planned campaign animals arrive themselves ([story-campaign.md:100](story-campaign.md#balance-the-campaign-leads)). The guide is accurate for Skirmish, not a description of the future campaign.

**Do:** label this as a Skirmish introduction now and, when campaign play exists, test a separate land-first introduction without promising unfinished features. **Size:** small for wording, large for a new guide. **Save risk:** low for wording; any simulation changes require replay checks.

### 6. The player guide buries the mode choice in trial details

**Certain about ordering; impact on comprehension is a guess.** [HowToPlayPage.tsx:75](../app/src/pages/HowToPlayPage.tsx#L75) puts campaign prerequisites and detailed optional valley and reef instructions before explaining the three modes. At 360 px this produces several dense paragraphs before the choice. The menu instead gives each mode a short description ([PlayMenuPage.tsx:47](../app/src/pages/PlayMenuPage.tsx#L47)).

**Do:** lead with the modes and move trial-specific detail into clearly named optional sections; keep the rules accessible. **Size:** small. **Save risk:** none for text/layout.

### 7. Archive and common play are intertwined

**Certain about dependencies; the best extraction is a guess.** [PlayPage.tsx:94](../app/src/pages/PlayPage.tsx#L94) selects day, long and wild behavior in one page, including archive help and saved-board reconstruction ([PlayPage.tsx:120](../app/src/pages/PlayPage.tsx#L120)). The shared [Game.tsx:248](../app/src/components/game/Game.tsx#L248) passes world connections into Land even for a campaign mission, while [CampaignPage.tsx:110](../app/src/pages/CampaignPage.tsx#L110) reuses the same game. [gameStorage.ts:105](../app/src/lib/gameStorage.ts#L105) also owns world state alongside daily, long and trial saves. This makes eventual archive removal a dependency exercise, not deletion of a page.

**Do:** map and isolate archive-only inputs and storage behind existing boundaries incrementally; preserve shared simulation and old saves. Do not delete the archive before task 164. The repeated end-turn count in [resume.ts:23](../app/src/lib/resume.ts#L23) and [campaign.ts:79](../app/src/lib/campaign.ts#L79) is minor and not a reason for a broad rewrite. **Size:** large overall. **Save risk:** high if slots, IDs, board help or rules are changed.

### 8. Some decisions needed to build the dry creek remain implicit

**Certain that the design leaves details open; proposed answers need testing.** The [three land states](story-campaign.md#②-the-dry-creek) and [recovery after loss](story-campaign.md#②-the-dry-creek) describe the experience, but do not fully specify how opened thirds, tree loss and falling water interact on reversal or retry. The mission summary asks for the work that “changed the most” ([story-campaign.md:184](story-campaign.md#the-end-of-a-mission)) without a ranking or tie rule. Different builders could produce different replays or summaries.

**Do:** in tasks 160/169 and 166, write deterministic transitions, tie-breaking and examples before building; mark game numbers as choices and test both directions. **Size:** medium for specification, large for the land implementation. **Save risk:** high for rule changes; version them.

### 9. Current-status documentation and check coverage need clearer boundaries

**Certain.** [story-campaign.md:3](story-campaign.md) says nothing is built and its [mode table](story-campaign.md#campaign-skirmish-archive) uses the former menu names, although the menu and first campaign-work rules now exist. [roadmap.md:10](roadmap.md) links an old-world plan as a way to find the plan for all maps; that page does identify itself as a record ([campaign-map.md:3](campaign-map.md)). [tasks.md:8](tasks.md) and the [task-delivery skill](../.claude/skills/task-delivery/SKILL.md) both describe the claim workflow; the task list is already its authority.

The local [check runner](../scripts/check.mjs#L13) intentionally runs only documentation checks for prose-only changes and excludes balance tests for ordinary app changes; browser tests are separate ([package.json:28](../package.json#L28)). CI shards browser tests ([ci.yml:116](../.github/workflows/ci.yml#L116)). This is not evidence that tests are flaky. The last full local browser run took about 1.4 minutes for 224 tests; parity compared the same games with main. `npm run check:unused` could not run here because `knip` was not installed, so no file is declared dead on that basis.

**Do:** update status and distinguish historical plans from active ones; keep task-taking rules authoritative in one place. Make the checks skipped locally visible in delivery reports and run the unused-code tool in a complete install before proposing removals. **Size:** small for documentation, medium for investigating unused code. **Save risk:** none for documentation; assess every removal before touching replay paths.

## Suggested tasks

1. Protect failed game replays from silent overwrite (finding 1).
2. Finish task 139's cross-patch knowledge and snapshots (2).
3. Build the separate story-campaign frame without touching the old trial (3; task 158).
4. Review the existing import-cycle correction, then assess a cycle guard (4).
5. Specify and test reversible dry-creek transitions and mission-summary ranking (8; tasks 160, 169, 166).
6. Clarify the current Skirmish guide and test a future campaign-first introduction (5).
7. Reorder How to play around modes, with trials clearly optional (6).
8. Inventory archive dependencies and separate them in replay-safe steps (7).
9. Refresh active-plan status and consolidate workflow references; audit unused code with the tool installed (9).

## Questions for the player

1. Once the story campaign is playable, should a new player start in it, or choose between it and the existing Skirmish guide?
2. Which map should follow the first campaign map? The [design](story-campaign.md#still-open) leaves that choice to the player.
