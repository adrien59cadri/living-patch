# When does the next tool arrive?

January 2027 · Task 206 · Usual, base pack, main at `c3c3290`

**Start by making the dry creek easier to read.** After the first cut there, every completed route went at least 34 turns before trying another new tool. There is plenty to learn about water in that interval. The player needs to see when to intervene and when the land can do the work. At the opening creek the opposite problem appears. On the first turn alone I can spend the effort I need for help in seven or eight different ways.

## First trip through the map

I followed both routes through the phone tests and traced the decisions with scripted players. These are judgments about the experience to try with a new player. The scripts know the goals and can wait deliberately. They cannot tell us who is bored or confused.

Everywhere I can inspect cards, goals and forecasts, end the turn, plant from the row or swap when affordable. I can pull an existing weed by hand immediately. Volunteers have to be invited anew on each patch. Once invited, they enable a one-off herd reduction and local work. Prior practice carries over. A yearly hunt needs a previous herd reduction, and a weed crew needs a previous pull and the second beat or later. All still cost effort. Each row below keeps earlier work on that patch unless a limit is given.

| Beat | What opens or comes back | What I am trying to do and what can go wrong |
| --- | --- | --- |
| Creek 1 | Plant, swap and pull now. Save for volunteers, reduce the herd, then arrange a yearly hunt. | Keep at most two deer, hold the bank with three kinds and let no weed stay for three turns. Six deer threaten the starting trees. A fresh weed can wait until next turn. With five effort and an invitation costing six, even a sensible pull delays help. |
| Creek 2 | Add the crew. Decide whether to save for it or keep pulling. | Reach eight animal kinds and keep the herd down and the community quiet for five turns. Food now matters alongside roots. Watch for species loss and weed spread even after reaching eight. |
| Dry creek 1 | Fence immediately, invite helpers to mow thirds. Only one herd reduction here, no yearly hunt. | Open three thirds. An empty opening closes in four turns. Cutting faster than I can plant risks repeating the work. |
| Dry creek 2 | Crew returns. Reuse fencing and time replacement cuts. | Get black willow, silver maple and river birch to seven each. A living sapling saves an opening but may still lose ground to deer. |
| Dry creek 3 | No new button. Trees support beavers, which raise water themselves. | Keep four beavers, marsh or wetter, four other water kinds and five quiet turns. Watch for standing trees dying or wet species leaving. Losing a species can undo quiet progress while the water improves. |
| Meadow 1 | Either upstream patch can come first. Fences and yearly hunting return together. Mow left, middle and right in order. | Complete a rotation. Space cuts about two turns apart and sow between them. Here the age of the cover matters, unlike keeping tree slots open. |
| Meadow 2 | Buy regular mowing after the rotation for nine effort or cut by hand. Crew returns. | For six turns keep three open-ground plants including a wildflower, four animal kinds and some cover aged 3–7. No third may reach eight. Cutting too soon removes refuge, waiting too long spoils it. |
| Pond 1 | Fences and hunting again. With helpers, cut runoff and skim. No mowing. | Cut the source, plant two bank kinds and open three of four sections. Watch algae. Skimming buys time, while fixing both causes clears a section each turn. |
| Pond 2 | Open a fishing spot with helpers. Crew returns. | Keep access, two bank kinds, three open sections and four animal kinds together for five turns. A lost bank plant can break the streak even with clear water. |

The upstream choice changes the order of lessons. Neither patch supplies species to the other today. The meadow asks more of the player who declines automation. The pond lets the player solve the cause and symptom together, so the difference may pass unnoticed.

## Counts from play

| Beat | Turns per visit | Legal choices per turn, low / middle / high | Turns spent just ending |
| --- | ---: | ---: | ---: |
| Creek 1 | 14 | 6 / 8 / 10 | 28% |
| Creek 2 | 9 | 2 / 7 / 10 | 41% |
| Dry 1 | 14 | 4 / 7 / 9 | 19% |
| Dry 2 | 9 | 5 / 6 / 9 | 14% |
| Dry 3 | 21 | 5 / 7 / 9 | 76% |
| Meadow 1 | 11 | 7 / 10 / 17 | 34% |
| Meadow 2 | 12 | 6 / 11 / 21 | 8% |
| Pond 1 | 12 | 7 / 10 / 13 | 39% |
| Pond 2 | 7 | 7 / 11 / 28 | 48% |

These are the meadow-first visits, including partial visits. Five playable cards account for the middle plant count in every beat. A separate fence target for each plant can make a familiar decision look enormous. Even in dry 3 there were choices on every turn. Waiting was voluntary.

