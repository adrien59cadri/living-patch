# The learning tree: a plan

December 2026, from the player's ideas. **Nothing here is built.** Today's [tree](../app/src/lib/tree.ts) has three branches for the whole map.

**In short**
1. Each family of actions gets a branch, from what a small team can do to what a funded team can do
2. Chapters open the steps, like the ages of a strategy game
3. A map adds steps that only it can teach
4. In a new game you may **bring one thing you know**, ready from the start

## Branches and chapters

**Bold** is in the game today, in the chapter where it opens now ([list](../app/src/lib/actions.ts)). The rest are ideas. [Task 137](tasks.md#137-what-a-small-team-and-a-funded-team-can-do) looks for sources, and a step without one is dropped.

| Branch | Chapter 1, a small team | Chapter 2 | Chapter 3 | Chapter 4, a funded team |
|---|---|---|---|---|
| 🙋 People | **Volunteers** | A group with a job of its own | A second one | Something of the place's own |
| 🌿 Weeds | **Pull by hand** | **Trained group** | | |
| 🌱 Plants | **Plant cards** | **Collect seed** | **Nursery** | |
| 🦌 Deer | **Cull**, **fence a plant** | **Yearly hunt** (from the start where animals come by themselves) | **Deer fence** | |
| 🌊 Water | **Mend, outlet, drain** | **Pond**, **dam the creek** | | |
| 🏞️ Banks | **Protect the patch**, live stakes | | Rebuilt bank | |
| ☀️ Open land | **Mow**, **cut or kill a tree** | **Mowing plan**, **gaps kept open** | | |
| 🔎 Who lives here | Walk and count | Traps with cameras, sound recorders | | DNA from water |

- **Dearer is not simply better.** A step gains one thing and gives up another. A small team can finish every place without the last column
- **Effort stands for money and hands**, as today. No second currency until a trial shows that one is needed
- **Volunteer levels do something new.** More effort alone hardly helps ([measured](simulation-audit.md#volunteers-that-level-up-with-each-chapter-rules-24-december-2026)). The first group is there from the start
- **Not every branch in every place.** A branch shows only where the place has work for it

## What a map adds

After the four chapters, the tree of a map continues with what [only it teaches](campaign-map.md#what-each-map-teaches).

| Map | Its own steps |
|---|---|
| Pennypack | **Shared nursery, open streams, corridors** |
| Delaware | Work with the tide, mussel beds, an old dump kept in place |
| Élorn | Joined hedges, water shared between a reservoir and fish |
| New York Harbor | Reefs that renew themselves, rain gardens |

## Bring one thing you know

Tried outside the game's code: 24 deals in each of seven places, with a simple careful player. "Finished sooner" compares chapter 4 with a first game on the same deal.

| In a new game | Finished sooner, same, later, of 168 | Verdict |
|---|---|---|
| Known jobs are for sale from chapter 1, usual price, bought at once | 30, 35, 103 | **A trap.** 20 effort on training is 20 not spent on plants |
| The same, bought from turn 8 | 27, 45, 96 | No better |
| The same at half price | 53, 56, 59 | No help |
| **The trained group is ready** | 90, 57, 21 | **Works.** Clearest in the Meadow and Lower Pennypack |
| **The nursery is ready** | 62, 80, 26 | **Works.** Clearest in Lower Pennypack and Tinicum |
| Everything is ready | 123, 26, 19 | **Too much.** Of three places tried without any care, the Meadow and Lower Pennypack then finish on all 24 deals |

So the player picks **one** thing they have used before, and it is ready at the start. It is a choice, as different places want different things, and a first game never needs it.

- **Used once is known**, for good and on every map. Jobs that only fit one kind of land are offered only there
- **To bring**: trained group, nursery, yearly hunt, mowing plan or kept gaps. The last three were not measured alone. Not the deer fence, until it is
- **Saved with the game**, next to the [help from neighbors](implementation.md), so that it plays back the same. The world map shows that a patch was helped
- **Never in daily patches**, which stay equal for everyone. Achievements still count, and "without help" could be one of its own

**Limits.** The player in the test buys as soon as it can. A person may time a purchase better.

## How it looks at 360 px

One branch is one row that scrolls sideways, with four circles joined by a line, under the headings 1 to 4. Done is filled, open has a border, closed is dashed, as today. Only branches with work in this place show in a game. The map page shows them all.

```
          1       2       3       4
🙋 People ●───────○┄┄┄┄┄┄┄◌┄┄┄┄┄┄┄◌
🌿 Weeds  ●───────●
🦌 Deer   ●───────○┄┄┄┄┄┄┄◌
```

## Steps, each merged alone

1. [Task 138](tasks.md#138-show-the-tree-by-chapter): show today's actions as a tree by chapter. No rule changes
2. [Task 139](tasks.md#139-bring-one-thing-you-know): bring one thing you know. A rule for new games
3. [Task 140](tasks.md#140-volunteer-levels-that-do-something-new): volunteer levels. A new rules version
4. New steps for banks and surveys, one at a time, once [task 137](tasks.md#137-what-a-small-team-and-a-funded-team-can-do) has sources

## For the player to decide

1. Bring **one** thing into a new game? The reviewer recommends it
2. Volunteer levels as above, with a first group from the start?
