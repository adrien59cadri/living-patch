import { seededRandom } from './random';

export type Side = 0 | 1;
type Work = 'boat' | 'shell' | 'survey';
export type Move = { side: Side; work: Work };
const start = { shell: 4, grown: 8, brought: 0, wild: 0 };
type Reef = typeof start;
export const count = (r: Reef) => Math.floor(r.grown + r.brought + r.wild);
export const alive = (r: Reef) => count(r) >= 16;

export function deal(seed: string) {
  const random = seededRandom(seed);
  const choice = Math.floor(random() * 6);
  return {
    arrivals: [choice < 3, choice >= 2 && choice < 5],
    luck: Array.from({ length: 11 }, () => [0.1, 1, 1, 1.6][Math.floor(random() * 4)]),
    history: [[start, start]],
    moves: [] as Move[],
    notes: [] as { side: Side; year: number; grown: number; young: number; origin: 'unknown' | 'wild' | 'low' }[],
  };
}
export type Trial = ReturnType<typeof deal>;
export const crews = (t: Trial) => 2 - t.moves.reduce((n, m) => n + (m.work === 'boat' ? 2 : 1), 0);

export function move(t: Trial, side: Side, work: Work): Trial {
  if (t.history.length > 6 || crews(t) < (work === 'boat' ? 2 : 1)) return t;
  const notes = [...t.notes];
  if (work === 'survey') {
    const r = t.history.at(-1)![side];
    const young = Math.floor(r.wild + r.brought);
    notes.push({ side, year: t.history.length - 1, grown: Math.floor(r.grown), young,
      origin: r.brought ? 'unknown' : r.wild >= 4 ? 'wild' : 'low' });
  }
  return { ...t, notes, moves: [...t.moves, { side, work }] };
}

export function year(t: Trial, supply?: Side): Trial {
  const i = t.history.length - 1;
  if (i >= 11 || (i < 6 ? supply !== undefined || crews(t) : supply === undefined)) return t;
  const next = t.history[i].map((r, side) => {
    const work = t.moves.filter(m => m.side === side);
    const shell = Math.min(10, r.shell + 1.4 * work.filter(m => m.work === 'shell').length);
    const grown = 0.7 * r.grown + 0.5 * (r.brought + r.wild);
    const space = Math.max(0, shell * 10 - grown);
    const brought = supply === side || work.some(m => m.work === 'boat') ? Math.min(space, 14) : 0;
    const room = space - brought;
    const wild = t.arrivals[side] ? Math.min(room, 20 * t.luck[i] * Math.min(1, room / 25)) : 0;
    return { grown, brought, wild, shell: shell * 0.92 + 0.004 * (grown + brought + wild) };
  });
  return { ...t, history: [...t.history, next], moves: [] };
}

export function finish(t: Trial, supply: Side) {
  for (let i = 0; i < 5; i++) t = year(t, supply);
  return t;
}
