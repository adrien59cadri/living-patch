import { describe, it } from 'vitest';
import { buildPuzzle, costOf, dailySeed, isPlant, scoreOf, seededRandom } from '../src/lib/game';
import type { Board } from '../src/lib/game';
import { PLACES } from '../src/lib/places';
import { buildIndexes } from '../src/data';
import type { LoadedPack } from '../src/data';
import type { Species, Symbiosis } from '../src/types';
import taxaFile from '../../pack-tools/taxa.json';
import baseFile from '../../pack-tools/packs/0-base.json';

/*
 * Would seasons make a better game? Tries sets of rules on the same real decks and measures how they
 * play. The results and what they led to are in docs/seasons-plan.md. Nothing here is in the game.
 */
const { species, symbiosis } = buildIndexes([{ ...baseFile, taxa: taxaFile.taxa } as unknown as LoadedPack]);
const place = new Set(PLACES[0].species);
const all = species.filter(s => place.has(s.id));

type Season = 0 | 1 | 2 | 3;
const [SPRING, SUMMER, FALL, WINTER] = [0, 1, 2, 3] as const;
const NAMES = ['spring', 'summer', 'fall', 'winter'];


/** Seasons a species is around and awake, from the `season` values in the data. */
function awake(s: Species): Set<Season> {
  const out = new Set<Season>();
  for (const v of s.season ?? ['year_round']) {
    if (v === 'year_round') [0, 1, 2, 3].forEach(n => out.add(n as Season));
    NAMES.forEach((name, n) => v.includes(name) && out.add(n as Season));
  }
  return out;
}
const AWAKE = new Map(all.map(s => [s.id, awake(s)]));

/** Seasons in which a link gives food. The verb says which part is eaten; these calendars are a guess. */
function foodSeasons(sym: Symbiosis, target: Species): Season[] {
  switch (sym.verb) {
    case 'eats_fruit': return [SUMMER, FALL];
    case 'eats_seeds': return [FALL, WINTER];
    case 'sips_nectar': case 'pollinates': return isTree(target) ? [SPRING] : [...AWAKE.get(target.id)!].filter(s => s !== WINTER);
    case 'raises_young_on': return [SPRING, SUMMER];
    case 'eats_plant': case 'drinks_sap': return isTree(target) ? [0, 1, 2, 3] : [SPRING, SUMMER, FALL];
    case 'eats': case 'parasitizes': return [...AWAKE.get(target.id)!];
    case 'decomposes': return [0, 1, 2, 3];
    default: return [];
  }
}
const isTree = (s: Species) => s.form === 'tree' || s.form === 'shrub';

interface Rules { seasons?: boolean; rooting?: boolean; luck?: boolean; spread?: boolean; stores?: boolean; first?: Season; turns?: number[] }
interface State {
  turn: number; effort: number; patch: string[]; row: string[]; deck: string[];
  /** Turn from which a plant can feed animals */
  ready: Record<string, number>;
  /** How many of a plant there are, 1 to 3 */
  size: Record<string, number>;
  water: boolean; bank: string[]; lost: number;
}
type Move = { type: 'add'; id: string } | { type: 'swap' | 'wait' | 'water' };

/** Turns in each season, in the order they are played. The last one is short in the newer rules. */
const LONG = [3, 3, 3, 3];
const SHORT_LAST = [3, 3, 3, 1];

/** Provider -> seasons, for every animal in the deck. */
function calendar(board: Board): Map<string, Map<string, Set<Season>>> {
  const out = new Map<string, Map<string, Set<Season>>>();
  const cards = new Set([...board.start, ...board.deck]);
  for (const sym of symbiosis) {
    if (!cards.has(sym.source) || !board.needs.has(sym.source)) continue;
    const targets = sym.targets.flatMap(t => (cards.has(t) ? [t] : all.filter(s => s.taxonomic_group === t && cards.has(s.id)).map(s => s.id)));
    for (const t of targets) {
      const mine = out.get(sym.source) ?? new Map<string, Set<Season>>();
      const when = mine.get(t) ?? new Set<Season>();
      foodSeasons(sym, board.speciesById.get(t)!).forEach(s => when.add(s));
      out.set(sym.source, mine.set(t, when));
    }
  }
  return out;
}

