/**
 * The wish of a patch: one goal besides points, different from day to day, so that the same way of playing
 * is not always the right one. It is judged once, at the end of the game.
 */
export type Wish =
  | { kind: 'bring'; id: string }
  | { kind: 'group'; group: GroupId; count: number }
  | { kind: 'hunters'; count: number }
  | { kind: 'few_deer'; most: number }
  | { kind: 'no_cull'; animals: number }
  /** Only in a long game */
  | { kind: 'thriving'; count: number }
  | { kind: 'calm'; turns: number; since: number };

export type WishKind = Exclude<Wish['kind'], 'thriving' | 'calm'>;
/** They take turns. Five of them, so that each meets every kind of land and setback */
export const WISH_KINDS: WishKind[] = ['bring', 'no_cull', 'group', 'few_deer', 'hunters'];

export type GroupId = 'bird' | 'mammal' | 'insect';
export const GROUP_NAMES: Record<GroupId, string> = { bird: 'birds', mammal: 'mammals', insect: 'insects' };
/** Species IDs start with the group they belong to */
export const isInGroup = (id: string, group: GroupId) => id.startsWith(`${group}_`);

/** What a wish looks at */
export interface Outcome {
  patch: string[];
  herd: number;
  /** The most deer there have been */
  mostDeer: number;
  /** How often the herd was reduced */
  culls: number;
  animals: string[];
  turn: number;
  /** The turn after which a species was last lost */
  lastLoss: number;
  thriving: number;
  /** How many animals eat other animals */
  hunters: number;
}

export function wishText(wish: Wish, nameOf: (id: string) => string, isLong = false): string {
  const end = isLong ? 'Have' : 'Finish with';
  switch (wish.kind) {
    case 'bring': return `Bring back the ${nameOf(wish.id)}`;
    case 'group': return `${end} ${wish.count} ${GROUP_NAMES[wish.group]}`;
    case 'hunters': return `${end} ${wish.count} hunters`;
    case 'few_deer': return `Never have more than ${wish.most} deer`;
    case 'no_cull': return `Finish with ${wish.animals} animals, without reducing the herd`;
    case 'thriving': return `${end} ${wish.count} thriving animals`;
    case 'calm': return `Lose no species for ${wish.turns} turns`;
  }
}

/** What counts for a wish, for someone who has not met it before */
export function wishHelp(wish: Wish, thrivingAt: number): string {
  switch (wish.kind) {
    case 'bring': return 'It is among the species still to come. Keep what it needs in your patch.';
    case 'group': return `Counts the kinds of ${GROUP_NAMES[wish.group]} in your patch, not how many there are of each.`;
    case 'hunters': return 'A hunter is an animal that eats other animals. Counts the kinds, not how many there are of each.';
    case 'few_deer': return 'Reduce the herd before it grows past this.';
    case 'no_cull': return 'Protect plants with fences or a brush wall instead. Counts the kinds of animals.';
    case 'thriving': return `An animal thrives when there are ${thrivingAt} or more of it. Give it more to eat, and it breeds.`;
    case 'calm': return 'Starts again each time a species is lost. The warning above your cards says when some are about to go.';
  }
}

/** Whether the wish would come true if the game ended like this, and how far along it is. */
export function wishProgress(wish: Wish, now: Outcome): { met: boolean; text: string } {
  const count = (have: number, need: number) => ({ met: have >= need, text: `${have} of ${need}` });
  switch (wish.kind) {
    case 'bring': {
      const met = now.patch.includes(wish.id);
      return { met, text: met ? 'It is here' : 'Not here yet' };
    }
    case 'group': return count(now.patch.filter(id => isInGroup(id, wish.group)).length, wish.count);
    case 'hunters': return count(now.hunters, wish.count);
    case 'few_deer': return now.mostDeer <= wish.most
      ? { met: true, text: `${now.herd} now` }
      : { met: false, text: `There were ${now.mostDeer}` };
    case 'no_cull': return now.culls > 0
      ? { met: false, text: 'You have reduced the herd' }
      : count(now.animals.length, wish.animals);
    case 'thriving': return count(now.thriving, wish.count);
    case 'calm': return count(now.turn - Math.max(wish.since, now.lastLoss), wish.turns);
  }
}
