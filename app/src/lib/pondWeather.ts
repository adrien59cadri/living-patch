import { VALLEY } from './stepBack';
import { seededRandom } from './random';
import { POND, WATER } from './water';

// Version the optional rules in the saved seed. Never feed this suffix to the card deal.
export const WEATHER = '!pond1';
export const plainSeed = (seed: string) => seed.replace(/!valley1$/, '').replace(/!pond1$/, '');
export function trialMark(id: string | undefined, wild: boolean, preferences: { betaWeather: boolean; betaValley?: boolean }) {
  return id === 'beaver_pond' ? (preferences.betaWeather ? WEATHER : '') + (wild && preferences.betaValley ? VALLEY : '') : '';
}
export const workPrices = { mend: 1, build: 2, outlet: 1, close: 1 };
export type Work = keyof typeof workPrices;
export interface Dam { height: number; leak: number; outlet: boolean }

export function weather(seed: string, turn: number) {
  const random = seededRandom(plainSeed(seed) + '/pond/' + turn);
  const roll = random();
  return { sky: roll < 0.4 ? 'wet' : roll < 0.82 ? 'steady' : 'dry', wear: random() < 0.18 };
}

export const limitOf = (dam: Dam) => Math.min(dam.height - dam.leak, dam.outlet ? 2 : POND);

export function workOn(dam: Dam, work: Work): Dam | null {
  switch (work) {
    case 'mend': return dam.leak ? { ...dam, leak: dam.leak - 1 } : null;
    case 'build': return !dam.outlet && dam.height < POND ? { ...dam, height: dam.height + 1 } : null;
    case 'outlet': return dam.outlet ? null : { ...dam, outlet: true };
    case 'close': return dam.outlet ? { ...dam, outlet: false } : null;
  }
}

/** Wear is visible before work. Severe damage takes a step off the crest. */
function worn(dam: Dam): Dam {
  if (dam.height - dam.leak <= 1) return dam;
  return dam.leak ? { ...dam, height: dam.height - 1 } : { ...dam, leak: 1 };
}

export function pondTurn(seed: string, turn: number, water: number, dam: Dam, builders: boolean) {
  const sky = weather(seed, turn).sky;
  const next = weather(seed, turn + 1);
  const repaired = builders && (turn + 1) % 3 === 0 && limitOf(dam) < (dam.outlet ? 2 : POND)
    ? workOn(dam, 'mend') ?? workOn(dam, 'build') : null;
  const held = repaired ?? dam;
  const cap = limitOf(held);
  const buffered = cap === POND && sky === 'dry' && (!turn || weather(seed, turn - 1).sky !== 'dry');
  const inflow = sky === 'wet' ? 1 : sky === 'dry' && !buffered ? -1 : 0;
  const level = Math.max(0, Math.min(cap, water + inflow));
  const direction = level > water ? 'rises' : level < water ? 'falls' :
    water + inflow > cap ? 'spills' : buffered ? 'holds through first dry turn' : 'holds';
  return {
    level, dam: next.wear ? worn(held) : held,
    direction, repaired: !!repaired, now: sky, later: [next.sky, weather(seed, turn + 2).sky],
    result: (repaired ? 'Beavers repair. ' : '') + 'Water ' + direction + ' → ' + WATER[level].name,
  };
}