class Game {
  readonly food: Map<string, Map<string, Set<Season>>>;
  readonly board: Board;
  readonly rules: Rules;
  readonly luckSeed: string;
  /** The season of each turn */
  readonly calendar: Season[];
  constructor(board: Board, rules: Rules, luckSeed = '') {
    this.board = board; this.rules = rules; this.luckSeed = luckSeed;
    this.food = calendar(board);
    this.calendar = (rules.turns ?? LONG).flatMap((n, i) => Array<Season>(n).fill(((i + (rules.first ?? SPRING)) % 4) as Season));
  }

  start(): State {
    const s: State = { turn: 0, effort: 4, patch: [...this.board.start], row: [], deck: [...this.board.deck], ready: {}, size: {}, water: false, bank: [], lost: 0 };
    s.patch.forEach(id => { s.ready[id] = 0; s.size[id] = 1; });
    return this.refill(s);
  }
  refill(s: State): State {
    const row = [...s.row]; const deck = [...s.deck];
    while (row.length < 5 && deck.length) {
      const playable = row.filter(id => this.canLive({ ...s, row }, id)).length;
      const at = playable < 2 ? Math.max(0, deck.findIndex(id => this.canLive(s, id))) : 0;
      row.push(...deck.splice(at, 1));
    }
    return { ...s, row, deck };
  }
  get length() { return this.calendar.length; }
  season(s: State) { return this.calendar[Math.min(s.turn, this.length - 1)]; }
  /** How far into the season this turn is */
  within(turn: number) { return turn - this.calendar.indexOf(this.calendar[turn]); }
  plant(id: string) { return !this.board.needs.has(id); }
  feeds(s: State, eater: string, food: string, season: Season): boolean {
    if (!s.patch.includes(food)) return false;
    if (this.rules.rooting && (s.ready[food] ?? 0) > s.turn) return false;
    return !this.rules.seasons || !!this.food.get(eater)?.get(food)?.has(season);
  }
  /** What it needs is here now. Asleep or away, an animal needs nothing but cannot be brought in. */
  hasFood(s: State, id: string, season: Season): boolean {
    return this.board.needs.get(id)!.every(n => n.providers.some(p => p !== id
      && (n.kind === 'food' ? this.feeds(s, id, p, season) : s.patch.includes(p))));
  }
  canLive(s: State, id: string): boolean {
    if (this.plant(id)) return true;
    const season = this.season(s);
    if (this.rules.seasons && !AWAKE.get(id)!.has(season)) return false;
    return this.hasFood(s, id, season);
  }
  cost(s: State, id: string) { return costOf(this.board, s.patch, id).total; }
  moves(s: State): Move[] {
    const out: Move[] = s.row.filter(id => this.canLive(s, id) && this.cost(s, id) <= s.effort).map(id => ({ type: 'add', id }));
    if (!s.water && s.effort >= 2 && (this.rules.stores || !this.rules.seasons)) out.push({ type: 'water' });
    return [...out, { type: 'swap' }, { type: 'wait' }];
  }
  /** Turns until a new plant feeds anything. Fall and spring are planting time. */
  rootTime(s: State): number {
    const season = this.season(s);
    if (season === WINTER) return this.calendar.lastIndexOf(WINTER) - s.turn + 2;
    return season === SUMMER && !s.water ? 3 : 1;
  }
  play(s0: State, move: Move): State {
    let s: State = { ...s0, patch: [...s0.patch], ready: { ...s0.ready }, size: { ...s0.size }, bank: [...s0.bank] };
    const before = this.season(s);
    if (move.type === 'add') {
      s.effort -= this.cost(s, move.id);
      s.row = s.row.filter(id => id !== move.id);
      const chance = [0.85, s.water ? 0.85 : 0.6, 0.85, 0.4][before];
      const roll = seededRandom(`${this.luckSeed}/${move.id}/${s.turn}`)();
      if (!(this.rules.luck && roll > chance)) {
        s.patch.push(move.id);
        s.size[move.id] = 1;
        s.ready[move.id] = this.plant(move.id) && this.rules.rooting ? s.turn + 1 + this.rootTime(s) : 0;
      }
    } else if (move.type === 'swap') { s.deck = [...s.deck, ...s.row]; s.row = []; }
    else if (move.type === 'water') { s.water = true; s.effort -= 2; }
    s.turn += 1; s.effort += 3;
    // Drought in the middle of summer, in every set of rules, so that all of them have one setback
    const drought = this.rules.seasons || this.rules.rooting ? before === SUMMER && this.within(s0.turn) === 1 : s0.turn === 4;
    if (drought && !s.water) {
      const dry = s.patch.filter(id => this.plant(id) && this.board.speciesById.get(id)!.habitat?.some(h => /stream|wet|flood|pond|marsh|riparian/.test(h))
        || (this.rules.rooting && this.plant(id) && s.ready[id] > s.turn));
      dry.slice(0, 3).forEach(id => { s.patch = s.patch.filter(p => p !== id); s.lost += 1; });
    }
    const now = this.season(s);
    const turned = s.turn < this.length && now !== before;
    // Plants seed as fall ends: more of them, and seeds that bring back what is lost
    if (this.rules.spread && turned && before === FALL) {
      for (const id of s.patch) if (this.plant(id) && s.ready[id] <= s.turn) {
        s.size[id] = Math.min(3, s.size[id] + (isTree(this.board.speciesById.get(id)!) ? 0 : 1));
        if (this.rules.stores && !s.bank.includes(id)) s.bank.push(id);
      }
    }
    if (this.rules.spread && turned && now === SPRING) {
      for (const id of s.patch) if (this.plant(id) && s.size[id] > 1) s.size[id] = Math.min(3, s.size[id] + 1);
      for (const id of s.bank) if (!s.patch.includes(id)) { s.patch.push(id); s.size[id] = 1; s.ready[id] = s.turn; }
    }
    this.leave(s, now);
    s = this.refill(s);
    return s;
  }
  /** Animals awake with nothing to eat leave, and so on up the chain. A plant feeds as many as there are of it, plus one. */
  leave(s: State, season: Season) {
    for (;;) {
      const room = new Map(s.patch.map(id => [id, (s.size[id] ?? 1) + 1]));
      const awakeHere = s.patch.filter(id => !this.plant(id) && (!this.rules.seasons || AWAKE.get(id)!.has(season)));
      const gone = awakeHere.filter(id => {
        if (!this.hasFood(s, id, season)) return true;
        if (!this.rules.spread) return false;
        const seats = this.board.needs.get(id)!.filter(n => n.kind === 'food').flatMap(n => n.providers)
          .filter(p => p !== id && this.feeds(s, id, p, season) && room.get(p)! > 0).sort((a, b) => room.get(b)! - room.get(a)!);
        if (!seats.length) return true;
        room.set(seats[0], room.get(seats[0])! - 1);
        return false;
      });
      if (!gone.length) return;
      s.patch = s.patch.filter(id => !gone.includes(id)); s.lost += gone.length;
    }
  }
  score(s: State) {
    const extra = this.rules.spread ? s.patch.filter(id => this.plant(id)).reduce((n, id) => n + s.size[id] - 1, 0) : 0;
    return scoreOf(this.board, s.patch).total + extra;
  }
}