### Unlock order today and a proposed teaching order

Count a tool as learned on first use. The table gives the middle campaign turn and, in parentheses, the middle gap from the preceding first use, calculated within each run. The first number starts at turn one. A zero means two lessons can land together. The right column proposes what to highlight, keeping both routes and existing access.

| Tool in observed order | Meadow first | Pond first | Proposed lesson |
| --- | ---: | ---: | --- |
| Volunteers | 2 | 2 | Creek 1, show the invitation price alongside the first hand pull on turn one |
| Reduce herd | 6 (4) | 6 (4) | Show the next deer forecast after inviting help |
| Yearly hunt | 8 (2) | 8 (2) | Offer when deer threaten again after one reduction |
| Pull | 9 (1) | 9 (1) | Teach first, alongside saving. The script waited until turn nine |
| Crew | 19 (10) | 19 (10) | Creek 2, compare the cost with repeated pulls |
| Fence | 25 (6) | 25 (6) | Dry 1, explain the local hunting limit |
| Mow a third | 29 (5) | 29 (5) | Dry 1, pair the first opening with its tree |
| No new tool | — | — | Dry 2, show the next tree at risk. Dry 3, reveal the next water change and which kinds it helps |
| Regular mowing | 81 (50) | 104 (19) | Meadow 2, compare paying once with the next manual cut |
| Cut runoff | 98 (17) | 75 (44) | Pond 1, show the cause first |
| Skim | 98 (0) | 75 (0) | Explain temporary relief when algae persist |
| Fishing spot | 104 (6) | 82 (6) | Pond 2, show the five-turn commitment before spending |

Across completed runs the middle interval was five turns in either order. The longest gap in each run was always from the first cut to the next patch's first new tool, spanning 40–74 turns with meadow first and 34–68 with pond first. After the last discovery the middle remaining stretch was six or ten turns respectively.

### How to repeat the count

I used the [expanded level harness](../app/sim/audit/expandedLevel.ts) with a temporary counter. After a one-deal smoke test, 48 paired deals in both orders took about 70 seconds. Use the real attentive creek route and basic dry route, then meadow with regular mowing and individual herd reductions and the default pond player. Pair the same deal number 1–48 across patches in a fresh campaign per order. Carry completion and knowledge forward. Deals 13 and 30 stopped at the dry creek in both orders. That leaves 46 full routes per order for timing. See also the [balance trials](simulation-audit.md).

For each replay, inspect the state before the first move and after each End or beat transition, skipping the transition itself. Sum successful calls to `canDo` for each row card, swap, each covered weed target for pulling, each patch target for fencing and each other offered work action once. Exclude wishes, inspection, End and options that open mid-turn. Count turns with only End separately. Record the turn of each distinct work action actually taken, excluding card actions. Sort each series and take the upper middle value. Pool turns for choices and waiting, visits for duration. The phone checks were `first-patch.spec.ts` and `campaign.spec.ts` in Chromium, four passes.

## The next map

The [New York decisions](story-campaign.md#decided-by-the-player) set the scope. These are proposed lessons for unbuilt beats. There are no measured turn counts yet.

| Place | First lesson | Harder reuse and warning |
| --- | --- | --- |
| Harbor | Start with one visible batch of river litter and a simple cleanup. Show the next arrival. | Introduce the first oyster reef separately. Show which water behind it is sheltered before a surge. Keep cleanup easy while placement is new. |
| Coast | Place the second oyster reef to shelter the beach. Mark exposed beach before erosion. | Guide existing foot traffic with a path and fences. Show where walkers go next. Restore pools on existing rock once the route is clear, pointing out remaining trampling risk. |

A fence now steers people instead of protecting one plant from deer. Showing both routes before spending would make that change clear. The fish ladder belongs at the level 1 pond and is absent from this trial. It could follow clear water there. Neither upstream patch repeats in level 2.

## Questions for the player, in priority order

1. **High effect, small effort.** Should the first turn show what pulling now does to the invitation date, while keeping both choices open?
2. **High effect, medium effort.** Should the dry creek show the next beaver or water change and a reason to wait or intervene before adding any more tools?
3. **High effect, larger effort.** If waiting still drags, should we test a shorter dry finale against the same deals, checking that players still see water rise and recover from a loss?
4. **Medium effect, small effort.** Should the pond explain the lasting fix before suggesting a skim, even when both are affordable?
5. **Medium effect, medium effort.** Should the harbor teach cleanup before reef placement and the coast show the protected beach before introducing paths?
