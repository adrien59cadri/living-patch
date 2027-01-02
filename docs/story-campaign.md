# The story campaign

Design for a campaign of its own, separate from the world map. Both creeks of the first map are playable. First map designed by the player, December 2026.

**Why separate** (the player): the world map is a mix of everything, without one cohesive story. Here the story comes first, and each map and patch is made to serve it.

Numbers are proposals to test, unless a source is linked.

## How the story is told

Decided by the player: **like Terra Nil. The land is the story.**

- **No characters, on any map.** Nobody asks for help, and nobody has a name. The player is the person holding the phone
- **The story is cause and effect.** Something was taken from this land, so something else fell apart. The player puts the pieces back in the right order, and the land does the rest
- **It shows before it tells.** The picture changes from bare to green to flooded. Text is one or two short lines when a beat begins and ends, about the land: what happened here, and what changed
- **Each map is one transformation** that can be seen at a glance, before and after
- **No plot and no ending.** The campaign is open-ended: the player goes from place to place, and new maps can always be added

**Why people play**: it is fun to fix up a place, see cute pictures of what comes back, gain levels and unlock achievements.

**What they take away**: how to help the world heal itself, in a way that serves both nature and people. So each patch shows three things, in play and not in a lesson:

| | ① Creek | ② Dry creek |
|---|---|---|
| **How it recovers** | Take away what does the harm | Bring back what was lost, in the right order |
| **What it is connected to** | Its water runs down to ② | Beavers come down from upstream |
| **Its keystone species** | White oak or black cherry, both keystones in our data. To choose when the deck is made | Beaver |
| **What people gain** | To be sourced before it is claimed | Floods peaked lower and later below beaver dams at [four sites in England](https://doi.org/10.1002/hyp.14017) [K49] |

**Rewards**, from what we have: a finished mark for each patch, before and after pictures, the species that came back, and an achievement for each keystone species that settles. They come together on the [last screen of a mission](#the-end-of-a-mission).

## What is separate, and what is shared

| | Story campaign | World map |
|---|---|---|
| Places | Its own, made for the story | As today |
| Opens | One patch after another, then one map after another. Only the first patch is open at the start | As today. The story locks nothing there |
| Future | Grows | [An archive](#campaign-skirmish-archive), then gone |
| Saves | Its own | As today |
| Work the player knows | Learned in the story, for the story | [Learning tree](learning-tree.md) |

They share the species, links, sources, pictures and rules of the simulation. The older trial, [Bring the creek back](campaign.md), keeps its missions and saves. This campaign takes its place once the first map can be played.

## Campaign, Skirmish, archive

| The player sees | What it is | Now |
|---|---|---|
| **Campaign** | The story, map after map | All four patches are playable; the next map is undecided |
| **Skirmish** | One patch for its own sake. Today's patch, Long and Practice | Built |
| **Archive**, on the side | The world map as it is today, to look at and learn from | Built. Gets nothing new |

**The campaign comes first.** (Player, December 2026.) A new player starts in the campaign, which works as the tutorial. Skirmish and the daily puzzle are there too, though the puzzle is hard without knowing how the game works ([task 172](tasks-done.md)).

**Technology is earned in the campaign.** New Long and Practice games remember the story work already used when the game began. Today’s puzzle stays open to everyone. A tool the story has yet to teach, such as a nursery, keeps its usual requirements. See [Skirmish rules](game-design.md#ways-to-play).

The archive goes away once we have taken from it what we need ([task 164](tasks.md#164-take-the-old-world-away)). Its patches come back with their IDs, but with new links and a story ([task 163](tasks-done.md)). Part of Pennypack Creek may become a campaign map.

The [old patch inventory](patch-roles.md) compares each existing ID, its candidate reuse, the measured problems and what must be checked before linking it. It proposes a three-reach Pennypack map, without changing the archive.
The generated [box of pieces](pieces.md) lists places, species IDs and actions for assembling new maps.

**What the old world taught us**, from the [review](balance-review.md) and the [measurements](simulation-audit.md)

- Six of nine places were won by one recipe. So each patch gets a job that no other has
- The order of places hardly mattered. So here one patch causes the next: water and beavers come downstream
- A pond could be won by draining it. So a patch is won as what it should become
- The same first chapter again and again feels like work. So later patches skip what is known

## Map 1: the starting level, two patches and a meadow

```
 ① Creek ───────────► ② Dry creek 🔒 ───► ③ Meadow and ④ Fishing pond
 upstream              downstream
```

Both are invented places on a small stream in eastern Pennsylvania. The second opens when the first is stable. When the second is a beaver pond, both upstream patches open. Another map will follow. Which one is **to be decided** by the player. Patch ② lies downstream because young beavers ["usually travel downstream to look for their own territories"](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver) [K89]: the water and the beavers come the same way.

**What the level teaches.** Patch ①: take away what does the harm, and the land recovers. Patch ②: prepare the land, and an animal finishes the work.

### An upstream meadow and fishing pond

The player added a **meadow ③** and a **fishing pond ④**, both upstream of ①, from the [walk notes](notes/2026-12-30-walk.md#level-1-part-2-creek-ponds-and-meadow). These are invented places in the same eastern Pennsylvania watershed, not claims about Peace Valley Park. Both open after ②. Choose either first, finish it and then play the other. A save that finished the meadow can begin the pond. The level page shows the planned places and offers three drawings of the same map; its choice stays on the device until a later task removes the chooser.

```
 ③ Meadow · · · wildlife corridor · · · ④ Fishing pond
       \      upstream of the creek       /
                    ① Creek ───► ② Beaver pond
```

The dotted line is a proposed land corridor, not a water connection. The pond has a proposed outlet toward ①; whether there is an impassable human-made barrier is not established. Water flows downstream, while a fish may move either way only if its species, life stage, habitat and route permit it. The meadow's runoff may reach the creek; no permanent meadow stream is assumed. The pictures do not imply that either fictional site has been surveyed.

| Place | Starting problem and player choice | Work and a visible result | Focal life and evidence gap |
|---|---|---|---|
| **③ Meadow** | A repeatedly mown lawn has few flowers; after mowing stops, woody plants begin to encroach. The player chooses when to open part of the ground and where to leave cover. | Replace turf with local meadow plants, control woody growth and leave a refuge; try rotational automatic mowing after the work is learned. Success is an open, flowering meadow with animals and unmown cover, not bare turf. The effort, turn delays and thresholds are trial choices. | Goldenrod (`plant_goldenrod`) is a candidate focal plant, not yet a demonstrated keystone at this invented place. The existing meadow deck includes it and many linked insects. Raytharn's mowing comparison is ongoing [K108]; Pennsylvania guidance recommends rotating cuts and avoiding nesting periods [K116]. Neither supplies a local game rate. |
| **④ Fishing pond** | An invented, maintained fishing pond receives too many nutrients and has little vegetated margin. Keep fishing access while reducing the source of the nutrients and restoring habitat; do not drain it to win. | Protect or plant the banks and reduce runoff; retain open water and a small accessible shore. Test costs and delays rather than presenting them as measurements. The state fish commission describes persistent algae problems as generally involving nutrient inputs [K315]; this is guidance, not evidence that this invented pond is polluted. | Eastern elliptio (`invertebrate_eastern-elliptio`) is a candidate focal mussel, not yet a proven keystone or a recorded resident of this pond. Its larvae developed on American eels and other hosts in a Chesapeake-stock laboratory trial [K113]. The mussel is in the regional guide, not the existing pond deck; local pond occurrence, host and food links need checking first. |

**Playing the meadow (194).** A fictional lawn with violet and oak shares the regional meadow roster. Invite local volunteers, then cut the left, middle and right thirds in order for 4 effort each. The player chooses when to cut. A cut resets that third to zero. At each End, uncut growth advances by one turn. The oldest third sets the field stage, with shrubs at four and thicket at eight. Once the first rotation is complete, 9 effort buys an optional volunteer plan that cuts the next third every two turns. This is a single paid job within campaign work.

Hold a refuge for six consecutive Ends in the second beat. At least one third must be aged three through seven, none may reach eight, and the field needs four animal kinds and three open-ground plant kinds including a wildflower. The cover is a habitat proxy. Timing, thresholds and effort are invented for play. Neither [K108] nor [K116] measures these game values or guarantees nesting success.

**Playing the fishing pond (195).** Reduce fertilizer runoff for 6 effort and plant two kinds that hold banks. With neither treatment algae spread one section per turn, with one they hold steady, and with both they retreat one. Skimming for 2 effort clears up to two sections immediately. In the second beat open a casting spot for 4 and hold the planted buffer, reduced inputs, three of four open sections and four animal kinds for five turns. The [place sheet](sheets/pennsylvania.md#fishing-pond) distinguishes the inlet gauge from the pond surface and lists gaps. No particular fish or crustacean is required.

**Connection and first trial.** The corridor could let suitable land animals move between a restored meadow and the pond margin in either direction, after the player makes and maintains a vegetated crossing. Which animals use it, its barrier, cost, delay and loss of cover are not known here. A South Carolina experiment found more plant kinds in connected than isolated pine-savanna patches after 18 years ([Damschen and others](https://news.wisc.edu/?p=64037)); it is not evidence that these two Pennsylvania places are connected or that animals will use this corridor. First compare the same deals with and without the corridor, with a matching habitat and food web at the destination; record arrivals, losses, effort and the case where a route is open but the destination cannot support an arrival. Distinguish borrowed supplies from animals actually dispersing.

**Unlocks and decisions.** Recommend automatic mowing from ③ and the land-corridor technique from ④, as in the notes. The notes disagree whether ④ unlocks a fish ladder *and* a corridor or one *or* the other. Recommend keeping the ladder as a separate, conditional future unlock, not an automatic benefit: first identify a retained human-made barrier and check passage by species and direction. Never place a ladder on a beaver dam ([fish-passage evidence](knowledge/fish-passage.md#choosing-an-intervention)). The player may change this recommendation.

**Decided by the player** (December 2026). Finishing ② opens both ③ and ④, and choosing which to do first is the player's strategy. The pond matters because it gives animals around it water and food, crayfish and fish among them; doing it first can be the smarter choice, and the game does not say so. **No patch of level 1 depends on a species of another patch.** That needs ranges for animals, a later feature meant for level 3 and not designed. So the corridor gets no cross-patch effect in level 1, and the fish ladder stays open. Goldenrod and the mussel remain candidates until checked.

**Delivery.** [Task 193](knowledge/fishing-pond.md) checks the pond and route; [194](tasks-done.md) added the meadow; [195](tasks-done.md) added the fishing pond; [196](tasks.md#196-connect-the-meadow-and-the-fishing-pond) trials their corridor; and [197](simulation-audit.md#expanded-level-targets-197) measures the expanded level. The existing meadow and pond decks are references, not ready-made story decks. In particular, the beaver pond's dam rules do not describe the fishing pond. New campaign data and rules must preserve non-campaign saves from rules 24 onward and snapshot any starting help and learned tools for replay. The corridor remains planned.

### The technology tree

Drawn by the player. **This is the whole technology tree, as far as we know it today.** More is added over time. The player unlocks it step by step.

```
 Plant                     from the start
 Hand weeding                from the start
 Hunt once                    from the start
 Volunteers ─┬─ Training      also needs a previous pull
             ├─ Yearly hunt   also needs a previous one-off hunt
             └─ Mowing        opens with patch ②, automatic rotation in ③
 Fencing                      opens with patch ②
```

- **The tree grows with the maps.** A later map adds a tool when its land needs it, never before
- A technique becomes known on its first use and stays known in later patches. Undo takes back learning in the current game; volunteers must be invited again in each patch.
- Each new campaign game saves what was known at its start, so learning later cannot change its replay.
- **Other tools do not exist in the campaign**, not even as locked ones. They stay in the code, and work as before in the old world map. For Skirmish, see [above](#campaign-skirmish-archive)
- **All tools have a page in the encyclopedia**, beside species and places: what it does, what it is like in real life, and where it is used ([task 165](tasks-done.md))

| Waiting for a later map | Today |
|---|---|
| Automatic mowing | Built, as "A third each year" |
| Grazing animals that keep a meadow open, unlike deer that overgraze it | New, the player's idea: a meadow is meant to depend on them. Research is [task 173](tasks-done.md) |
| Nest boxes | Built |
| Beaver dam analog, built by people | New. A dam by people exists, but not this kind. Sources so far are from the west [K254] |
| Feeders of several kinds | New. Nothing researched yet: what they help, and what harm they can do |
| Nursery, deer fence, ponds, corridors, opened streams, cutting trees | Built |

### Balance: the campaign leads

- **The campaign is played as Let them come**, all of it. The player cares for the land and plants. Animals come by themselves when they find what they need, the beavers too
- **Tools are balanced for the campaign first.** Any price or strength may change for it. Skirmish follows later, with the numbers that worked. Until then it stays as it is
- Each change gets a new rules number, and games in progress keep theirs
- Each campaign map is measured before it ships ([task 168](tasks-done.md))

### Each patch has its own pressures

Decided by the player: places are different, so deer and invasive plants come at a different rate, and **that decides which tools are needed**.

| | ① Creek | ② Dry creek | Can the game do it today? |
|---|---|---|---|
| Deer at the start | 6, the most there can be | 3 | Yes, for each start |
| How fast deer breed | Usual | Half as fast | Yes, for each place (`grazing` in the deck). No place in Pennsylvania uses it |
| Invasive plants at the start | 2 kinds | 1 kind, and the thicket itself | Yes |
| Something new invades | Every 5 turns | Every 9 turns | Yes, from rules 30, once these campaign decks are made |
| So the player needs | The yearly hunt and automatic weeding | Mowing and fences. One hunt at most | |

The numbers are first guesses to test. Difficulty (Gentle, Usual, Hard) still works on top: it makes the patch's own rate slower or faster.

**Watch out in Let them come**: it earns 2 effort a turn, not 4, plus 1 for each volunteer group. With 5 starting effort, you can reduce the herd for 3 and pull a weed for 2, or save toward the 6 needed to invite volunteers.

### What people can do

| Work | Needs | ① Creek | ② Dry creek |
|---|---|---|---|
| Plant | – | ✅ | ✅ |
| Invite volunteers, who also add effort for planting | – | Learned here | ✅ |
| Pull weeds by hand | Effort alone | Learned here | ✅ |
| Automatic weeding | Volunteers and a previous pull, then training | Learned here | ✅ |
| One-off hunt | Effort alone from turn one | Learned here | ✅ |
| Yearly hunt | Volunteers and a previous one-off hunt | Learned here | ❌ The land is only passing through |
| Mow a third | Volunteers | – | Learned here. Never automatic |
| Fence a plant | – | – | Learned here |
| Build or mend a dam | – | ❌ | ❌ **The beavers build it** |

What was learned in ① is known in ②, but volunteers are invited again. Work that is not open yet shows what it needs, such as "🔒 Invite volunteers first". Work marked ❌ says why it is missing.

### ① The creek

**Start.** Few kinds of plants, many deer (herd of 6, the most there can be), and two weeds on the banks: Japanese knotweed and multiflora rose. A few hardy trees still stand.

**The problem to discover.** What you plant gets eaten. Weeds take the space that deer clear. So the order matters: people, then deer and weeds, then plants.

| Beat | The player | Done when | What the land tells (draft) |
|---|---|---|---|
| 1. An empty bank | Reduces the herd, pulls weeds, invites volunteers and plants | Herd at 2 or fewer, no weeds for 3 turns, 3 kinds of plants that hold the bank | "The creek still runs. Almost nothing grows beside it. The deer eat what comes up, and weeds take the rest." |
| 2. Life returns | Fills the food web, trains volunteers, sets up the yearly hunt | 8 kinds of animals, then **5 quiet turns** in a row | "The bank is green again." Then the first animals that came back, by name |

**Stable** means those 5 quiet turns: nothing lost, no weed spreading, and the herd held low. The goals are modest on purpose. Finishing opens ②.

Finishing both beats opens ②.

### ② The dry creek

**What happened here.** This was once a marsh. It was drained, its trees were cut, and the beavers are gone. With no beavers there is no dam, so the creek runs dry.

**The way back**, each step needing the one before: clear the thicket and the invasive plants → bring back the trees → the beavers return → they build the dam → the land floods again.

**Start.** A dry creek bed in a thicket of multiflora rose. Rain runs off and leaks away. Fewer deer (herd of 3, just enough to eat one plant a turn).

The land changes in three states, and the screen always shows all three with what the next one needs:

| State | Looks like | To get to the next |
|---|---|---|
| **A. Thicket and dry creek** | Rose and scrub, cracked bed | Mow a third, three times, and plant trees in what was opened |
| **B. Creek banks with trees** | Willow, birch and maple over a small creek | 3 kinds of bank trees thriving, so that beavers find food. They come by themselves |
| **C. Beaver pond** | Dam, open water, dead trees standing | 4 beavers build. The water rises one step every third turn, from wet meadow to marsh to pond |

| Beat | The player | Done when | What the land tells (draft) |
|---|---|---|---|
| 3. The thicket | Mows, a third at a time, and pulls weeds | All three thirds opened | "This was a marsh. It was drained, and its trees were cut. Without trees there are no beavers. Without beavers, no water stays." |
| 4. Young trees | Plants, fences, hunts once if needed | 3 kinds of bank trees thriving | "Willow, birch and maple. This is what beavers eat, and what they build with." |
| 5. The builders | Watches, keeps weeds out, chooses plants for wet ground | 4 beavers, at least a marsh, 4 kinds of water life, 5 quiet turns | "The beavers are back. The rest is their work." Then the water rises |

**Three choices that make it a game**

- **Mow, then plant at once.** An opened third with no young tree grows shut again after 4 turns. A planted third is not mown again, so mowing never cuts the player's own trees.
- **Fence or hunt.** A fence saves one plant, cheaply. A one-off hunt helps every plant, but the deer come back. A yearly hunt is not offered: once the ground floods, the young trees no longer need it.
- **Which trees.** Black willow, silver maple and river birch are all beaver food in our data. Beavers cut some of them, and the flood kills others. That is a gain, not a mistake: dead trees give birds holes to nest in. Say so **before** the water rises.

**Losing.** No game over. If trees run out, the beavers leave and the water falls back to B. Replanting brings them back. A beat can be tried again from its start.

The initial creek and its pressures are invented. The [Pennypack deck](sheets/pennsylvania.md#pennypack-the-creek) supplies regional species, not a survey of this reach. The step timings, flood loss and black-willow capacity are game choices; the [paired trial](simulation-audit.md#dry-creek-campaign-trial-tasks-169-and-161-december-2026) is not player feedback.

## The end of a mission

A mission is one patch, from its first beat to its last. Its last screen shows three things, pictures first, in this order:

| The player sees | How the game knows | In ② it could say |
|---|---|---|
| **1. The species that hold your web together.** The keystones that live here, then the species with the most links, three at most, with lines to those that depend on them | Links in the patch at the end. The game already counts them for its [pillars](game-design.md#scores-and-daily-goals) | "Beaver. 9 kinds here need the pond it made" |
| **2. The work that changed the most.** Two or three actions, each with what it did | Counted from the saved moves: deer fewer, weeds gone, land opened, plants that came through | "Mowing: opened 3 thirds. Fencing: 4 young trees grew up" |
| **3. What you unlocked.** The technology tree, with the new branches lit up | What was learned in this mission | Mowing and Fencing light up |

Then the picture of the patch before and after, and one button: the next patch, or the map.

- **Say only what was counted.** "4 fenced trees grew up" is a fact. "Fencing saved the forest" is a guess. The numbers above are examples
- The current summary ranks up to three kinds of work by their replayed counts. Their units differ, so this is not a ranking of ecological importance
- **Keystone and most links are two things.** A keystone is a judgement with a reason, and links are a count. Say which one it is
- **An unused tool is not praised.** It still shows as unlocked
- **During play**, a tool that unlocks shows at once with one line. The last screen gathers them
- Between two beats there is only a short line, so that this screen stays special
- The tree can be opened from the campaign map at any time

## Is it true to life?

| In the level | What we know | Grade |
|---|---|---|
| Deer keep a thicket from becoming trees | Fewer trees grew on open plots than behind fences [K106]. Unfenced clearcuts in Pennsylvania were still shrubs after 45 years [K101] | Supported |
| Mowing three times | Penn State: multiflora rose takes ["3-6 mowings over a period of more than one year"](https://extension.psu.edu/multiflora-rose-control-in-pastures) [K256]. It says nothing about planting trees after | Supported for pastures. The rest is a game rule |
| Beavers need trees and a stream | They eat willow, birch and maple, and like slow streams narrow enough to dam [K89] | Supported |
| The flood kills trees, and birds use them | "Within a few years", and the snags are homes for cavity-nesting birds [K89] | Supported |
| Without beavers the creek runs dry | Beaver dams raised water storage in [Washington State](https://pubs.usgs.gov/publication/70233469). Nothing found for Pennsylvania. Say that the dam holds the water, not that every creek without beavers is dry | Partly |
| Trees alone bring the creek back | **Not found.** Do not claim it. In B the creek runs after rain, and only the dam holds the water | Open |
| 3 kinds, 4 beavers, every third turn | Game rules. The last two are used today | Invented |

## Reused, and new

| Need | Today | Work |
|---|---|---|
| Missions, story text before and after, retry, Wait | The campaign trial has them (`lib/campaign.ts`) | Reuse |
| Herd, weeds, volunteers, crew, hunt, fence, mowing | Built | Reuse |
| Species for ① | Lower Pennypack, creek | New deck, chosen from it |
| Species for ② | Beaver pond, with shrubs from the Meadow | New deck, chosen from them |
| Two campaigns side by side | One save key, and the page opens the first campaign | Second key, and a choice |
| Small map with a locked patch | The trial is a list | New screen |
| Last screen of a mission | The trial lists goals, species and turns (`MissionEnd.tsx`) | Extend: key species, work that counted, tree |
| "Needs volunteers", and work left out in a place | Work opens by chapter only | New rule |
| A dry creek with a thicket that becomes a pond | Thicket steps and water steps exist, never in one place | **New land, the largest part** |
| Beavers wait for trees, then dam | Four beavers can raise a low dam | Extend |

New rules apply to the campaign's own places only, under a new rules number. World map games, single patches, daily patches and all saves from rules 24 on replay unchanged. The new decks must stay out of the world map and the single patches.

## Build order

1. **Patch ① with plain text**: deck, "needs volunteers", save, small map with ② locked.
2. **Patch ②**: the new land with its three states, then the beavers.
3. **The story**: text and pictures, English and French.
4. **Test and balance**: the careful bot on 48 deals of each patch. Everyone should finish ①, and ② should be lost by planting without mowing, fencing or hunting. Then real players: do they understand why a yearly hunt is missing?

## Level 2, the coast

**Plan only.** On the first turn, spend the crew’s effort laying shell at the river mouth, or open a tidal pool and secure the sand before the first storm. The [walk notes](notes/2026-12-30-walk.md#level-2-the-coast) give the harbor reef a protective role. The size and reach of that protection are open design questions.

Use a fictional inlet inspired by [New York Harbor](maps.md#new-york-harbor). The lower river feeds the harbor. Its mouth opens onto a rocky shore, with a sandy beach above the pools. See the [coast sheet](sheets/coast.md) and [regional records](knowledge/new-york-harbor.md#dated-species-records-and-candidate-links). Species IDs below are candidates from that region. Records in separate bays do not establish one local community. The Soundview reef, Lower Bay beach and Gowanus street are examples to borrow from, with no assumed litter path between them.

### Four patches and the first choice

Open **harbor and coast** together. Finishing the harbor opens the river. Finishing the coast opens the beach. Leave the other starting patch available. A player can rush inland after one project or build both defenses first. Complete all four and face one shared storm. Allow a return to repair damage. All prices, delays, scores and thresholds below are invented for the first trial.

| Patch and problem | Candidate life | Work and unlock | Goal |
|---|---|---|---|
| Harbor · bare bottom and polluted water | Eastern oyster `invertebrate_eastern-oyster`, blue crab `invertebrate_blue-crab` | Learn artificial reef building. Lay shell for 4 effort, seed once for 3 or wait for settlement. Spend 2 to collect one litter load now. | Record wild young on two turns and retain older oysters. Bring visible litter down to one load or less. Unlock reef maintenance and the river. |
| Coast · exposed pools beside a broken reef | Bladder wrack `plant_bladder-wrack`, blue mussel `invertebrate_blue-mussel` | Learn to restore tidal pools. Spend 3 per pool to reconnect at the next high tide. Repair a low reef sill for 4. | Keep two pools occupied across two low tides. Unlock sand planting and the beach. |
| River · eroding tidal bank and a drain carrying rubbish | Smooth cordgrass `plant_smooth-cordgrass` at the salty edge, striped bass `fish_striped-bass` as a visitor | Plant two bank strips for 2 each. Fit a screen for 3 and empty it for 1 per storm, or press for a source reduction that costs 5 and starts two turns later. | Keep both strips through a flood and let at most one litter load reach the harbor over two storms. Unlock prevention for the whole inlet. |
| Beach · visitors cross bare sand | American beachgrass `plant_american-beachgrass` | Plant a strip for 2. It takes two turns to hold sand. Unlock signs, a footpath and fencing against people. Test a 2-effort sign against a 4-effort fenced path that leaves access open. | Keep two planted strips after a storm with an open route to the shore. Unlock repair of worn paths. |

### What crosses a boundary

- **Downstream.** Start with two litter loads in the harbor. Each storm sends one from the river. An empty screen holds one, then overflows until serviced. Source reduction skips the next incoming load each storm. Record incoming, captured and remaining loads separately. A closed river patch uses the untreated default so harbor-first can still succeed by cleaning.
- **From the sea.** Every third turn test storm pressure 2. A living harbor reef subtracts one from the surge reaching the river and coast, including the beach. The repaired coastal sill subtracts one locally at the pools and beach. Cap protection at the incoming pressure. A planted strip withstands one point. At two, lose one strip or a pool occupant. River rain still happens behind the reef. Resolve tide, litter, damage and then goals once per turn, including at visited patches. Warn before leaving an exposed place.
- **Across levels.** Retain automatic mowing from the meadow. Propose teaching both a meadow corridor and a fish ladder at the pond. The corridor would connect land habitat, while the ladder would let small fish pass a barrier upstream if the pond came first. Neither implies that Pennsylvania fish swim to New York. Carry learned techniques into the new level, recruit people locally and keep species and supplies local. No larval or fish transfer between coast patches until a route and species are documented.

### Evidence and limits

- [Soundview monitoring](knowledge/new-york-harbor.md) [K188] distinguishes stocking from wild settlement. Reuse the oyster patch’s shell, stocking, survey and age records. A [Maryland reef study](knowledge/pollution.md#what-bivalves-can-and-cannot-do) [K305] concerns nutrient cycling. Give oysters no credit for collecting trash. No local dose threshold, water safety claim or measured upstream flood reduction follows from either study.
- [Task 98](knowledge/pollution.md) [K290–K298, K320–K327] supports tracking catches and escapes separately. The drain study weighed mostly sediment and organic matter. Bin placement changed disposal and evidence for shoreline fencing is missing. Use fencing here only to direct visitors. [Gowanus](maps.md#new-york-harbor) [K186–K187] separates runoff prevention from old sediment cleanup. Leave chemical contamination and oxygen outside the litter trial for now. The [Piermont Marsh proposal](litter-rule.md) tests the river alone before the patches share a storm clock. Its local loads and victory condition replace the shared map assumptions for that test.
- [Tybee planting and monitoring](maps.md#2-the-coast) [K217–K219] and Virginia dune observations [K92] suggest measuring sand as well as plant survival. Site-specific sand gain, trampling and path effectiveness remain unknown. The rocky pool site, tidal exposure limits, reef type and species survival need field evidence. Check local salinity, settlement, food links, visitor disturbance and the direction and scale of surge attenuation before adding a deck. [Source register](knowledge/sources.md).

### Smallest test and delivery

First compare shell first, pool first and cleanup alone on the same tide, storm and recruitment sequence. Run the two starting patches, with counters for river and beach. Log turns to first living reef, litter escaping, losses per shore, effort left and time to recover. Expect earlier river protection from shell and earlier local relief from pools. Repeat with no recruitment. If either route strands the player, allow reseeding and retry. If shell always wins, shorten the sill repair delay or lower its cost before adding patches.

Reuse the campaign picker, bank plants, surveys and effort. A four-branch unlock graph is a medium change. A shared tide clock, revisiting patches, off-screen storm damage, litter accounting, sand and visitor access are larger new work. The current campaign advances one saved patch at a time. Prototype the shared clock before balancing. Version the campaign rules and save the route, shared events and local moves so undo and replay reconstruct all affected places. Leave single-patch saves unchanged.

### Decided by the player

January 2027. Where the plan above says otherwise, this applies.

- Level 2 is set in New York. A Scottish inlet is for a later level.
- Oyster reefs, and things like them, calm the surge behind them, wherever they are, not only at the river mouth.
- The coast aims to protect the beach from erosion: its reef shelters the beach beside it, and the tide pools stay part of the coast patch. Level 2 has no meadow or pond.
- Harbor pollution is visible litter coming down the river, as The Ocean Cleanup describes. Keep it small and easy: the level introduces the idea. Harder cases come later.
- People already walk everywhere on the beach and damage it. Fencing and a path are actions that steer where they walk and protect wildlife.
- The pond teaches the fish ladder, which brings life to it.
- The coast reef is a second oyster reef, and tide pools are restored on existing rock. Artificial reefs may appear in a later level.

### Decisions for the player

None open for level 2. The meadow and the pond belong to level 1, and a tie between them is [task 196](tasks.md#196-connect-the-meadow-and-the-fishing-pond).

## Later maps

Other places and lessons remain available for later maps.

| Theme | From |
|---|---|
| Grassland that needs care | Meadow |
| Light and shade | Backyard wood |
| Floods that reach people downstream | Lower Pennypack |
| Reeds, tides and old dams | Tinicum Marsh |
| Hedges, mud and salmon | Élorn valley |
| Building a reef | New York Harbor |

## Still open

The campaign needs no last scene.
