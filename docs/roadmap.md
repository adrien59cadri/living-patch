# LivingPatch roadmap

[Next](#next) · [Questions for playing](#playtest-questions) · [On trial](#on-trial) · [Simulation](#simulation) · [Ideas](#ideas) · [Data and research](#data-and-research)

December 2026. What comes next, and ideas that are not tasks yet. Nothing here has a date.

| To find | Look in |
|---|---|
| Work that is ready to pick up, by priority | [Tasks](tasks.md), and [what is done](tasks-done.md) |
| The plan for all maps, and what each place could teach | [Maps](maps.md), [the world map as the campaign](campaign-map.md), a record of the old plan, [the story campaign](story-campaign.md), [the learning tree](learning-tree.md) |
| Evidence for places | [Pennsylvania and nearby](places.md), [France](places-france.md), [rivers](river-ideas.md), [place sheets](sheets/README.md), [knowledge](knowledge/README.md) |
| How things work today | [Game design](game-design.md), [simulation](simulation.md), [code and saved games](implementation.md), [Life List](life-list.md) |

## Next

The game becomes a **[story campaign](story-campaign.md)** and **Skirmish**, the single patches of today. The world map becomes an **archive**: nothing new is built for it, and it goes away in the end (the player, December 2026).

1. Done: [invaders that count only if they stay](https://github.com/adrien59cadri/living-patch/pull/340) and [the end goal in words](https://github.com/adrien59cadri/living-patch/pull/342). Next [a thicket that loses its meadow life](tasks.md#155-a-thicket-loses-its-meadow-life). Both ways to play gain from them
2. **The campaign's first map**: the two playable creeks and the proposed [upstream meadow and fishing pond](story-campaign.md#planned-an-upstream-meadow-and-fishing-pond). Balance the creeks first, then build and measure the added places after their evidence and the player's decisions
3. **What each old patch is good for** ([task 163](tasks-done.md)), before the second map is chosen
4. **Skirmish**: [goals for daily patches](tasks.md#127-build-the-goals-for-daily-patches). For both, [tools in the encyclopedia](tasks-done.md)
5. **Take the old world away** ([task 164](tasks.md#164-take-the-old-world-away)), once the campaign stands by itself

The [review](balance-review.md) of the old world shows what to avoid: six of nine places are won by one recipe, and the order of places hardly matters. **Limited room for plants** and less saved effort are put off by the player: they could make goals impossible.

**Who does what.** [Three agents](tasks.md#who-does-what) work and review each other. The two Copilots plan, work and review. Claude Cloud merges and talks with the player. Rule changes go one at a time.

### Playtest questions

1. Can a new player find Today's patch in one tap and a returning player resume a world patch as quickly? Try finding the reef on the map and Step back in Settings at 360 px.
2. Can a pond player predict the habitat after End, name what will leave and tell when they can repair a dam? Check the top bar with the box closed before tuning any rules.
3. **Make one late decision worth weighing.** In the [Step back audit](https://github.com/adrien59cadri/living-patch/pull/181), care earned the achievement on 11 of 12 seeds and points on 10. Yet only 4 of 480 care turns after chapter four offered two affordable actions among planting, pulling, paying, dam work and nursery construction. That count includes turns after success. It cannot tell us whether players cared about either option.

   Have the laptop export chapter-five replay links from the audit for seeds `long-p3001!valley1` and `long-p3004!valley1`. The reviewer can then try both with the player. Care won on the first and stalled on the second. Try a paper version where the next payment competes with preparing a vulnerable wet margin. Ask when the player would defer payment and why. Before adding another rule, compare turns **before success**, repeated offers, spare effort and losses against the same 12 seeds. Keep the one monitoring group and leave the trial optional during review.
4. **Test moving a map between devices.** Only if the campaign gets a copy function; the world map becomes an archive. Use [Copy map](https://github.com/adrien59cadri/living-patch/pull/179) on one device and preview it on another with a different region already in progress. Check a disabled pack, conflicting difficulty and an older saved patch. A refusal should identify the first problem and leave both regions intact. For a valid transfer, compare the next turn, stream connections and lessons, then undo and check the original map. Keep a small, versioned example in the replay tests.

## On trial

See the [follow-up plan](#playtest-questions) for playtest prompts and decisions.

| Trial | What to find out |
|---|---|
| [Slower pace](archive/slower-pace.md): two species a turn, and plants take time to grow | Is each species remembered? Is waiting for a tree fun? |
| [Bring the creek back](campaign.md): year one of a story, six missions | What to carry into the [story campaign](story-campaign.md), which takes its place. No second year |
| [The valley without us](https://github.com/adrien59cadri/living-patch/pull/181) | When would the player delay stepping back, and what would they do instead? |
| France: the Élorn valley near Brest ([places](places-france.md)) | Does it play differently enough from Pennsylvania? |

## Simulation

From the [audit](simulation-audit.md), in the suggested order.

| Proposal | Size | What to try |
|---|---|---|
| **P4 · Explanations** | Small | The debug log says which need was lost ([how](simulation.md#reproduce-a-report)). Left: test whether the order of feeding should matter |
| **P6 · Balance** | Medium | [Measured](simulation-audit.md#is-there-one-best-way-to-play-rules-24-december-2026): volunteers are a real choice, and effort piles up late. Put off by the player: limited room for plants, a limit on spare effort and a dearer hunt ([task 54](tasks.md#54-effort-that-cant-be-hoarded), [great works](late-game.md)) |
| **P5 · Ecological depth** | Large | Shared food, cycles of predator and prey, slow recovery, [seasons](archive/seasons-plan.md). One at a time, each with a scenario that shows the difference |
| **P8 · Connected landscapes** | Large | Between campaign patches only: effects downstream, refuges and return through corridors ([trial](simulation-audit.md#places-that-need-a-neighbor)). A change in one patch can be traced to an action in another |

Before P5 and P6, agree on targets for new deals. Existing saves keep their rules, moves and results.

### Generalize ecological mechanisms

**P4.1 · Steps 1 and 2 shipped.** A [deck](../pack-tools/lib/schema.ts) can omit the grazer or [configure the herd](simulation.md#roaming-grazers). Pennsylvania uses white-tailed deer and the Élorn valley uses roe deer. The remaining work concerns evidence and local pressures.

Keep the distinction between residents that depend on local food and roaming animals that can feed elsewhere and return. A herd can still visit after stripping a patch. Represent seasonal migrants separately when a scenario needs timed arrivals and departures.

#### Remaining steps

3. **Use evidence for behavior.** Audit `hunts_fawns`, `eats_seedlings`, `builds_dams` and `outbreaks`. Prefer a sourced predator, prey and life stage over a general fawn-hunter flag. Evidence that a predator takes young does not establish how much it slows population growth. Keep that tuning explicit. Let a species combine behaviors such as browsing and seed dispersal. Add distinct processes such as dam building or filtration only when their effects can be tested.
4. **Match actions and goals to local pressures.** Offer fencing, population control, predator recovery, habitat repair or reconnection where appropriate. Describe the cause and available response in the UI, forecast and debug log. Allow simultaneous pressures and apply combined damage once before resolving dependent losses.

#### Checks before adoption

- **Existing games.** Run the [fixed games](simulation.md#fixed-games) covering daily, long and Let them come runs in Pennsylvania and France before refactoring. Compare deals, legal moves, counts, losses, chapter progress and scores turn by turn. Replay historical saves under their [original rules](implementation.md#long-games-and-replay-versions). Version intentional outcome changes.
- **No herd.** In the [New York Harbor proposal](knowledge/new-york-harbor.md), test a chapter about wild oyster settlement and survival without any deer prompts or hidden hunting requirement.
- **Overlapping pressures.** Have a roaming browser and an insect outbreak hit the same plant. Verify both causes are visible, the plant is lost only once and dependents with alternative food survive. Protecting against one threat should leave the other active.

## Ideas

### Questions retained from earlier plans

- [Game modes](archive/game-modes.md). Keep campaign saves separate and Skirmish independent.
- [Slower pace](archive/slower-pace.md). Test a combined card and action area, readability at 100 residents and recurring late work. Ask what players remember placing and whether they can tell why a plant still needs time.
- [Seasons](archive/seasons-plan.md) stay on hold. Check winter food, bloom and fruit dates first. Try simulation variant 8 with one winter turn. Check four months of puzzles, careless success below 50% and whether players can explain departures. Test establishment and water together before seasonal drought, seed banks and multi-year dispersal.
- Before multi-year play, test a local profile, a full progress backup and persistent browser storage. Defer accounts and sync until requested. Keep personal sightings separate from the game journal.
- [Changing land](land-plan.md) has a plan, and the player answered its questions. Tasks 81 to 84 follow it. Leaf litter and earthworms wait for evidence.
- [Fungi](archive/plan-fungi-support.md). Check guide coverage, taxonomy filters, sighting counts and the initial five-species target. Research host and substrate links, seasonal guides and regional gaps. Decide whether spore tools or cultivation and foraging guides belong here.
- Test land shapes behind the web, simple icons for setbacks, a watch-only mode, good and bad years and the gap between creek and woodland daily scores. Review the Huron skipper and missing local prey before expanding decks.

- Could a game journal track discoveries and streaks separately from personal sightings? For friendly challenges, score alternative responses to the same replay position.
- Test local stops within a valley and persistent changes between visits. Include an explicit pause for time away.
- Compare paired treatments after a storm, such as stabilizing soil or leaving openings. Test competition from grass and resprouting after cutting.
- Research a drained marsh start and ditch closure, stopping mowing, mulch or shade for drought, and adelgid control. Verify local evidence before making any action available.
- For organism filters, preserve hidden sightings, explain filtered counts and provide a reset. For game actions, test fewer simultaneous choices before changing prices.


### Map progression

Ideas from the old world map, kept for campaign maps with several patches.

- **To watch**: the same first chapter three times over feels like work. An opened neighbor should help the next patch enough to skip some of it
- **One long goal that rewards the order**: for example eels all the way to the Backyard wood in the fewest turns, kept in the achievements

**Help between patches, later**

- **Shared deer hunt**: fewer deer at the start in every connected place, as deer do not stop at a boundary
- **Volunteer crew**: pulls out one of the first weeds in the next place
- **Effects nobody pays for**: beavers upstream soften droughts and floods downstream, and hunting birds of one patch thin out pests next door. The other way round, a patch full of ivy could send seeds. Try the good ones first, as the bad ones may feel like a punishment

- **Later, a fourth branch, People**: invite volunteers, train them, then crews that work across patches, and cats kept indoors
- **Later, steps within a patch** (dams, boxes, deer) in the tree. Basic actions are never locked, so one patch on an empty map still plays well. Not in daily patches, which stay casual
- **To watch**: whether learning feels like a chore, and whether someone who plays one place ever sees the last steps

### Daily goals and starting situations

Asked for by a player: more varied starting situations, and a specific goal to reach. Three starts with a goal passed the [measurement](simulation-audit.md#daily-patches-with-a-goal-rules-24-december-2026), and [task 127](tasks.md#127-build-the-goals-for-daily-patches) builds them.

**More to try the same way**: after a flood, a mown field, a pond that dried out, or a patch that is half built and missing something. Goals such as bring the frogs back, get an owl to stay, or keep every species through a dry year.

### Cats and community action

- The domestic cat is recorded in both real places (18 times at Pennypack, 7 at Tinicum), and only a feral cat of Florida is in the data. It needs its own entry for eastern Pennsylvania, with links to the birds and small mammals it kills
- [Loss, Will and Marra 2013](https://doi.org/10.1038/ncomms2380) estimate that cats kill billions of birds and mammals a year in the United States, and that cats without an owner do most of it. So keeping pets in is only part of the answer. The size of the number is disputed: say "many"
- **In the game** a cat comes from the houses next door, never as a card. It thins out small birds, chipmunks and mice a little each turn, and nothing here holds it back. The rat could work the same way, but owls, hawks and snakes do hold it back
- **The answer is with people**: talk to the neighbors, so that cats stay indoors. It costs effort once and lasts. In the tree it belongs to the People branch and helps every patch
- **Tone**: cats are loved. It is about keeping them in, for the birds and for the cat. No harm to a cat is ever an action or a picture
- Long games only, from chapter 2, with a new `LONG_RULES` number. To research first: what kinds of keeping cats in work, and by how much

### Finding out who lives here

An idea of the player (December 2026), above all for a place that nobody knows yet: the first job is to find out which species are there. Not researched.

- **Ways to look**, each good at different things: walking and counting, traps with cameras, sound recorders, nets, and DNA left in water or soil (eDNA)
- **A possible choice**: spend effort on looking first, or start work with an incomplete picture. A survey could show hidden species, what is about to be lost, or what may come by itself
- **Honest limits**: not found does not mean absent, and each way misses some species. That is a lesson worth showing
- **Beyond the game**: the Life List could tell which way suits a species that the player looks for
- **Before a trial**: sources for what each way finds and misses, its cost, and a real first survey of a restoration site. Then test whether hidden species make a better choice or only an extra step

### Smaller ideas

- **Which organisms to show**: birds only, plants only and so on, with presets. See the [original proposal](archive/plan-organism-type-preferences.md), to be checked against today's guides first
- **More about plants**: whether they cause allergies, and how they spread (seed, runners, pieces), on their pages and as filters
- **[Great works](late-game.md)** for a grown patch: one lasting purpose for the effort that piles up
- **Standing without volunteers** was the player’s original goal. Test whether a dense patch can keep weeds low with less intervention. Keep one monitoring group in the present [Step back trial](game-design.md#the-valley-without-us-trial). Require evidence before testing complete withdrawal.

## Data and research

### Catalog coverage

Keep new interactions sourced and check existing records before adding species. The [coverage review](knowledge/coverage.md) and [data guide](../pack-tools/README.md) describe the remaining work and validation.

- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: recheck the [historical list](archive/keystone-plants-ecoregion5.md) against current packs, separating larval hosts from specialist bee plants
- For fungi, prioritize [unresolved catalog questions](#questions-retained-from-earlier-plans).

### Habitat data and management

Compare sourced light, soil and moisture requirements before extending the planting guide to gardens. Evaluate how standing dead wood, leaf litter and competing land uses could change establishment. The [land plan](archive/land-plan.md) records the earlier proposals. Check for an effect on planning relative to random play.

Before allowing direct transplants between patches, research viable source populations and collection limits. Investigate seed banks after drainage or dam failure, including which seeds remain viable. Test whether receiving patches benefit too much from existing neighbors before expanding bidirectional help.

The [walk notes of 30 December 2026](notes/2026-12-30-walk.md) also contain ideas not yet turned into tasks.
