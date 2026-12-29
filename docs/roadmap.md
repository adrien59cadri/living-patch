# LivingPatch roadmap

[Next](#next) · [Trial follow-up](#playtest-questions) · [Coordination](#maintenance-and-coordination) · [On trial](#on-trial) · [Simulation](#simulation) · [Ideas](#ideas) · [Research](#research)

December 2026. What comes next, and what is still open. All maps are on [one page](maps.md). Work that is ready to pick up is in [tasks](tasks.md). How things work today is in [game design](game-design.md), the [simulation guide](simulation.md) and the [Life List](life-list.md). Nothing here has a date.

## Next

Work that takes many tokens goes to the laptop by default: research, large refactors with a clear check, many records or files. The reviewer keeps what is small and needs a decision about the game, writes the tasks and reviews them. Rule changes go one at a time, as each touches the same few files. A row can be done side by side.

| | Reviewer | Laptop |
|---|---|---|
| **Now** | Review the open plans, and ask the player about the [map](maps.md#decisions-for-the-player) | The place sheets in the [queue](tasks.md) |
| **Then** | Bring the [maps](maps.md) up to date from the sheets | Test whether the order matters (60), then the cleanup (61, 62) |
| **After** | Choose the next place with the player | Build it with the [guide and deck tasks](#species-packs-for-future-places) |

The reviewer reviews gameplay with the player before choosing the next design. The laptop can continue independent work in [queue order](tasks.md) during review. Before starting a change to shared rules, check open PRs and agree who owns the affected files.

### Playtest questions

New places go straight on the map as [in development](places.md). The oyster reef is one since [#206](https://github.com/adrien59cadri/living-patch/pull/206).

1. Can a new player find Today's patch in one tap and a returning player resume a world patch as quickly? Try finding the reef on the map and Step back in Settings at 360 px.
2. Can a pond player predict the habitat after End, name what will leave and tell when they can repair a dam? Check the top bar with the box closed before tuning any rules.
3. **Make one late decision worth weighing.** In the [Step back audit](https://github.com/adrien59cadri/living-patch/pull/181), care earned the achievement on 11 of 12 seeds and points on 10. Yet only 4 of 480 care turns after chapter four offered two affordable actions among planting, pulling, paying, dam work and nursery construction. That count includes turns after success. It cannot tell us whether players cared about either option.

   Have the laptop export chapter-five replay links from the audit for seeds `long-p3001!valley1` and `long-p3004!valley1`. The reviewer can then try both with the player. Care won on the first and stalled on the second. Try a paper version where the next payment competes with preparing a vulnerable wet margin. Ask when the player would defer payment and why. Before adding another rule, compare turns **before success**, repeated offers, spare effort and losses against the same 12 seeds. Keep the one monitoring group and leave the trial optional during review.
4. **Test moving a map between devices.** Use [Copy map](https://github.com/adrien59cadri/living-patch/pull/179) on one device and preview it on another with a different region already in progress. Check a disabled pack, conflicting difficulty and an older saved patch. A refusal should identify the first problem and leave both regions intact. For a valid transfer, compare the next turn, stream connections and lessons, then undo and check the original map. Keep a small, versioned example in the replay tests.

## Maintenance and coordination

These priorities run alongside the table above. They are proposals until the reviewer adds a scoped task to the queue.

| Priority | Reviewer | Laptop | Ready for review when |
|---|---|---|---|
| **P0 · Documentation** | Decide which plans still guide the game and which belong in the archive. | Move completed tasks out of the active queue, repair references and remove duplicated instructions. | A reader can find the next task, current rules and historical decisions without reconciling conflicting lists. |
| **P1 · Simulation code** | Pick the next responsibility after the [herd extraction](https://github.com/adrien59cadri/living-patch/pull/170) and identify behavior that must stay fixed. | Move one responsibility per PR, keeping turn order and the public API stable. | The [fixed games](simulation.md#fixed-games) pass without refreshing them, the same `SAMPLES=1` audit matches byte for byte, and the PR reports runtime and save compatibility. |
| **P2 · New ecosystems** | Use the evidence for the place to choose the first rule a real place needs. | Document life stages, habitat or resource limits, restoration actions and sources. Test a case where the action fails as well as one where it works. | The design distinguishes field evidence from game tuning and explains which observations would change the decision. |
| **P3 · Developer tools** | Identify repeated review work and agree on the question each tool should answer. | Extend existing commands for audit comparison, replay diagnosis, affected decks and focused checks. | One command reproduces the finding, with a test for a known failure. Keep the full pre-push check. |

**Where to look.** Keep priorities here and actionable work in [tasks](tasks.md). Keep rules and rationale in [game design](game-design.md), turn order and debugging in [simulation](simulation.md), compatibility in [implementation](implementation.md), measurements in the [audit](simulation-audit.md) and sources in [knowledge](knowledge/README.md). Link to the owner of each fact. Keep shared agent rules in [CLAUDE.md](../CLAUDE.md).

**Queue ownership.** Use the [draft PR workflow](tasks.md) for claims and completion. The [document checker](../scripts/check-docs.mjs) already catches duplicate task numbers and missing sections.

**Game code.** Each subject has [its own file](implementation.md#where-the-rules-are). Keep turn coordination in `game.ts`. Put changes to outcomes in separate rule PRs with a replay decision.

**Handoff for each place.** The reviewer opens the [guide and deck tasks](#species-packs-for-future-places). The laptop returns the guide changes, evidence gaps and affected decks for review before connecting the place to the map. The reviewer reviews the playable result and decides whether to expand it.

## On trial

See the [follow-up plan](#playtest-questions) for playtest prompts and decisions.

| Trial | What to find out |
|---|---|
| [Slower pace](archive/slower-pace.md): two species a turn, and plants take time to grow | Is each species remembered? Is waiting for a tree fun? |
| [Bring the creek back](campaign.md): year one of a story, six missions | Is it fun enough for a second year? |
| [The valley without us](https://github.com/adrien59cadri/living-patch/pull/181) | When would the player delay stepping back, and what would they do instead? |
| France: the Élorn valley near Brest ([places](places-france.md)) | Does it play differently enough from Pennsylvania? |

## Simulation

From the [audit](simulation-audit.md), in the suggested order.

| Proposal | Size | What to try |
|---|---|---|
| **P4 · Explanations** | Small | The debug log says which need was lost ([how](simulation.md#reproduce-a-report)). Left: test whether the order of feeding should matter |
| **P6 · Balance** | Medium | [Task 77](simulation-audit.md#is-there-one-best-way-to-play-rules-24-december-2026). Hiring volunteers early, late or never. Culling against hunting. A use for spare effort late in a game ([great works](late-game.md)) |
| **P5 · Ecological depth** | Large | Shared food, cycles of predator and prey, slow recovery, [seasons](archive/seasons-plan.md). One at a time, each with a scenario that shows the difference |
| **P8 · Connected landscapes** | Large | Effects downstream, refuges and return through corridors. A change in one patch can be traced to an action in another |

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

- [Game modes](archive/game-modes.md). Try missions as a colored route on the world map. Keep campaign saves separate. Keep Single patch independent and one difficulty across each world.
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

- **To watch**: the same first chapter three times over feels like work. An opened neighbor should help the next patch enough to skip some of it
- **One long goal that rewards the order**: for example eels all the way to the Backyard wood in the fewest turns, kept in the achievements
- **The world map becomes the campaign** (decided by the player, December 2026): maps open one after another, the first is the easiest, and each new one brings new work and new kinds of places. See [maps](maps.md#one-map-after-another) and [The plan](campaign-map.md)

**Help between patches, later**

- **Shared deer hunt**: fewer deer at the start in every connected place, as deer do not stop at a boundary
- **Volunteer crew**: pulls out one of the first weeds in the next place
- **Effects nobody pays for**: beavers upstream soften droughts and floods downstream, and hunting birds of one patch thin out pests next door. The other way round, a patch full of ivy could send seeds. Try the good ones first, as the bad ones may feel like a punishment

- **Later, a fourth branch, People**: invite volunteers, train them, then crews that work across patches, and cats kept indoors
- **Later, steps within a patch** (dams, boxes, deer) in the tree. Basic actions are never locked, so one patch on an empty map still plays well. Not in daily patches, which stay casual
- **To watch**: whether learning feels like a chore, and whether someone who plays one place ever sees the last steps

### Daily goals and starting situations

Asked for by a player: more varied starting situations, and a specific goal to reach.

- **Start from more situations**, not only a few healthy plants: after a flood, overrun by an invader, heavily browsed by deer, a mown field, a pond that dried out, or a patch that is half built and missing something
- **A goal for the day** that fits the situation, such as bring the frogs back, clear an invader and keep it out, get an owl to stay, or keep every species through a dry year
- Today's patch already has a setback, invaders and a wish. The goal would replace the wish as the point of the day, with the score as how well it was done
- To check for each: it can be reached from that start, more than one way of playing reaches it, and it is not reached by ending turns. `gameVariety.test.ts` is the place
- Changes how daily patches are dealt. A day already under way needs to stay as it was

Consider additional starts for Backyard wood and Tinicum. Preserve deals already in progress.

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

- **[Rivers](river-ideas.md)**: gravel beds for fish to spawn in ([task 78](tasks.md#78-gravel-beds-for-spawning-fish)), barriers that also keep invaders out, and a real dam removal on the Pennypack
- **Which organisms to show**: birds only, plants only and so on, with presets. See the [original proposal](archive/plan-organism-type-preferences.md), to be checked against today's guides first
- **More about plants**: whether they cause allergies, and how they spread (seed, runners, pieces), on their pages and as filters
- **[Great works](late-game.md)** for a grown patch: one lasting purpose for the effort that piles up
- **Standing without volunteers** was the player’s original goal. Test whether a dense patch can keep weeds low with less intervention. Keep one monitoring group in the present [Step back trial](game-design.md#the-valley-without-us-trial). Require evidence before testing complete withdrawal.

## Research

### Catalog coverage

Keep new interactions sourced and check existing records before adding species. The [coverage review](knowledge/coverage.md) and [data guide](../pack-tools/README.md) describe the remaining work and validation.

- **Native bullies** (`status: 'nb'`) and **harmless non-natives** (`status: 'nnna'`)
- **More keystone plants**: recheck the [historical list](archive/keystone-plants-ecoregion5.md) against current packs, separating larval hosts from specialist bee plants
- For fungi, prioritize [unresolved catalog questions](#questions-retained-from-earlier-plans).

### Species packs for future places

Every proposed place needs a local species list before it becomes a full game. Reuse catalog IDs across regions. Extend a regional guide where it fits, add a guide for a new area, and create a separate downloadable pack only when players should be able to enable it independently. Each playable place gets its own deck. A guide can ship before the game.

When a place is selected, add two linked tasks to the [queue](tasks.md), in order.

1. **Guide and food web.** Start with [local records](../.claude/skills/species-research/SKILL.md) and the [pack inspectors](implementation.md#inspect-source-packs). Record the site, dates, sources, existing IDs and gaps. Add missing taxa, regional occurrences and sourced interactions. Check which life stage needs which provider and whether alternatives exist. Verify the catalog pages, quotes and pack validation. Keep existing deals unchanged.
2. **Deck and map.** Select locally recorded species from that guide. Specify the first decision, habitats, pressures, starting conditions, chapter goals and any movement between places. Check isolated species and missing providers, play contrasting strategies on the same seed and verify [replay compatibility](implementation.md#changing-a-deal-or-rule). Replace the map placeholder when the deck ships.

The lists below cover the `planned` entries in the [base pack](../pack-tools/packs/0-base.json) and [France pack](../pack-tools/packs/1-france.json). Each row gives the first data question to answer. These are candidates for research, not confirmed species records.

| Place on the [Northeast map](places.md) | Guide and deck work |
|---|---|
| Mussel river | The Pennsylvania guide now has both mussels and their fish hosts. Check local recruitment and plant evidence before a river deck. |
| Mountain brook | Check Poconos records for trout, shade trees and aquatic prey before choosing a stream. |
| Oyster reef | The [list](knowledge/new-york-harbor.md) has 42 candidates from the whole harbor. The patch is in development since [#206](https://github.com/adrien59cadri/living-patch/pull/206). Resolve food and shelter gaps before building either deck. |
| Pine Barrens | Check New Jersey records for fire-dependent plants and their consumers. Decide the regional guide boundary first. |

| Place on the [France map](places-france.md) | Work in the French guide |
|---|---|
| Loire and Cher | Review the existing species and links for sandbanks, terns and encroaching vegetation before adding records. |
| Nord–Pas-de-Calais | Choose spoil heaps, dunes or marsh first. Inventory that habitat. |
| Sologne and Tronçais | Separate pond and heath records from old oak forest records. |
| Chartreuse | Check old trees, dead wood and the species that use them. |
| Bay of Arcachon | Check seagrass, shellfish and seasonal bird feeding links. |
| Les Landes | Compare pine stands with heath and wet hollows. |
| Vercors | Choose a site and elevation before selecting mountain species. |
| Écrins | Check altitude ranges and seasonal overlap between plants and consumers. |
| Basque Country | The [map page](places-france.md) has a first sourced fact. Follow it with records of grazers and woodland regeneration. |
| Marshes of the Adour | Verify wetland plants and animals along the freshwater and tidal gradient. |

Apply the same two tasks to later proposals. For the [UK candidates](#uk-map-candidates), plan a regional guide with separate lists for firths, rainforest, river catchments, Highland woods and peatlands. For the [Northwest](knowledge/salmon-river.md), choose a basin before building a guide, distinguish each river reach and assess kelp separately. Check Loire–Allier salmon records independently of the Loire and Cher deck. A brackish marsh also needs its own survey. The Florida draft needs a guide review before publication.

### Habitat data and management

Compare sourced light, soil and moisture requirements before extending the planting guide to gardens. Evaluate how standing dead wood, leaf litter and competing land uses could change establishment. The [land plan](archive/land-plan.md) records the earlier proposals. Check for an effect on planning relative to random play.

Before allowing direct transplants between patches, research viable source populations and collection limits. Investigate seed banks after drainage or dam failure, including which seeds remain viable. Test whether receiving patches benefit too much from existing neighbors before expanding bidirectional help.

### UK map candidates

[Task 12](knowledge/uk.md). For P7, build on the [Mossy Earth notes](knowledge/mossy-earth.md) and [European rewilding research](knowledge/rewilding-europe.md). These are questions to investigate. Pennypack remains the current focus.

- **Scottish firths.** Where could native oyster reefs and seagrass beds provide complementary nursery habitat?
- **Atlantic temperate rainforest.** How does woodland regeneration affect the humid conditions lichens need?
- **English river catchments.** Where has beaver restoration changed downstream flood peaks? What separate evidence links changes in bank habitat to water vole recovery?
- **Scottish Highlands.** When does reducing deer pressure allow woodland to reconnect naturally?
- **Peatlands.** How quickly do water levels, carbon storage and biodiversity respond to rewetting?

### More regions

The Pennypack Creek valley is the focus for now. Each further region needs its own list of recorded species, like the `pennypack` deck in `pack-tools/packs/0-base.json`.

**A mussel river, the lower Schuylkill.** The [research](knowledge/mussel-river.md#decision) says not yet for a full deck. A small trial could come first: eastern elliptio, whose young can develop on American eels.

**[New York Harbor and Long Island](knowledge/new-york-harbor.md).** Try two reefs first. Can the player tell which one depends on repeated oyster deliveries? Compare wild settlement and survival at Head of Bay and Soundview before expanding to island nurseries and living breakwaters.

**A map story later: salmon in the Northwest.** Places along one river from the sea to the headwaters; each barrier that goes lets Chinook reach the next place, and what they carry upstream feeds the places above (to be sourced before building).
- After the last of four dams on the Klamath came out, an estimated 7,742 Chinook swam upstream in 2024 and 13,310 in 2025 ([USGS](https://www.usgs.gov/publications/rewilding-upper-klamath-river-basin-rapid-recolonization-chinook-salmon-following))
- In 2025 some reached the Williamson and Sprague rivers, past the dams that remain ([OPB](https://www.opb.org/article/2025/10/17/salmon-clear-klamath-dams/))
- **Down to the sea: kelp and otters** (idea from a player). The line could end in a kelp forest, where young salmon stop on their way out:
  - Off Washington there were more young salmon, small fish and plankton in kelp than in open water next to it ([Shaffer and others 2020](https://academic.oup.com/mcf/article/12/1/4/7819935))
  - Off Vancouver Island sea otters came back, urchins went down and kelp recovered. Off San Nicolas Island the effect was weak ([USGS 2025](https://www.usgs.gov/publications/dynamic-and-context-dependent-keystone-species-effects-kelp-forests)). So it should not be a sure thing in the game either
  - In the game: urchins would be a species that runs wild when nothing hunts it, which the rules already know (`outbreaks`). It needs a new kind of land, under the sea
- Still to read: the Elwha River, where two dams came out and recovery is slower ([study, 2024](https://www.frontiersin.org/articles/10.3389/fevo.2024.1241028/full))

The Loire and Allier salmon ([knowledge](knowledge/france.md)) would be the same story in France.

### Shared development tools

- When the same review keeps coming back, extend a [shared skill](../.claude/skills/) before adding a new one