type Player = (g: Game, s: State, moves: Move[], random: () => number) => Move;
const adds = (moves: Move[]) => moves.filter((m): m is { type: 'add'; id: string } => m.type === 'add');
const casual: Player = (_, __, moves, random) => {
  const open = adds(moves);
  return open.length ? open[Math.floor(random() * open.length)] : { type: 'swap' };
};
/** Takes the most points now for the effort */
const greedy: Player = (g, s, moves) => {
  const value = (id: string) => (scoreOf(g.board, [...s.patch, id]).total - scoreOf(g.board, s.patch).total + 1) / g.cost(s, id);
  const open = adds(moves).sort((a, b) => value(b.id) - value(a.id));
  return open[0] ?? { type: s.row.some(id => g.canLive(s, id)) ? 'wait' : 'swap' };
};
/** Looks at what will still feed an animal next season, and plants ahead */
const planner: Player = (g, s, moves) => {
  const next = ((g.season(s) + 1) % 4) as Season;
  const value = (id: string) => {
    const now = (scoreOf(g.board, [...s.patch, id]).total - scoreOf(g.board, s.patch).total + 1) / g.cost(s, id);
    if (g.plant(id)) return now + s.row.filter(o => !g.plant(o) && !g.canLive(s, o) && g.food.get(o)?.has(id)).length;
    const lasts = !g.rules.seasons || !AWAKE.get(id)!.has(next) || g.hasFood({ ...s, turn: 99 }, id, next);
    return lasts ? now : now * 0.3;
  };
  if (!s.water && g.season(s) === SPRING && s.turn === 2 && moves.some(m => m.type === 'water')) return { type: 'water' };
  const open = adds(moves).sort((a, b) => value(b.id) - value(a.id));
  return open[0] ?? { type: s.row.some(id => g.canLive(s, id)) ? 'wait' : 'swap' };
};

