# The story campaign

Design for a campaign of its own, separate from the world map. Nothing here is built. First map designed by the player, December 2026.

**Why separate** (the player): the world map is a mix of everything, without one cohesive story. Here the story comes first, and each map and patch is made to serve it.

**Parts marked ✍️ belong to the story.** The player gives its direction. Until then they say only what the land does. Numbers are proposals to test, unless a source is linked.

## What is separate, and what is shared

| | Story campaign | World map |
|---|---|---|
| Places | Its own, made for the story | As today |
| Opens | One patch after another, then one map after another. Only the first patch is open at the start | As today. The story locks nothing there |
| Saves | Its own | As today |
| Work the player knows | Learned in the story, for the story | [Learning tree](learning-tree.md) |

They share the species, links, sources, pictures and rules of the simulation. The older trial, [Bring the creek back](campaign.md), keeps its missions and saves. Whether to retire it is decided once this one can be played.

## Map 1: the starting level, two patches

```
 ① Creek ───────────► ② Dry creek 🔒 ───► map complete, opens the next map (to be decided)
 upstream              downstream
```

Both are invented places on a small stream in eastern Pennsylvania. The second opens when the first is stable. When the second is a beaver pond, the starting level is complete and another map opens. Which one is **to be decided** by the player. Patch ② lies downstream because young beavers ["usually travel downstream to look for their own territories"](https://www.pa.gov/agencies/pgc/wildlife/discover-pa-wildlife/beaver) [K89]: the water and the beavers come the same way.

**What the level teaches.** Patch ①: take away what does the harm, and the land recovers. Patch ②: prepare the land, and an animal finishes the work.

### What people can do

| Work | Needs | ① Creek | ② Dry creek |
|---|---|---|---|
| Plant | – | ✅ | ✅ |
| Invite volunteers, who also add effort for planting | – | Learned here | ✅ |
| Pull weeds | Volunteers | Learned here | ✅ |
| Automatic weeding | Volunteers, then training | Learned here | ✅ |
| One-off hunt | Volunteers | Learned here | ✅ |
| Yearly hunt | Volunteers, then a one-off hunt | Learned here | ❌ The land is only passing through |
| Mow a third | Volunteers | – | Learned here. Never automatic |
| Fence a plant | – | – | Learned here |
| Build or mend a dam | – | ❌ | ❌ **The beavers build it** |

What was learned in ① is known in ②, but volunteers are invited again. Work that is not open yet shows what it needs, such as "🔒 Invite volunteers first". Work marked ❌ says why it is missing.

### ① The creek

**Start.** Few kinds of plants, many deer (herd of 6, the most there can be), and two weeds on the banks: Japanese knotweed and multiflora rose. A few hardy trees still stand.

**The problem to discover.** What you plant gets eaten. Weeds take the space that deer clear. So the order matters: people, then deer and weeds, then plants.

| Beat | The player | Done when | Story |
|---|---|---|---|
| 1. An empty bank | Plants, sees it eaten, invites volunteers, hunts and weeds | Herd at 2 or fewer, no weeds for 3 turns, 3 kinds of plants that hold the bank | ✍️ Who asks for help, and why this creek |
| 2. Life returns | Fills the food web, trains volunteers, sets up the yearly hunt | 8 kinds of animals, then **5 quiet turns** in a row | ✍️ The first animal that comes back |

**Stable** means those 5 quiet turns: nothing lost, no weed spreading, and the herd held low. The goals are modest on purpose. Finishing opens ②.

### ② The dry creek

**Start.** A drained creek bed in a thicket of multiflora rose. Rain runs off and leaks away. Fewer deer (herd of 3, just enough to eat one plant a turn).

The land changes in three states, and the screen always shows all three with what the next one needs:

| State | Looks like | To get to the next |
|---|---|---|
| **A. Thicket and dry creek** | Rose and scrub, cracked bed | Mow a third, three times, and plant trees in what was opened |
| **B. Creek banks with trees** | Willow, birch and maple over a small creek | 3 kinds of bank trees thriving, so that beavers find food. They come by themselves |
| **C. Beaver pond** | Dam, open water, dead trees standing | 4 beavers build. The water rises one step every third turn, from wet meadow to marsh to pond |

| Beat | The player | Done when | Story |
|---|---|---|---|
| 3. The thicket | Mows, a third at a time | All three thirds opened | ✍️ Why the creek ran dry |
| 4. Young trees | Plants, fences, hunts once if needed | 3 kinds of bank trees thriving | ✍️ Waiting. Doubt? |
| 5. The builders | Watches, keeps weeds out, chooses plants for wet ground | 4 beavers, at least a marsh, 4 kinds of water life, 5 quiet turns | ✍️ The beavers arrive, and people step back |

**Three choices that make it a game**

- **Mow, then plant at once.** An opened third with no young tree grows shut again after 4 turns. A planted third is not mown again, so mowing never cuts the player's own trees.
- **Fence or hunt.** A fence saves one plant, cheaply. A one-off hunt helps every plant, but the deer come back. A yearly hunt is not offered: once the ground floods, the young trees no longer need it.
- **Which trees.** Black willow, silver maple and river birch are all beaver food in our data. Beavers cut some of them, and the flood kills others. That is a gain, not a mistake: dead trees give birds holes to nest in. Say so **before** the water rises.

**Losing.** No game over. If trees run out, the beavers leave and the water falls back to B. Replanting brings them back. A beat can be tried again from its start.

## Is it true to life?

| In the level | What we know | Grade |
|---|---|---|
| Deer keep a thicket from becoming trees | Fewer trees grew on open plots than behind fences [K106]. Unfenced clearcuts in Pennsylvania were still shrubs after 45 years [K101] | Supported |
| Mowing three times | Penn State: multiflora rose takes ["3-6 mowings over a period of more than one year"](https://extension.psu.edu/multiflora-rose-control-in-pastures) [K256]. It says nothing about planting trees after | Supported for pastures. The rest is a game rule |
| Beavers need trees and a stream | They eat willow, birch and maple, and like slow streams narrow enough to dam [K89] | Supported |
| The flood kills trees, and birds use them | "Within a few years", and the snags are homes for cavity-nesting birds [K89] | Supported |
| Trees bring the creek back | **Not found.** Do not claim it. In B the creek runs after rain, and only the dam holds the water | Open |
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
| "Needs volunteers", and work left out in a place | Work opens by chapter only | New rule |
| A dry creek with a thicket that becomes a pond | Thicket steps and water steps exist, never in one place | **New land, the largest part** |
| Beavers wait for trees, then dam | Four beavers can raise a low dam | Extend |

New rules apply to the campaign's own places only, under a new rules number. World map games, single patches, daily patches and all saves from rules 24 on replay unchanged. The new decks must stay out of the world map and the single patches.

## Build order

1. **Patch ① with plain text**: deck, "needs volunteers", save, small map with ② locked.
2. **Patch ②**: the new land with its three states, then the beavers.
3. **The story**: text and pictures, English and French.
4. **Test**: the careful bot on 48 deals of each patch. Everyone should finish ①, and ② should be lost by planting without mowing, fencing or hunting. Then real players: do they understand why a yearly hunt is missing?

## Later maps

Not designed. The next map waits for the player's decision. These places and lessons are ready to borrow, in any order the story needs:

| Theme | From |
|---|---|
| Grassland that needs care | Meadow |
| Light and shade | Backyard wood |
| Floods that reach people downstream | Lower Pennypack |
| Reeds, tides and old dams | Tinicum Marsh |
| Hedges, mud and salmon | Élorn valley |
| Building a reef | New York Harbor |

## Story: what is needed ✍️

1. **Who is the player?** A neighbor, a ranger, someone who inherited land?
2. **Who else is there?** One person who returns on every map carries a story well.
3. **Why did the second creek run dry?** An old ditch, a road, trapped-out beavers? It must fit the "leaks away" start.
4. **Tone, and the last scene** of the whole campaign.
