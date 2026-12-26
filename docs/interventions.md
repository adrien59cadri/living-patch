# What the player can do: an audit

A review and a proposal, December 2026. Nothing proposed here is built. `game-design.md` has the rules as they are.

## What there is now

Nine moves, besides ending the turn. "Used" is the share of 90 daily games in which the computer's best-found game used the move. It looks for points, not fun, and it isn't a study of players.

| Move | Effort | Answers | Used |
|---|---|---|---|
| Add a species | varies | Everything | Always |
| New cards | 1 | A bad hand | Not measured |
| Invite volunteers | 6, 9, 12 | Too little effort | 98% |
| Reduce the herd | 3 | Deer | 69% |
| Brush wall | 4 | Deer | 36% |
| Fence a plant | 1 | Deer | 26% |
| Yearly hunt | 7 | Deer | **0%** |
| Pull out an invasive plant | 2 and up | Invasive plants | Not measured |
| Get ready for flood or drought | 3 | Setback | 2 of the 56 days with one |

A living bank of trees, which is a result of what you plant rather than a move, stood at the end of 8 of the 14 flood days.

## What that shows

1. **Four of the nine answer deer.** Pests, drought and blight have no move of their own except paying before a drought.
2. **Almost every move stops something bad.** Only adding a species makes something good happen, and that is picking a card.
3. **Two moves are close to dead.** The yearly hunt costs too much to pay back in 16 turns, though it may suit the long game. Paying to be ready gives up a 10-point bonus.
4. **Volunteers are not a choice.** Nearly every good game takes them.
5. **Nothing changes the land.** Real restoration is mostly that: water, wood, soil and mowing.

## Proposed: moves that make a place, not only defend it

Each one changes a condition, and the change is what helps species. None is a new system: each uses links or habitats already in the data. Costs would be set by simulation.

| Move | What it would do | Uses | Ready? |
|---|---|---|---|
| **Put up nest boxes** | Birds that nest in holes can grow beyond what natural holes allow. Stands in for a woodpecker | `nest_boxes` on 12 species, each with its source [K28, K29, K30] | **Built** for the long game |
| **Leave dead wood** | Woodpeckers, salamanders and fungi find food and cover | Needs a list of what uses dead wood, with sources | Needs data |
| **Dig a pond** | Pond species feel at home on any land, and those not dealt join the pile | The `pond` habitat, without fish [K26, K27] | **Built** for the long game, chapter 2 |
| **Stop mowing** | Meadow plants come up by themselves for a few turns | The `field` and `meadow` habitats | Data is there. Needs a source |
| **Release beetles** | Slows the hemlock woolly adelgid, as the state does [K16] | The pest rules | Only for that pest |

**And tidy what exists**
- Show the yearly hunt only in the long game, or make it cheaper
- Make getting ready for a drought something you see, such as mulch or shade, instead of a payment
- Keep to about six buttons at a time: show a move only on days when it can matter

**Order**: nest box first, as it is small and tests the idea. Then the pond, which gives the new water plants and fish a place on any day.

[K16] is in [`knowledge/sources.md`](knowledge/sources.md). Soil, stream repair and mowing are not covered there yet and need sources before they are built.

## Later: change the land itself

Adrien's idea, December 2026: dams like a beaver's, felling and draining, done by the player or by an animal. Not decided or built.

**The idea**: a patch gets two things that can change, **how wet** and **how open** it is. Every change has winners and losers, which no move has today: pond and boxes only help.

| Change | By you | By an animal or by itself | Gains | Loses |
|---|---|---|---|---|
| **Wetter** | Build a small dam like a beaver's | A beaver, once it has enough to eat | Wetland and pond life | Trees and plants of dry ground |
| **Drier** | Drain | A dam nobody looks after washes out in a flood | Plants of dry ground | Wetland life |
| **More open** | Fell a few trees | Beavers, pests, blight, storms | Meadow plants and what lives on them | Species of deep woods; invasive plants may come in sooner |
| **More shade** | Plant trees | Trees grow in when nothing holds them back | Species of the woods | Meadow plants |

- **The beaver is the best start.** It is already a card, with eight species that use what it makes. Your dam costs effort and needs upkeep. A beaver does it for free, but where it likes, and it eats your trees.
- **Draining fits better as how a patch begins** than as a move. A game could start on drained or cleared land, and bringing the water back is the goal. Draining as a move can stay, with its price visible.
- **It could give chapter 2 its aim, and the marsh a project**: a marsh has no use for a pond, but water that rises and falls matters there.
- **No map needed at first**: two dials on the whole patch would test it. Tiles come later, see `game-plan.md`.

**What to read before building** (found by search, not read yet, so not graded)
- Maryland DNR on [beavers and small dams](https://news.maryland.gov/dnr/2021/01/01/leave-it-to-beavers-keystone-species-provides-nature-based-restoration), the closest to the valley. Early findings
- [Big Spring Run](https://www.epa.gov/sites/default/files/2016-01/documents/pa_bigspringrun.pdf), Lancaster County, PA: old mill mud dug out, and a wet meadow came back
- Most measured results for dams like a beaver's come from western streams, such as [Bridge Creek, Oregon](https://www.nature.com/articles/srep28581)
- Still missing: closing ditches in the mid-Atlantic, felling and what follows, and which of our species flooding kills

## Later: a mode where species come by themselves

You never pick an animal. You plant, dig, leave wood and manage deer, and species turn up when the place suits them. It fits the promise in `game-plan.md`: *you don't collect animals, you make a place they choose*.

**How a turn could go**
1. You spend effort on land and plants only
2. At the end of the turn, up to two species arrive from those whose needs are met
3. Some leave when their needs stop being met, as today
4. Two or three silhouettes show who is close, and the one thing each still lacks: "Wood duck: needs a tree hole"

**What we already have**: what each animal needs, how many there is room for, leaving, and the daily puzzle. The long game already runs without an end.

**What is missing**: conditions other than food, homes and habitat (dead wood, open water, mowing), and an order of arrival that feels fair rather than random.

**The main risk** is waiting without knowing why. The silhouettes are what prevents it, so they come first.

**Undecided**
- Should invasive species also come by themselves when the ground is bare or deer are many? It is true to life, and makes trouble something you caused
- Is chance involved, or does a species always come when its needs are met? Always is easier to learn from
- Points, or a field journal of who came?

**Being tried out** as "Let them come" (see `game-design.md`): a beta switch on the long game that hides animal cards and lets animals arrive, using today's rules and moves. If it is fun with only plants, the new moves will make it better. If not, we learn that before building them.