function run(g: Game, player: Player, seed = '') {
  const random = seededRandom(seed);
  let s = g.start(); let idle = 0; const path: Move[] = []; const inWinter: number[] = [];
  while (s.turn < g.length) {
    const moves = g.moves(s);
    if (!adds(moves).length) idle += 1;
    if (g.season(s) === WINTER) inWinter.push(adds(moves).length);
    const move = player(g, s, moves, random);
    path.push(move); s = g.play(s, move);
  }
  return { s, idle, path, inWinter, score: g.score(s) };
}
function search(g: Game, width: number, from = g.start()): { state: State; path: Move[] } {
  let games = [{ state: from, path: [] as Move[] }];
  while (games[0].state.turn < g.length) {
    const next = new Map<string, { state: State; path: Move[]; at: number }>();
    for (const { state, path } of games) for (const move of g.moves(state)) {
      const after = g.play(state, move);
      const key = `${[...after.patch].sort()}|${after.row}|${after.effort}|${after.water}|${Object.values(after.ready).filter(t => t > after.turn).length}`;
      if (!next.has(key)) next.set(key, { state: after, path: [...path, move], at: g.score(after) });
    }
    games = [...next.values()].sort((a, b) => b.at - a.at).slice(0, width);
  }
  return games[0];
}

const mean = (l: number[]) => l.reduce((a, b) => a + b, 0) / Math.max(1, l.length);
const pct = (n: number) => `${Math.round(n * 100)}%`;
const DAYS = 45;
const boards = Array.from({ length: DAYS }, (_, i) => buildPuzzle(all, symbiosis, PLACES[0].region, dailySeed(new Date(2027, 2, 1 + i)))!.board);

const VARIANTS: Record<string, Rules> = {
  '0 no seasons': {},
  '1 food and guests by season': { seasons: true },
  '2 + rooting time': { seasons: true, rooting: true },
  '3 + spread': { seasons: true, rooting: true, spread: true },
  '4 + water and seed bank': { seasons: true, rooting: true, spread: true, stores: true },
  '5 as 4, starting in fall': { seasons: true, rooting: true, spread: true, stores: true, first: FALL },
  '6 as 4, luck instead of time': { seasons: true, luck: true, spread: true, stores: true },
  '7 as 4, winter is one turn': { seasons: true, rooting: true, spread: true, stores: true, turns: SHORT_LAST },
  '8 as 1, winter is one turn': { seasons: true, turns: SHORT_LAST },
};

