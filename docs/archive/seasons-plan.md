# Seasons, spread and stores: a plan

**On hold.** Decided in December 2026: leave seasons out of the game for now. They add a lot of rules, and need much more data on each species. This page is kept for later.

A proposal, backed by a simulation. None of it is in the game. `game-design.md` describes the game as it is; [roadmap](../roadmap.md) is the wider plan.

**In short**: one game becomes one year. The season decides which animals are around, what there is to eat, and how well new plants take. Winter is the exam. Spread, a seed bank and water storage come in after that, and spread only becomes a big part of the game on the map.

## What each idea does

| Idea | Rule | Where |
|---|---|---|
| **Who is here** | Animals can be brought in only while they are around. Summer birds leave in fall, juncos and white-throated sparrows arrive. One that leaves or sleeps keeps its place in the patch and needs no food | Card game, step 1 |
| **What there is to eat** | Each food has its months: nectar while plants bloom, fruit in summer and fall, seeds in fall and winter, insects while they are active | Card game, step 1 |
| **Winter is the exam** | One turn long. Every animal still awake needs winter food, or it leaves. The patch that is left is scored | Card game, step 1 |
| **How well plants take** | Spring and fall are planting time. A plant put in during summer is slow to root, unless there is stored water. In winter you plan, you don't plant | Card game, step 2 |
| **Water storage** | Spend effort on a pond or rain barrel before summer. It stops the drought, and summer planting then works as well as spring | Card game, step 2 |
| **Seed bank** | Plants that get through fall leave seeds in the soil. If one is lost, it comes back in spring | Card game, step 3, once games last more than a year |
| **Population** | A plant grows from a few to many, and more of it feeds more animals. Shown as one, two or three leaves on the card | Card game, step 3 |
| **Spread** | Each fall, plants seed nearby tiles. How far depends on how the seed travels: roots and ants one tile, wind two, birds anywhere, trees slowly | Map |

### What a year looks like
Ten turns, as now: **spring 3, summer 3, fall 3, winter 1**.
1. **Spring**: nectar and insects. Spring flowers bloom only now
2. **Summer**: most animals are here. The drought comes in the middle, and is announced in spring
3. **Fall**: fruit, seeds and acorns. Last planting before the exam
4. **Winter**: who still has food? Cards show a snowflake when they feed something in winter

A strip above the patch shows the four seasons. Each card shows four dots for its seasons, so nothing has to be remembered.

## The simulation
`app/sim/seasons.sim.ts` plays 45 real daily puzzles under nine sets of rules. `app/sim/spread.sim.ts` spreads plants over 16 tiles, 300 times for each case. Run both with `cd app && npx vitest run -c sim/vitest.config.ts` (about 20 seconds).

Shares are of the best score a search could find. "Another order" plays the cards of the best game in a random order: the lower it is, the more timing matters.

| Rules | Careless play | Planning ahead | Best cards in another order | Animals and plants lost, careless / best |
|---|---|---|---|---|
| No seasons | 53% | 59% | **90%** | 2.5 / 0.8 |
| 1: guests and food by season | 51% | 58% | **78%** | 3.0 / 1.6 |
| 2: and rooting time | 51% | 56% | 77% | 3.4 / 1.8 |
| 3: and population | 58% | 63% | 79% | 3.4 / 1.9 |
| 4: and water and seed bank | 56% | 65% | **72%** | 3.4 / 1.2 |
| 5: the same, starting in fall | 56% | 63% | 74% | 4.2 / 0.9 |
| 6: the same, with chance in place of rooting time | 42% | 56% | 54% | 2.6 / 0.8 |
| 7: the same as 4, winter one turn long | 53% | 64% | 76% | 3.4 / 1.2 |
| 8: the same as 1, winter one turn long | 48% | 57% | 83% | 3.0 / 1.6 |

