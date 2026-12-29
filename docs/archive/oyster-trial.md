# Two reefs, one boat

A design for a small trial, December 2026. Retired when the reef joined the map. Evidence: [New York Harbor](../knowledge/new-york-harbor.md). Built in [#160](https://github.com/adrien59cadri/living-patch/pull/160).

**Archived.** The player prefers the reef as an ordinary patch on the map ([#206](https://github.com/adrien59cadri/living-patch/pull/206)). What follows explains the trial.

**Why it was not a full place.** Build a Patch runs on who needs whom. For the reef, no source shows an animal that leaves once the reef is gone, and nothing says how much food an oyster needs. So this trial asks the question the harbor does have evidence for, with its own few rules. It takes about 3 minutes.

**The question.** Two reefs ask for your one boat of young oysters. At one, young may arrive by themselves. Which reef can live without you?

## How it plays

Eleven years. For six you work, then you choose one reef that keeps getting the boat, and watch five more years. **You win when both reefs are alive at the end.**

Two crews a year:

| Work | Crews | What it does |
|---|---|---|
| **Send the boat** | 2 | Young oysters on shell, for one reef |
| **Lay bare shell** | 1 | Room for young that arrive by themselves |
| **Survey** | 1 | Counts grown oysters, and the young that arrived |

- **What is hidden**: whether young arrive at a reef. Usually at one of the two, sometimes at both or neither. It is dealt anew each game
- **A survey can't tell whose young they are** on a reef that got the boat the year before. This happened at Head of Bay in 2025. So leave a reef alone for a year before you count there
- **A bad year brings few young.** One count of zero is no proof
- **Shell wears away**, and living oysters add a little. Without room, nothing can settle
- **At neither reef**: one boat can't keep two reefs. The end says so, and that you saved one. It is no mistake of the player

**On the screen**: two reefs side by side, each a row of shell with oysters on it. Three colors with a mark each: brought by boat, arrived by itself, not known. At the end, both reefs year by year, with what was hidden.

**What it must not say**: the reefs are invented, and carry no names of real places. The real ones are one tap away, on [In real life](../places.md). A win means "alive for five years here", never "restored".

## Does looking pay?

Tested with 600 identical deals per strategy in reef.test.ts. Boat young fill space after survival and before wild arrivals. The survey strategy alternates laying shell and surveying both reefs, remembering positive counts. Blind strategies ignore counts. The final five years always use a single destination.

| Way to play | Both reefs alive |
|---|---|
| Boat to the same reef each year | 39% |
| Boat to each in turn | 42% |
| Anything at random | 51% |
| Bare shell at both, then guess | 51% |
| **Shell, survey both, then act on it** | **82%** |
| Knows the answer from the start | 82% |

The games that can't be won are those where young arrive at neither reef, one in six. The first version, scored by counting oysters, failed this test: sending the boat to each reef in turn did as well as looking. Counting which reefs are alive is what makes the question matter.

**The rules that gave these numbers.** All are invented and may be tuned, as long as looking stays clearly ahead:
- A reef starts with 4 shell and 8 grown oysters. Each shell has room for 10. Laying shell adds 1.4, up to 10
- The boat brings 14 young, or as many as there is room for
- Each year, in this order: 70% of the grown oysters live on. Half of the young grow up. New young settle, up to the room left: 20 × the luck of the year × (room ÷ 25, at most 1), and none at a reef where they don't arrive. Then shell shrinks to 92%, plus 0.004 for each oyster
- Luck is 0.1, 1, 1 or 1.6, the same for both reefs
- Young arrive at one reef in 4 of 6 games, at both in 1, at neither in 1
- Alive means 16 oysters or more after the last year. A survey finds that young arrive from 4 up

**Known weakness**: a player who has learned to look first has solved it. That is fine for a trial, and the reason not to grow it before someone has played it.

## What to learn from it

1. Does a player tell oysters that were brought from oysters that arrived, without help?
2. Is waiting five years tense or dull?
3. Would they play again, with a third reef or a nursery to supply?

If yes, the next step is a shore with more reefs, where shell has to be saved a year ahead. If not, the oyster stays in the catalog and the next place is a different one.
