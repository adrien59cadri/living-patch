import type { SettingId } from './settings';
import { weather, type Work } from './pondWeather';

interface Profile {
  start: number; capacity: number; normal: number;
  stream?: boolean; tide?: boolean; basin?: boolean;
}
export const profiles: Record<SettingId, Profile> = {
  woods: { start: 2, capacity: 3, normal: 1 },
  meadow: { start: 2, capacity: 3, normal: 1 },
  creek: { start: 2, capacity: 3, normal: 1, stream: true },
  intertidal: { start: 2, capacity: 2, normal: 2, tide: true },
  marsh: { start: 3, capacity: 3, normal: 2, tide: true },
  old_field: { start: 1, capacity: 3, normal: 1 },
  shady_woods: { start: 3, capacity: 4, normal: 1 },
  hedgerows: { start: 2, capacity: 3, normal: 1, stream: true },
  beaver_pond: { start: 4, capacity: 4, normal: 3, basin: true },
};

export interface Store {
  stored: number;
  hollow: number;
  empty: number;
  dryCount: number;
  crest: number;
  leak: number;
  target?: number;
}

export function initialStore(profile: Profile, level?: number): Store {
  return { stored: level !== undefined && level < 3 ? level : profile.start,
    hollow: 0, empty: 0, dryCount: 0, crest: profile.capacity, leak: 0 };
}

export function work(store: Store, job: Work | 'drain'): Store | null {
  const { crest, leak, target, stored } = store;
  switch (job) {
    case 'mend': return leak ? { ...store, leak: 0 } : null;
    case 'build': return crest < 4 ? { ...store, crest: crest + 1 } : null;
    case 'outlet': return (target ?? crest - leak) > 2 ? { ...store, target: 2 } : null;
    case 'drain': {
      const top = Math.min(stored, target ?? crest, crest - leak);
      return top ? { ...store, target: top - 1 } : null;
    }
    case 'close': return target !== undefined ? { ...store, target: undefined } : null;
  }
}

// Prepare once, before the player can pay for work. Never move water during repairs.
export function prepareDam(store: Store, turn: number, damage: boolean, builders: boolean) {
  let next = store;
  if (damage && store.crest - store.leak > 1) {
    next = store.leak ? { ...store, crest: store.crest - 1 } : { ...store, leak: 1 };
  }
  return builders && (turn + 1) % 3 === 0 ? work(next, 'mend') ?? work(next, 'build') ?? next : next;
}

export function skyAt(seed: string, turn: number, event: string, offset: number, droughtTurns: number) {
  if (offset >= 0) {
    if (event === 'dry_year' && offset < 6) return offset % 2 ? 'steady' : 'dry';
    if (event === 'drought' && offset < droughtTurns) return 'dry';
    if (event === 'flood' && !offset) return 'wet';
  }
  return weather(seed, turn).sky;
}

interface Conditions {
  sky: string; flood?: boolean; sheltered?: boolean; builders?: boolean; bankDam?: boolean; dug?: boolean;
}

/** The hollow fills from new input and empties last. Stored includes both compartments. */
export function waterStep(p: Profile, s: Store, c: Conditions) {
  const rain = c.sky === 'wet' ? 2 : c.sky === 'steady' ? 1 : 0;
  const reserved = p.stream ? 1 : p.tide ? 2 : 0;
  const runoff = rain === 2 && (p.stream || p.basin || p.tide) ? 1 : 0;
  const left = reserved + runoff + (c.flood ? 2 : 0);
  const incoming = rain + left - reserved;
  const dryCount = rain === 2 ? 0 : s.dryCount + Number(!rain);
  const buffer = !rain && (c.sheltered || (p.basin && c.builders && dryCount % 2 === 1));
  const available = s.stored + incoming;
  const air = Math.min(Math.max(0, available - (p.tide ? 2 : 0)), rain === 2 || buffer ? 0 : 1);
  const remaining = available - air;
  const hollow = c.dug ? Math.min(2, remaining, s.hollow + incoming) : 0;
  const crest = s.crest + Number(!!c.bankDam) + (c.dug ? 2 : 0);
  const limit = Math.min(crest - s.leak, s.target ?? crest);
  const stored = Math.min(remaining, limit);
  const spill = Math.max(0, remaining - crest);
  const leak = Math.max(0, Math.min(remaining, crest) - (crest - s.leak));
  const release = remaining - stored - spill - leak;
  const out = reserved + spill + leak + release;
  const empty = !p.basin && stored === hollow ? s.empty + 1 : 0;
  return { rain, left, air, out, spill, leak, release, limit, sky: c.sky,
    next: { ...s, stored, hollow, empty, dryCount } };
}