describe('sets of rules', () => {
  it.concurrent.each(Object.entries(VARIANTS))('%s', async (name, rules) => {
    const rows = boards.map(board => {
      const g = new Game(board, rules, board.seed);
      const best = search(g, 40);
      const top = Math.max(1, g.score(best.state));
      const casuals = Array.from({ length: 6 }, (_, i) => run(g, casual, `${i}`));
      const [gr, pl] = [run(g, greedy), run(g, planner)];
      // Another first move, then good play: how much does the opening matter, and how many work?
      const s = g.start();
      const openings = g.moves(s).map(m => g.score(search(g, 3, g.play(s, m)).state));
      const near = openings.filter(o => o >= 0.85 * Math.max(...openings)).length;
      // The same good player when luck falls another way
      const lucky = rules.luck ? Array.from({ length: 20 }, (_, i) => run(new Game(board, rules, `${i}`), planner).score).sort((a, b) => a - b) : [];
      // The best game's own cards, played in another order from an open hand: does timing matter?
      const order = best.path.flatMap(m => (m.type === 'add' ? [m.id] : []));
      const shuffled = Array.from({ length: 8 }, (_, i) => {
        const random = seededRandom(`${i}`);
        const left = order.map(id => ({ id, at: random() })).sort((a, b) => a.at - b.at).map(x => x.id);
        let t = g.start();
        while (t.turn < g.length) {
          t = { ...t, row: left.filter(id => !t.patch.includes(id)) };
          const id = left.find(c => !t.patch.includes(c) && g.canLive(t, c) && g.cost(t, c) <= t.effort);
          if (id) left.splice(left.indexOf(id), 1);
          t = g.play(t, id ? { type: 'add', id } : best.path[t.turn].type === 'water' && t.effort >= 2 ? { type: 'water' } : { type: 'wait' });
        }
        return g.score(t);
      });
      return { top, casual: mean(casuals.map(c => c.score)), gr, pl, near, first: openings.length, length: g.length, order: mean(shuffled),
        luck: lucky.length ? (lucky[17] - lucky[2]) / Math.max(1, mean(lucky)) : 0,
        lostTop: best.state.lost, water: best.path.some(m => m.type === 'water'), winter: mean(pl.inWinter), casualLost: mean(casuals.map(c => c.s.lost)) };
    });
    const share = (f: (r: typeof rows[number]) => number) => pct(mean(rows.map(r => f(r) / r.top)));
    console.log(`${name.padEnd(32)} best ${mean(rows.map(r => r.top)).toFixed(0).padStart(3)} | careless ${share(r => r.casual)} greedy ${share(r => r.gr.score)} plans ahead ${share(r => r.pl.score)} | best cards in another order ${share(r => r.order)}`
      + ` | good openings ${mean(rows.map(r => r.near)).toFixed(1)}/${mean(rows.map(r => r.first)).toFixed(1)} | turns with no card to play ${pct(mean(rows.map(r => r.pl.idle / r.length)))}`
      + ` | lost: careless ${mean(rows.map(r => r.casualLost)).toFixed(1)} best ${mean(rows.map(r => r.lostTop)).toFixed(1)} | water ${pct(mean(rows.map(r => Number(r.water))))}`
      + (rules.seasons ? ` | cards open in winter ${mean(rows.map(r => r.winter)).toFixed(1)}` : '') + (rules.luck ? ` | good and bad luck are apart by ${pct(mean(rows.map(r => r.luck)))}` : ''));
  });
});

describe('the data', () => {
  it('says who can be fed when', () => {
    const animals = all.filter(s => !s.status && !isPlant(s) && symbiosis.some(x => x.source === s.id));
    const foodIn = (s: Species, n: Season) => symbiosis.filter(x => x.source === s.id).some(x => x.targets
      .flatMap(t => all.filter(o => o.id === t || o.taxonomic_group === t)).some(t => foodSeasons(x, t).includes(n)));
    for (const n of [SPRING, SUMMER, FALL, WINTER]) {
      const up = animals.filter(s => AWAKE.get(s.id)!.has(n)); const hungry = up.filter(s => !foodIn(s, n));
      console.log(`${NAMES[n]}: ${up.length} of ${animals.length} animals awake, ${hungry.length} of them with no known food: ${hungry.slice(0, 14).map(s => s.id.split('_')[1]).join(', ')}`);
    }
    console.log('only here in the cold months:', all.filter(s => !AWAKE.get(s.id)!.has(SUMMER)).map(s => s.id).join(', '));
    
  });
});
