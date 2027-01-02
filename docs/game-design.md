# Build a Patch

Build a place where the species can keep one another alive. An oak can feed insects, the insects can feed a bird, and a browser can take the oak before either arrives. The player decides how much to spend on new life and how much to spend keeping it here.

Use the [simulation guide](simulation.md) to follow a turn, inspect a loss or replay a position. [Game rules](../app/src/lib/game.ts) determine what happens, [actions](../app/src/lib/actions.ts) explain the jobs, and [settings](../app/src/lib/settings.ts) describe the land. Numbers below are game choices unless a source says otherwise.

## Player decisions

- **Real relationships only.** Links, needs and prices come from the dataset. If the game feels wrong, fix the data or the rule, never invent a link.
- **Key species may repeat.** Oaks and cherries hold this valley together, so they can turn up often. What should change from day to day is what is hard to bring in.
- **The start matters.** The same animal should be easy in one patch and hard in another.
- **Mostly familiar, with a few discoveries.** A game full of unknown names is hard to follow; one without any teaches nothing new.
- **Learn before you commit.** Every card can be read in full for free.
- **Looking after the land is half the game.** Restoration is mostly managing deer and invaders, so adding species alone should do badly.
- **Daily patches are casual and fun.** (Adrien, December 2026.) Someone who adds what fits and never deals with the deer should still get a star on most days, and looking after the land should still pay off clearly. `casualDaily.balance.test.ts` and `gameVariety.test.ts` check both. The hard choices belong in the long game.
- **Never suggest what does not belong here.** Species people brought, invasive or not, are never a card, a wish, a neighbor or something an animal "needs". They only come as trouble. `nativesOnly.test.ts` checks every place.
- **Nature's way first, and lasting over repeated.** Where an animal or a planting can do a job, offer that before anything built or done by hand. What is built or bought should last for good, or a long time, not need doing again. (Adrien, December 2026. Daily patches, 16 turns long, keep their short-term moves.)
- **Dangers are announced, answers are not.** Players see what is about to be harmed. They see who would leave, and points only after they act. What was possible is shown at the end, so a patch is worth playing again.

## Ways to play

| Choice | Who brings animals | Time and progress |
|---|---|---|
| Campaign | To come | A story told through the land, one place at a time. |
| Skirmish: Today's patch and Practice | The player | A 16-turn puzzle, a wish, points and up to three stars. Practice stays separate. |
| Skirmish: Long | The player | One continuing game per place. Chapters open more work. No world projects or contributions. |
| Archive: world map (Let them come) | The patch attracts them | The old world map remains playable but is no longer developed. Each place has a continuing game. Connections, shared work and learning belong to the map. |

The first world patch sets the difficulty until the world restarts. Restarting a patch, a map or the whole world has a different scope. Keep achievements separate so a player can start over without losing their record. Settings has its own reset for achievements.

For the story campaign, each patch offers its own work. From turn one, you can spend effort to pull weeds or reduce the herd without volunteers. The dry creek allows only one hunt. Invite volunteers to mow, train a crew after pulling a weed or arrange a yearly hunt after reducing the herd. A technique used in one patch is known in a later new patch, but volunteers must be invited locally. Each patch saves its starting knowledge for replay.

**Skirmish tools (rules 40).** New Long and Practice patches copy the tools learned by doing work in the current story campaign. An unused tool points to the patch where it can be learned. Undoing or restarting campaign work affects future deals only. A tool still needs the right habitat, effort and chapter. Work outside the campaign, including digging a pond or building a nursery, keeps its usual requirements. The daily puzzle, guided game, Archive and prior saves keep their existing choices.

