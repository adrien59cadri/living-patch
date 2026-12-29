import { VALLEY } from './stepBack';
import { seededRandom } from './random';

// Version the optional rules in the saved seed. Never feed this suffix to the card deal.
export const plainSeed = (seed: string) => seed.replace(/!valley1$/, '');
export function trialMark(id: string | undefined, wild: boolean, preferences: { betaValley?: boolean }) {
  return id === 'beaver_pond' && wild && preferences.betaValley ? VALLEY : '';
}
export const workPrices = { mend: 1, build: 2, outlet: 1, close: 1 };
export type Work = keyof typeof workPrices;

export function weather(seed: string, turn: number) {
  const random = seededRandom(plainSeed(seed) + '/pond/' + turn);
  const roll = random();
  return { sky: roll < 0.4 ? 'wet' : roll < 0.82 ? 'steady' : 'dry', wear: random() < 0.18 };
}
