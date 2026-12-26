/**
 * The wish of a patch: one goal besides points, different from day to day, so that the same way of playing
 * is not always the right one. It is judged once, at the end of the game.
 */
export type Wish =
  | { kind: 'bring'; id: string }
  | { kind: 'group'; group: GroupId; count: number }
  | { kind: 'hunters'; count: number }
  | { kind: 'few_deer'; most: number }
  | { kind: 'no_cull'; animals: number };

export type WishKind = Wish['kind'];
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
  /** How many animals eat other animals */
  hunters: number;
}

export function wishText(wish: Wish, nameOf: (id: string) => string): string {
  switch (wish.kind) {
    case 'bring': return `Bring back the ${nameOf(wish.id)}`;
    case 'group': return `Finish with ${wish.count} ${GROUP_NAMES[wish.group]}`;
    case 'hunters': return `Finish with ${wish.count} hunters`;
    case 'few_deer': return `Never have more than ${wish.most} deer`;
    case 'no_cull': return `Finish with ${wish.animals} animals, without reducing the herd`;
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
  }
}