**Saved games keep their rules.** The move log uses the original seed, version and help. Rules 24 made a one-time break with earlier saves and kept the balance of 23. Never repeat that reset. Changing a deck or an interaction can change a deal as surely as changing a formula. See [replay versions](implementation.md#long-games-and-replay-versions).

## The loop

1. Read the land, the announced danger, the wish and the cards. Reading costs nothing. A card explains what would let it in and what it could help next.
2. Spend effort in any order. Undo and redo let a player try another sequence. The patch starts with 5 effort. At End it earns 4 in daily and Long, 2 in Let them come where arrivals are free, plus 1 per volunteer group. Hiring up to three groups costs 6, 9 and 12.
3. End the turn. Growth, feeding, grazing, invaders, weather, losses and arrivals can change what will work next. The [turn sequence](simulation.md) explains which state each calculation reads. A food or home lost in one step can force several more departures.
4. Inspect the result. Story explains causes, Graphs shows change over time, and the score can be traced to the links in the patch. The headlines put losses and threats first so a late turn with many events remains readable.

### Cards and effort

The daily deal targets 48 species, a long deal 90. The row holds five. Swap all costs 1. Choice is deliberate. A preview of a blocked animal gives the player a reason to plant something before the animal can come. **What could come** shows the remaining possibilities.

In Long, keep a plant available while the pile allows. A meadow of hungry animals without plants once left a player stuck. Refill gaps after End, recycle losses and let a stale card make way after a turn without additions. A wished-for animal deserves a chance to stay. Some species wait for a chapter or a change in habitat so that opening new ground brings a fresh choice.

| Addition | Effort |
|---|---|
| Plant or fungus | 1, or 0 base cost from shared nursery stock. Add 1 away from home. |
| Animal | 1 plus twice its food-chain step, starting at step 1. Add 1 if threatened and 3 away from home. Subtract 1 per distinct food here beyond the first. Minimum 2. |

The same species can be expensive or easy depending on what is already here. Price and eligibility are separate. A free plant still needs a legal place.

### Food, homes and losses

A hard need locks the card. No food or a missing critical provider can also drive out a resident. After each removal, recheck providers until everyone left can live here. This is how a loss travels up a chain. An incidental link alone does not establish a vital relationship in nature.

In Long, an animal can arrive with a soft need unmet. One incidental food or a missing important home can leave room for only four. Another food, a suitable home or a box can settle it. The player chooses whether to take that chance, so daily games, incoming neighbors and Let them come do not impose this choice. An important link may describe what matters to the prey. Avoid calling it a predator’s main food without evidence.

Exposed animals can leave first at a setback. Ordinary setbacks count remaining animals after those departures so a risk taken earlier need not stall a chapter. A water event instead checks animal losses over the strike turn. A forecast of dry weather alone does not evict an animal.

### Populations

New plants start at 4, animals at 2. A usual starting stand has 8. Standard plant room is 12 at home and 6 away. Fit, shade, wet ground, empty soil and young growth can restrict it. Animal room depends on the combined food supply, roughly one animal for every two units of food. Seven or more earns thriving status. This makes variety valuable without requiring a separate bonus for every extra food.

Below capacity the basic growth calculation is the current count times unused room divided by total room, rounded. Feeding can undo growth. The game charges bites for consumptive links, so a shelter link alone never eats a plant. Hunters can keep an outbreak in check. A species with outbreak data can run wild at six and strip four from a plant when unhunted.

- **Simplified**: in real life one hunter is rarely enough. [Predators often don't control voles](https://extension.psu.edu/voles), which breed faster, and studies disagree on whether birds help oaks. Outbreaks also end through disease, parasites and weather. The note in the game says so.

### Let them come

The player plants and manages the land. Four animals can wait nearby and up to two can arrive at End. They need their providers and enough food, normally four units or six away from home. A nearby animal can give way when no card can help it and a ready animal is waiting. Looking for others still matters when plants run out. Without that escape a healthy patch can stall.

## How hard a long game is

Settings picks a level for new games. The seed carries it, but the deal strips the level marker so the same cards can be compared. [Levels](../app/src/lib/level.ts) change the rate of trouble. Chapters and the setback interval stay comparable.

| | Deer breed | Something new invades |
|---|---|---|
| Gentle | half as fast | every 9 turns |
| Usual | normal | every 6 turns |
| Hard | half again as fast | every 3 turns |

Hard uses a 1.5 times breeding rate. Doubling it can overwhelm the yearly hunt once four deer are present. Gentle gives time to recover after missing a warning. The daily puzzle is the same for everyone.

From rules 30, a place may set its own usual interval between scheduled invaders. Gentle multiplies it by 1.5 and Hard halves it, rounding to whole turns and never below two. The first arrival keeps its existing opening window. Places without an interval and saved games through rules 29 keep the table above. No existing place has an override yet.

**Slower pace** is an optional trial for players who lose track of what they planted. Limit new species to two a turn. Allow two turns for most plants, three for shrubs and vines and five for trees. Young plants already count for points and goals. They cannot yet attract a new animal. Deer breed more slowly so the reduced planting rate does not hand them the opening.

## Chapters and lasting work

[Chapter goals](../app/src/lib/chapters.ts) adapt to the deal, the starting situation and what the land can support. Keep an achievable path to every goal. Completing a chapter offers a pause and a choice to go on. The patch continues after chapter four.

From rules 27, chapters three and four of a beaver pond require four beavers, at least marsh water, and four kinds dependent on water. Chapter two no longer accepts a drained pond in place of beavers. Old fields need three turns without thicket and ten kinds of open-land plants. As with other species goals, the plant and water-life counts are capped at 60% of the available kinds. These thresholds are game choices; older saves keep their original goals.
When a pond drops below marsh or a field becomes thicket in those chapters, the turn's news explains the loss and how to recover.

| Stage | Decision |
|---|---|
| Take root or meet the starting situation | Establish food and residents. A flood, a heavy herd, a lawn, a thicket or a damaged pond can change the opening. |
| Address the land | Heal banks, open the canopy, hold back scrub, fill the forest floor, rebuild hedges or bring back hunters. |
| Make it whole | Support more of the food web and make lasting investments. |
| Let it go | Keep the patch functioning through five quiet turns. Routine work by helpers makes that possible. The place then counts as finished on the map, for good, until a new game begins there. The mark is worked out from the saved game. |
| Your own way | Continue the patch, help neighbors where connected or try stepping back if eligible. |

Long games rotate setbacks at twelve-turn intervals. Each wish fulfilled pays 5 effort and brings another wish. Replacing one costs 2. Goals should create reasons to act after the first few turns, even when the player has effort to spare.

From chapter two a trained crew costs 20. A new hollow costs 25 where pond life is available and the land permits it. From chapter three a deer fence costs 25 and a nursery 15. Nursery work can target a particular plant or return to the scarcest. A nest box costs 4 for an eligible animal and can replace a missing home.

## Looking after the land

### Grazing

A deck without a grazer has no roaming herd. [Herd rules](../app/src/lib/herd.ts) use a typical start of two, a ceiling of six, and grazing thresholds of three and five. One bite takes five. The herd builds toward births over multiple turns. A fawn hunter slows recruitment in continuing games. Reducing the herd costs 3 and removes up to two. A fence on one plant costs 1. Daily games offer a four-turn brush wall for 4. A yearly hunt costs 7; it opens in chapter 2 in Long, and from the start in Let them come and daily patches.

- **Fawns**: in central Pennsylvania predators were 46% of fawn deaths, mostly black bears and coyotes ([USGS](https://pubs.usgs.gov/publication/70027090)). The [Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/white-tailed-deer/predation-and-deer-population) finds no sign that they shrink the herd. So the game slows it and never lowers it. Half is a game number.
- **Brush wall and yearly hunt**: [slash walls](https://cals.cornell.edu/news/2025/10/slash-walls-prevent-deer-impacts-forest-regeneration) from Cornell, and [managed hunts in Philadelphia parks](https://northeasttimes.com/2015/04/24/deer-management-program-helps-control-overpopulation) (a 2015 report; whether it still runs is not checked). How long a wall lasts and what both cost are game rules.
- **What deer eat**: first their favourites, marked `deer_damage` in the pack, then any plant the dataset says white-tailed deer eat. Favourites are the plants rated C or D in [Rutgers bulletin E271](https://extension.rutgers.edu/deer-resistant-plants), from northern New Jersey. Black cherry is left out; `pack-tools/README.md` says why.

### Weeds, pests and setbacks

Invader cover can reach three steps. A weed concentrates harm on a plant. Pulling gets more expensive as it spreads. Replanting gives cleared ground a chance to stay clear. Trained volunteers can help once chapters open.

From rules 28, a clear-turn goal is interrupted only when an invader or pest present when End is pressed remains through the turn. A new arrival or a weed that grows back does not interrupt it until it stays. Older saves keep counting any invader present at the end.

**Native plants can smother weeds**, from chapter three on (rules 25, [smother.ts](../app/src/lib/smother.ts)). In woods and along creeks that takes 6 kinds of trees, shrubs or vines that shade and 8 other kinds that cover the ground. In fields, ponds and marshes it takes 12 kinds that cover the ground. Only thriving kinds count. While they hold, weeds lose a step each turn, none comes back, and new ones find no room. Pests are not plants, so they still come. Chapter four accepts this in place of trained volunteers.

- **Where it comes from**: native herbs held garlic mustard back, and dense trees and shrubs shaded out reed canarygrass ([K228 and K229](knowledge/sources.md)). It is about shade and cover, not a number of kinds. **The numbers are ours**, chosen by [measuring](simulation-audit.md#which-set-of-plants). **Simplified**: in the Pennypack Preserve it takes 25 years of care first (K12), and many weed seeds can still win.
- The Beaver pond trial keeps its own rule after stepping back, as there the plants resist by chance and not for sure.

- **Invasive plants that stayed out for good once pulled**: easy, and not true to life. Replanting now matters, and more so where deer eat. That fits [a study in Maryland and Virginia](https://doi.org/10.1093/aobpla/plx046) and [seven years of repeated removal at Penn State](https://www.psu.edu/news/research/story/native-forest-plants-rebound-when-invasive-shrubs-are-removed). The numbers are ours.

A pest damages its hosts and needs enemies instead of hand pulling. Check the actual host and predator links before offering one. A small bite across several trees calls for a different response from losing one stand.

- **In continuing games predators slow the ash borer.** With one kind of bird here that eats it, it spreads every second turn, with two every third, and so on. It never goes while an ash is left, so ash keeps dying. Birds eat many borers, but [predation alone may not control them](https://pmc.ncbi.nlm.nih.gov/articles/PMC3857315/). Daily patches keep the simpler rule, to stay casual.
**Where the facts come from**: a pest is an invasive animal with a `suppresses` link to a plant, each with a source. Spongy moth on oaks from [Penn State Extension](https://extension.psu.edu/spongy-moth-impacts-to-oak-forests-in-pennsylvania), and the adelgid from [Pennsylvania DCNR](https://www.pa.gov/agencies/dcnr/conservation/forests-and-tree/insects-and-diseases/hemlock-woolly-adelgid.html). **Spotted lanternfly is left out**: it has been seen to kill [only grapevines, tree of heaven and black walnut saplings](https://extension.psu.edu/spotted-lanternfly-frequently-asked-questions), not the maples and cherries it feeds on here. **Simplified**: birds keep spongy moth low, but [do not stop an outbreak](https://webarchive.library.unt.edu/web/20130216084233/http:/na.fs.fed.us/wv/eis/info_bulletins/info_bull3.pdf), and woodpeckers alone [may not control ash borers](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3857315/).

From rules 38, an unblocked flood removes vulnerable plants added this turn or starting End with one cover. Other vulnerable plants lose half their cover at impact, rounded up, after growth and feeding. A single remaining unit at impact is lost. Flood-tolerant plants, living banks and spill thresholds work as before. Daily games and saves through rules 37 keep full removal.

A daily deal schedules invasions in the turn windows 2–4 and 7–9 and a setback in 11–13. Protection can cost 3 for a daily event or 8 for lasting work. The land can also protect itself. Three suitable bank species can hold a flood. A flood in the continuing water model needs at least two steps of spill to cause flood losses. Twenty kinds of plants soften blight. In the Élorn, seven kinds of hedge plants can hold soil against runoff. Without cover, clean-gravel species can leave.

- **Mixed plants**: in a grassland experiment, leaf fungi took almost three times as much of single-species plots as of plots with 24 ([Mitchell and others 2002](https://doi.org/10.1890/0012-9658(2002)083[1713:EOGPSD]2.0.CO;2), abstract). It is grassland and leaf fungi, not trees, and the game's 20 kinds and half are game numbers.
- **Living bank**: Penn State Extension describes [live stakes](https://extension.psu.edu/live-staking-a-how-to-guide) of black willow and dogwood holding banks, and notes a planted buffer [may not be enough alone](https://extension.psu.edu/streambank-stabilization). Which other species hold banks, and that three kinds are enough, are game rules.
- **They happen here**: flooding and bank erosion in the [Pennypack Creek study](https://tyler.temple.edu/sites/tyler/files/p/PPCreek_ExecSum.pdf), a [drought watch in the southeast of the state](https://www.weather.gov/media/phi/DGT/DGT_PHI_11012024.pdf) in autumn 2024, and [two decades of planting trees among deer](https://er.uwpress.org/content/30/1/59) in the Pennypack Preserve. The Pennypack Trust [fences deer out](https://storymaps.arcgis.com/stories/93717060116148d58b0f277366603ce2) of gaps and old fields, and [volunteers clear invasive plants](https://6abc.com/post/earth-day-trees-nature-forest/10495848/) there. The state reduces herds with [extra hunting permits](https://www.pa.gov/agencies/dcnr/conservation/wildlife-biodiversity/biodiversity-managament/deer-management.html) where forests can't grow back.

### Field and wood

An old field moves from open ground toward young woods. The basic interval is six turns in daily games and four in continuing games. Partial mowing trades effort for habitat without the losses of cutting everything at once.

- **From rules 31:** six thriving native open-land plant kinds double the time between steps before thicket, without stopping succession. In thicket or young woods, one open-land plant kind leaves per turn, in patch order; dependent animals follow through the food web. Forecasts name the next losses, and mowing below thicket stops this loss. The thresholds and timing are game choices. At three clearcut Pennsylvania forest sites, grass or fern reduced survival of some planted tree seedlings compared with cleared plots, but not white pine survival ([McCormick and Bowersox 1997](https://research.fs.usda.gov/treesearch/15680)); that is not a meadow succession rate. Rules through 30 retain the previous land behavior.
- **Nature's way first**: 6 meadow voles or more double the time it takes, until there is a thicket. In fenced plots nearly all tree seedlings were eaten where voles were many, and few in clearings without grass ([Ostfeld and Canham 1993](https://doi.org/10.2307/1939937)). Hunters thin the voles, so chapter 2 asks for both. A vole is always dealt early.
- **Mowing**: a third for 4 effort, one step back, no harm. All of it for 5, back to open, but insects, life of the grass and what was growing tall lose half. For good, from chapter 2: a third each year for 20. The [Game Commission](https://www.pa.gov/agencies/pgc/habitat-management/landowner-assistance/improving-habitat-for-wildlife/mowing-and-wildlife) advises a third a year, after mid August.
- **Left out**: fire, which the same page recommends, and deer, which slow trees but eat the wildflowers with them ([DiTommaso and others 2014](https://doi.org/10.1371/journal.pone.0091155)).

Shady woods present the opposite problem. Girdling costs 3 and the tree falls after three turns. Felling costs 5 and opens light immediately. Crowns close again after eight turns. Maintaining gaps costs 20. More light favors some plants and costs shade specialists. Keep the choice of what to lose visible.

### Pond and creek

A creek dam costs 15 and holds for twelve turns unless renewed. Repair near expiry costs 6. Four beavers can start a dam. A remaining builder can keep an existing creek dam going. A pond basin has different maintenance. Four builders can seal a leak or raise a low dam on every third turn. A repaired dam makes space. Rain and incoming water fill it.

- **Why**: in Elk Island National Park, Alberta, wetlands without active beaver lodges were "visibly drier (some of which became mudflats)" through the drought of 2002 than those with beaver, and the same authors warn that beaver "are not impervious to repeated or long-term droughts" ([Hood and Bayley 2008](https://doi.org/10.1016/j.biocon.2007.12.003)). Western Canada, and open water only. Every length and number here is a game rule.

## The world

[Connections](../app/src/lib/patches.ts) filter arrivals by destination, route and recorded travel ability. Up to twelve species can come by air, water or birds in Let them come, from all neighboring patches together. Up to four more walk over corridors. The neighbors take turns, each giving its best-linked species first, and also share the limits of three kinds of seed and six nursery plants. Help is copied when a patch starts so playing upstream tomorrow cannot rewrite yesterday’s downstream game. A shared nursery costs 10 beyond the nursery and can offer up to six plants. A corridor across a road costs 25 and works both ways.

From rules 26, Tinicum can remove the Darby Creek mill dams from chapter 2 for 25 effort. This records a local opening, not a fish route between the marsh and Pennypack; birds still cross between the places. The game adds no fish to the marsh from that work. [NOAA](https://response.restoration.noaa.gov/node/1216) reports that the real removals by 2013 connected 2.6 miles of upper creek to the lower 9.7 miles. In 2014 young herring were seen in the tidal creek, but migratory fish had not yet been observed at the former dams. The chapter, cost and dams standing at the start are game choices. Rules 24 and 25 and old map histories keep their original fictional opening and ladder, separate from the Darby barrier.

On the map, a new patch takes help from every neighbor that can give it, without a question, and says at its start who gives what. The saved help and its short code name each giver (`from`). Older games had help from one neighbor and still read the same. Map starts use the usual situation, while single patches retain their start choices. Restarting the same patch keeps its original deal and help.

- **Seed**: 8 effort for one plant with 7 or more, up to 3 kinds. It grows from the start in the new game. The federal [Seeds of Success](https://www.blm.gov/sites/default/files/docs/2026-03/SOS_Protocol_Quick_Guide_And_Glossary_2026.pdf) rule is at most 20% of the ripe seed in a day, so the patch loses nothing.
- **Why it is true to life**: patches linked by strips of habitat gained 24 more kinds of plants in 18 years than patches without ([Damschen and others 2019](https://news.wisc.edu/?p=64037)). That is plants in South Carolina. Which places are linked here, and the numbers, are game rules. Each path says in `about` what is real.

The [learning tree](../app/src/lib/tree.ts) controls which new jobs the player sees. Keep eligibility for replay independent of what the current device remembers learning. Copy map carries a region. Check the destination before replacing it. Personal sightings and game achievements serve different purposes.

## Story campaign

The invented first creek uses the Pennypack deck as a regional analogue. From rules 32 its first beat replaces ordinary chapter goals with at most two deer, three turns with no weeds remaining, and three bank-holding plant kinds. Its second needs eight animal kinds followed by five quiet turns: at least eight animals throughout, no species lost, no weed spreading or arriving, and the herd at two or fewer. From rules 34 beavers are absent from this first creek; older games keep their original deal.

From rules 33 the invented dry creek opens next. Mowing opens one third; an unplanted opening closes after four turns. A lost bank tree leaves an opening that can be replanted. Three thriving kinds let beavers arrive; four raise water one step every third turn, while fewer let it fall. On a rise to pond, one bank-tree kind dies standing, leaving nesting holes. Black willow has room for 12 even when dry, so the three-tree goal is reachable. The final beat needs marsh, four beavers, four kinds that need water, and five turns without loss or weed spread. The patch permits one hunt, not a yearly hunt. [Penn State](https://extension.psu.edu/multiflora-rose-control-in-pastures) describes repeated mowing as rose control; the [Pennsylvania Game Commission](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver) describes beaver food and dams. The counts, timing, tree loss and capacity are game choices, not measurements of this fictional site. Older games keep their rules.

From rules 35 the dry creek includes its available water-dependent species and their food in the deal, so the four-kind goal is not impossible merely because too few kinds were dealt. They still need suitable habitat and food to arrive or remain. Earlier deals and other places are unchanged.

From rules 36 a new weed arriving at End does not interrupt the first creek's weed-free or quiet-turn counts, or the dry creek's quiet turns. For the weed-free count, only a weed present when the player ended the turn that stays through that turn resets progress; a weed removed and replaced by a new arrival does not. A weed that was present and spreads before a crew pulls it still interrupts quiet turns. Earlier games keep their original counters.

From rules 37 the first creek asks for a deep-rooted rush, a bank shrub and a bank tree. Its field guide identifies the sourced examples; the opening deal makes them available. This chapter goal does not change flood protection: three bank-holding trees or shrubs still stop a flood. Earlier saves keep their original goal and deal.

The [upstream story meadow](story-campaign.md#an-upstream-meadow-and-fishing-pond) opens after the dry creek. It uses a separate campaign deck and existing moves, so an archive meadow keeps its own growth rules. Invite a group and cut each third in rotation (4 effort per cut). Then either continue manually or pay 9 once to rotate automatically every two turns. Six consecutive Ends must retain cover aged 3–7 turns, no third aged eight or more, three kinds of open-ground plants including a wildflower and four animal kinds. These are game thresholds.

After the dry creek, the meadow and [fishing pond](sheets/pennsylvania.md#fishing-pond) can be played in either order. The choice stays with the story save. The pond has a stream inlet and four surface sections. Cut fertilizer runoff and keep two kinds of bank plants so algae retreat. Skimming is temporary when inputs continue. Keep a fishing spot, three open sections and four animal kinds for five turns. The [story design](story-campaign.md#an-upstream-meadow-and-fishing-pond) gives the costs and limits.

## Campaign trial

Settings enables year one of "Bring the creek back" (`campaigns` in the pack, `lib/campaign.ts`, `CampaignPage.tsx`).

- **Six missions on two patches.** The Beaver pond and the Pennypack are each visited three times, and every visit plays the next chapter of the same game. It is played as Let them come. Its games are kept apart from those of the map (`CampaignSave`), and it opens no streams or corridors there.
- **Goals of its own.** Coming back to a grown patch met a chapter's goals in 5 to 8 turns. So a mission adds goals, or replaces those of the same kind (`goals` of a step, `withGoals`). They ask for 60% of what is dealt at most, and never change the deal.
- **While you were away**: a patch stays as it was left, and what is new are `events` (`lib/events.ts`). Each is a move (`event`) made when the mission begins, so saved games and short codes replay it. It can't be undone.
- **One decision after a mission.** Help goes to one of the two patches, and the other goes without. The screen takes what a choice does from the events of later missions (`effectsOf`), so it can't promise anything else.
- **Upstream helps downstream**: when 4 beavers keep the dam, the next setback at the creek comes 6 turns later. At four sites in England, floods peaked lower and later after beavers had built dams ([study of 2021](https://doi.org/10.1002/hyp.14017)). Letting the pond drain is quicker, but gives the creek nothing. The 6 turns are a game rule, as are the numbers of all events.
- **Nobody gets stuck**: a mission can be tried again from its first turn, and left after 35 turns. What was not done waits for the next visit.
- **IDs of missions and choices are kept in saved campaigns**, so never rename them. New events go at the end of `EVENT_IDS`, as short codes count them.

## Scores and daily goals

| Reward | Points |
|---|---|
| Animal by its step in the food chain | 2, 5, 9 |
| Each link between two species | 1 |
| Pillar of the patch: a species with 5 links here, or 3 for a keystone species | 3 |
| Threatened species | 2 |
| Thriving animal (7 or more) | 2 |
| Holding off the daily setback without buying protection | 10 |
| Meeting the daily wish or goal | 10 |
| Each step of invader cover | −2 |

Plants have no food-chain points on their own. Choosing a plant for its future links is an investment. Vulnerable, Endangered and Critically Endangered are the threatened categories. A pillar counts links in this patch.

- **Keystone and well connected are two things.** A keystone species changes a lot for others; that is a judgement recorded in the data, with a reason. Links are only counted. The two overlap, but [links alone are a weak guide to which species matter most](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008267/). So links earn the reward, and keystones earn it sooner. For plants the overlap is strong: [about 14% of plant genera support over 90% of moths and butterflies](https://pmc.ncbi.nlm.nih.gov/articles/PMC7666120/).

### Daily goals

Every other day a goal replaces the wish for the same ten points at the end of turn 16. The player can still earn stars by scoring well. Four deer and a missing plant call for at most two deer and ten or more plant kinds. A patch with each pullable weed at two cover needs all those weeds cleared and eight animal kinds. Starting with one plant, reach twenty species and lose none on turns 13–16. Lower Pennypack alternates only the first two. Practice keeps ordinary wishes.

The computer estimates a good result for each deal. Stars use 25%, 55% and 85% of that score, rounded with a minimum of one. This adjusts for places with fewer recorded links. The search sees the pile, so the player can earn three stars without matching the search. A wish can be tapped for its conditions. Check variety and reachability across many days when changing the daily generator.

- **No streaks or missed-day penalties.** In a [survey of 178 players](https://doi.org/10.1145/3549489), daily rewards were motivating for some, and a chore or a fear of missing out for others. So a wish is part of a game you wanted to play, never a reason you have to.

## Art style: flat paper cut-outs
Chosen because it is easy to keep consistent, needs no artist, and loads fast on a phone.

- **2D for now.** Isometric or another flat trick for depth is fine later. No real 3D.
- **Land**: flat shapes with soft edges and no outlines, textures or gradients, drawn as SVG in code. One layer of shadow at most.
- **Species**: the real photo in a round white frame, always. People should recognise the animal outdoors.
- **Actions are buttons, always**: a border or a fill (`actionStyle.ts`). Underlined text only opens something to read.
- **When a photo is missing**: one flat silhouette per kind of species, from `app/src/data/silhouettes.json`. Emoji look different on every phone.
- **Colour**: a few tones each for woods (deep green), meadow (straw yellow) and creek (blue-green), on the app's stone background. Red only for harm, amber only for reward.
- **On a phone the food web comes first**: whatever acts on the land is one row to swipe, what does harm now in front.
- **Movement**: short and only to show what changed. None when the device asks for reduced motion.

**Where pictures come from.** There is no artist and no image storage, so nothing is uploaded or bought:
1. **Existing photos first**: species photos load straight from Wikimedia, with credit. It also has photos of Pennypack Creek for the start screen. Check the licence of each.
2. **Silhouettes** from [PhyloPic](https://www.phylopic.org) where a photo is missing: free, small, and mostly public domain. Prefer those that need no credit.
3. **Simple shapes in code** for everything else, such as land, effort and setbacks.

Keep the cards reachable on a phone. The water row expands on first use or risk. Show job effects before the cost, give the player a way to inspect the calculation, and put field evidence below the game explanation. Keep species pages free to read before spending effort.

## Where the species come from

The `pennypack` deck in `pack-tools/packs/0-base.json` lists the species and explains the rule: research-grade iNaturalist records in the watershed, with a slightly wider area for sensitive species whose location is blurred. Small night-time insects are under-recorded, so missing from the list does not mean missing from the valley. Fish are checked against the city's surveys of the creek ([2002 and 2007](https://water.phila.gov/pool/files/Pennypack_CCR_Entire.pdf)): brook trout is left out because it is gone from the creek, and American eel is in although iNaturalist has no record. What restoration studies say about the rules is in [knowledge](knowledge/README.md).

- Bluegill is in the data but never a card: it was stocked here and is not native to streams that flow to the Atlantic ([USGS](https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=385)). The native redbreast sunfish plays that part.

See [places](places.md), [water in every patch](#water-in-every-patch) and the [original mode decisions](archive/game-modes.md). Find place proposals in [the roadmap](roadmap.md). Oyster reef is a place in development on the Pennsylvania map. Lay shell, bring young or survey the reef. [Repeated wild settlement](simulation.md#oyster-reef) earns more than relying on deliveries.

## Water in every patch

Rules 24 preserve the rules 23 balance. There is a [water budget](../app/src/lib/waterBudget.ts) in every new Long and Let them come patch. Daily games keep their own rules. Weather uses the trial’s separate seed stream. See the [plan](water-plan.md) for sources. The numbers are playtest choices.

- Add rain (2, 1 or 0) and connected runoff (1 in heavy rain). Reserve stream flow or ebb before subtracting air demand (0 in heavy rain, otherwise up to 1, unless sheltered). Water above the crest spills; leaks and outlets can release more. A tidal marsh keeps at least two. A hollow fills from incoming water, holds two and empties last.
- Announced droughts last the base capacity in Long and one turn less in Let them come. Meadow and old field hold three. Shady woods hold four. A first empty soil turn limits growth, a second threatens drought-sensitive plants even outside an announced spell. Existing protection and hedges still help. A flood brings rain and two extra units. Spill of at least two triggers flood damage subject to bank protection.
- A pond holds four. Both three and four give pond habitat. Dam damage reduces capacity before work. Repair or build for more room, lower the target to drain or use an outlet for marsh. End turn resolves water. A dry year alternates dry and steady for six turns. Four builders save the first and alternate dry demands until heavy rain resets the count, and can repair every third turn.

For standing water, storage 0, 1, 2 and 3–4 corresponds to meadow, wet meadow, marsh and pond. Creeks retain through-flow even when their banks are dry. Soil, dam and hollow work change storage or its limit; they do not create rain. The forecast and End turn use the same water step.

The rules 23 review used 48 paired deals per land and mode, 60 turns each. [The review](https://github.com/adrien59cadri/living-patch/pull/194) accepted 259 versus 206 losses at the Beaver pond in Long (+25.7%). The comparison uses the same bot and starting deal. A difference in later actions can reflect earlier losses.

## The valley without us trial

**Why keep one group?** [Johnson and Handel, New York urban woodlands](https://fic.naturalareasnyc.org/docs/management-over-time-steers-fate-urban-forest-restoration) (study summary) compared different amounts of follow-up after clearing and planting. Continued work favoured regenerating native woodland. [K8](knowledge/sources.md) followed repeated shrub removal for seven years in Pennsylvania. Neither establishes that an isolated patch can be left permanently. One monitoring group represents lighter care. It is a design choice, not a measured staffing need.

**What holds weeds back?** [Ahmad and colleagues](https://onlinelibrary.wiley.com/doi/full/10.1111/1365-2664.70396) (meta-analysis, abstract) found less non-native vegetation after replanting than removal alone. Diversity and growth form helped explain variation. [Native priority review](https://www.nature.com/articles/s42003-023-05485-8) (indexed discussion) found a benefit of dense seeding versus controls, with no clear advantage over lower densities. Established cover and variety are imperfect proxies. [Oregon wetland comparison](https://www.sciencedirect.com/science/article/pii/S0006320705000480) (indexed abstract, 36 sites) found that even beaver impoundments could lose richness with increasing reed canarygrass. Beavers help through existing water rules sustaining planted wet margins. No direct weed removal by beavers.

**Trial rules.** New Beaver pond Let them come games only. After chapter four, choosing Step back commits the patch to six payments of four effort, at most one per turn. Groups leave on payments three and six down to one. No further recruitment or free weeding. Ten consecutive clean turns after the last payment earn one achievement. A pull, weed left growing or species loss resets the count. The nursery alternates among scarce plants when possible. The numbers are playtest assumptions.
