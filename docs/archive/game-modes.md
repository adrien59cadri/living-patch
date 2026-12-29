# Game modes, and how Play is laid out

A plan from December 2026. Steps 1 to 4 are built. A world patch links back to Play, World and its region. It answers two questions: which games belong together, and how the screens show it. The [roadmap](../roadmap.md#next) says what comes next.

## What was unclear

- Three modes sit side by side as equal tabs: Today's patch, Long game and Let them come. The map and the campaign are links beside them. Nothing says what adds up to something bigger
- **An ordinary Long game counts for the map too**: it helps neighbors, opens streams and learns steps of the tech tree. Yet the map itself only starts "Let them come". So one place can hold two games that both feed one world
- `/play` is a game, a menu and the settings of a new game at once

## The rule

**A world is played in one mode: Let them come.** Everything else is a single patch that stands alone.

| | Single patch | World | Story |
|---|---|---|---|
| **In one line** | One patch, for its own sake | Many patches that help each other | The same kind of game, told in missions |
| **Games** | Today's patch, Practice, Long game | Let them come | Let them come |
| **How life comes** | You pick cards | You care for the land, animals come by themselves | As in the world |
| **How long** | 5 to 10 minutes, or as long as you like (Long game) | Weeks, a few turns at a time | Six missions a year |
| **Carries over** | Nothing but scores | Streams, corridors, seed, nursery, tech tree, places that open | Only within the story |
| **The order of places** | Any | A strategy: see [map progression](../roadmap.md#map-progression) | Set by the story, with a choice after each mission |
| **Difficulty and pace** | Chosen for each game | Chosen once, when the world begins | Set by the story |

- **Why Let them come for the world**: what crosses between patches is animals that come by themselves. That is the subject of this mode, while in a Long game a neighbor's animals compete with the cards
- **Why not the Long game**: two kinds of game in one world blur what a step on the map is worth, and one can be used to feed the other. It is still the best place to learn how species link, so it stays, as the long form of a single patch
- **Names**: "skirmish" is clear to people who play strategy games, but odd for tending land. **Single patch** says the same. "World" is the open campaign, "Story" is the trial campaign of today

## The screens

```
Play
├─ Go on: Tinicum Marsh, turn 23  (the last game, whichever kind)
├─ Today's patch                  5 minutes, the same for everyone
├─ Your world                     3 of 5 places started · 1 of 2 rivers free
│   ├─ Eastern Pennsylvania  →  map  →  patch
│   ├─ France (in progress)  →  map  →  patch
│   └─ Tech tree · Restart
├─ Single patch                   Long game · Practice
├─ Story (trial)                  Bring the creek back: mission 2 of 6
└─ Achievements · How to play · In real life
```

- **One page for each level**, and a line at the top that says where you are and leads back: *World › Eastern Pennsylvania › Pennypack Creek valley*, or *Single patch › Long game › Meadow*
- **Within a patch nothing changes.** The game screen, cards and views stay as they are
- **What a mode can't do is not shown in it**: no streams, corridors or shared nursery in a Long game
- **The first visit** still goes straight to the guided first patch. After it, Today's patch comes first and Your world second

| Address | Page | Today |
|---|---|---|
| `/play` | The menu above | The game itself |
| `/play/today`, `/play/practice` | Today's patch, practice | Tab on `/play` |
| `/play/long` and `/play/long/:place` | Pick a place, then the Long game | Tab on `/play` |
| `/play/world` | All regions, combined progress | None |
| `/play/world/:region` | The map of a region | `/play/map` |
| `/play/world/:region/:place` | The patch | Tab on `/play` |
| `/play/story` | The missions | `/play/campaign` |

Old addresses lead to the new ones, so links keep working.

## What happens to games already begun

- **No game is lost and none changes.** Saves, replays and short codes keep their place, seed, mode, rules and help
- A Long game that helps a neighbor today goes on helping, also when the same patch is restarted. A new one stands alone, and the page of an older game says so
- Streams already opened, corridors made and steps learned stay, whichever mode did it
- Achievements stay, and say which mode a score comes from

## Restarting

| Action | Where | Effect |
|---|---|---|
| Restart this patch | Long game → New game | Replay the same starting deal in the current mode. |
| New patch | Long game → New game | Replace that game with a fresh deal. |
| Restart map | Regional map | Clear the world games, connections and learning for the named region only. Preserve every other region. A Long game is a [single patch](game-modes.md), so it is restarted on its own page. |
| Restart world | World overview | Clear the world games of every region, including disabled maps, along with corridors, stream openings, ladders and map learning. |
| Clear achievements | Settings | Clear recorded high scores and firsts while keeping all playable progress. |

Before confirming a reset, name the affected places and explain what stays. Preserve daily games, campaigns and the Life List throughout. Only Settings clears achievements.

## Steps

Each can be shipped by itself.

1. **The menu and addresses.** `/play` becomes the menu, each mode gets its own page, and the line at the top says where you are. No rule changes
2. **World overview and resets.** Built, see [restarting](#restarting). Restarting a map clears its Let them come games. A Long game is restarted on its own page
3. **One mode for the world.** Built, with rules 21: new Long games no longer give or take help, and their world actions are gone. Since rules 22 a whole world also has one difficulty
4. **Places that open as you go.** Built, and tested with a bot ([how](../game-design.md)). Whole maps that open are [later](../roadmap.md#map-progression)
5. **Story in the world.** Later: missions as a colored line on the map. Its patches stay apart from yours

**How to judge step 1**: someone new finds Today's patch in one tap, and someone with a world is back in their patch in one tap. That is no more than today.

## Decided, December 2026

1. New Long games stop counting for the world (step 3). Those already begun keep what they have
2. The name is "Single patch"
3. One difficulty for a whole world, so that scores and the order of places compare