### What it says
- **Seasons make timing matter.** Without them, the right cards in any order give 90% of the best score. With seasons of food and guests that drops to 78%, and with water and seeds to 72%
- **Don't roll dice for whether a plant takes.** With chance, the same good player's scores on lucky and unlucky runs were 62% of the average apart. Show success as time to root, which can be planned for
- **Rooting time adds little by itself** (78% to 77%). It earns its place only with water storage, which gives a way around it
- **Population helps careless players most** (51% to 58%), because it rewards you for doing nothing. It needs a cost or a limit, such as room in the patch
- **Water and the seed bank reward planning**: the gap between planning and careless play grows from 5 points to 9
- **A one-turn winter works.** Timing matters slightly less than with three turns, and the game stays at ten turns (16 since)
- **Starting in fall also works**, and punishes careless play more. Keep it for a harder mode

### On the map
| After | 1 year | 3 years | 5 years | 8 years |
|---|---|---|---|---|
| A plant spread by wind reaches | 13% of tiles | 43% | 93% | all |
| The same, only on its own kind of land | 13% | 34% | 44% | 44% |
| A tree | 8% | 14% | 22% | 39% |
| An invasive plant, nothing else planted | 13% | 41% | 92% | all |
| The same, beside three native plants | 13% | 42% | 47% | 47% |

- **Spread needs years.** Within one year it is one extra tile, so it does little in today's card game. On the map, three to five years is a game
- **Keep plants to their own land**, or one good spreader covers everything
- **Filling the ground holds back invasives**: they stop at about half the tiles instead of taking all of them. That is a true and useful lesson
- **Pulling is too strong**: one pull a year was enough to clear the invasive plant. On the map it should cost more, or leave seeds behind
- **The seed bank matters after a disaster**: after a flood in year four, plants spread by wind held 80% of tiles a year later with it and 69% without

### How far to trust it
- The months for each kind of food are a guess from the kind of link, not from sources. This is the weakest part
- The players are simple programs, not people. Differences of 2 or 3 points mean nothing
- In most sets of rules careless play got more than 50%, the limit the game allows. The puzzle check must use the season rules too
- The distances on the map are made up

## What the data needs first
All the valley's species have seasons, which is enough to try step 1. Two gaps:
- **Food by month.** By the guess above, 13 of the 58 animals awake in winter have no food in the data, among them the robin, bluebird, Carolina wren, downy woodpecker, mourning dove and mallard. In spring it is 20 of 127, partly because seeds are assumed to be gone by then. These need sourced winter foods, starting with the 13
- **Too many "year-round" labels.** Nearly half the species have it, including trees and shrubs. Bloom and fruit months would be more useful for those
- For the map: **how seeds travel** (wind, ants, birds, squirrels, roots), with a source for each plant

## Order of work
1. **Data**: winter food for the 13 animals (*looked up, see [research notes](../knowledge/research-notes.md)*), bloom and fruit months for the plants that feed most animals
2. **Step 1**: seasons for guests and food, a one-turn winter, the season strip and dots. Use rule set 8. Go on only if careless play stays under 50% and people can say why an animal left
3. **Step 2**: rooting time and water storage together, never one without the other. The drought becomes a summer event
4. **Step 3**: population with a limit, and the seed bank, once a patch can last for more than one year
5. **Map**: spread, on three to five years of four seasons each

Each step: play four months of puzzles in the tests, update `game-design.md`, start a new score list because old scores can't be compared, and add a line to How to play.

## Keeping a player's profile
**Already kept, in the player's own browser**: life list, sightings, best scores, today's game, settings and chosen place. Settings can also download the life list as a file and restore it.

**Its limits**: it stays on that one browser, and is lost if the browser's data is cleared. Safari can clear it after seven days without a visit, unless the app was added to the home screen.

| Step | What | Needs a server? |
|---|---|---|
| 1 | A **profile page**: species seen, species brought in, best scores, days played | No |
| 2 | **One backup file** for everything, with scores and progress, not only the life list. Opening it on another phone moves the profile | No |
| 3 | Ask the browser to **keep the data**, and suggest adding the app to the home screen | No |
| 4 | The same profile on every device, by signing in | Yes, plus a privacy policy |

Do 1 to 3 with the field journal. Leave 4 until people ask for it. A patch that lasts for years makes the backup file more important, so build it before that.
