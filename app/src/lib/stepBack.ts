import { seededRandom } from './random';

export const VALLEY = '!valley1';
export const PAYMENTS = 6;
export const PAYMENT = 4;
export const CLEAN_TURNS = 10;
export const WEED_INTERVAL = 3;

export interface Retreat {
  started: number;
  paid: number;
  paidAt: number;
  pulledAt?: number;
  clean: number;
}

export function payment(progress: Retreat | undefined, turn: number) {
  return { started: turn, ...progress, paid: (progress?.paid ?? 0) + 1, paidAt: turn, clean: 0 };
}

/** Resistance changes the chance of establishment, never the scheduled pest attacks. */
export function holdsWeeds(seed: string, turn: number, strength: number) {
  return seededRandom(seed + '/weeds/' + turn)() < strength / 4;
}

export function afterCare(progress: Retreat, turn: number, trouble: boolean): Retreat {
  if (progress.clean >= CLEAN_TURNS || progress.paid < PAYMENTS) return progress;
  return { ...progress, clean: trouble || progress.pulledAt === turn || progress.paidAt === turn ? 0 : progress.clean + 1 };
}
