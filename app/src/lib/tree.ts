import { wayOf } from './game';
import type { Board, GameState, Move } from './game';

/*
 * What a player can do for the whole map, and what they learn first by doing it in a patch.
 * It only decides what is offered. The rules never ask for it, so a saved game plays back the same.
 */

/** This many kinds of animals that go on foot, before a corridor is of use. Those there from the start teach nothing */
export const WALKERS = 2;

type Learner = { board: Board; state: GameState };
const LESSONS_LEARNED = {
  seed: { text: 'Collect seed of a plant for another patch', isMet: ({ state }: Learner) => (state.long?.seeds ?? []).length > 0 },
  nursery: { text: 'Build a plant nursery, from chapter 3 on', isMet: ({ state }: Learner) => !!state.long?.hasNursery },
  fish: {
    text: 'Have a fish living in a patch. The Beaver pond has some early, and elsewhere a pond brings them',
    isMet: ({ state }: Learner) => state.patch.some(id => id.startsWith('fish_')),
  },
  walkers: {
    text: `Bring ${WALKERS} kinds of animals into one patch that could walk to another, such as a wood frog and a red fox`,
    isMet: ({ board, state }: Learner) => state.patch.filter(id => !board.start.includes(id) && wayOf(board.speciesById.get(id)!) === 'land').length >= WALKERS,
  },
};
export type LearnId = keyof typeof LESSONS_LEARNED;
/** What stands under each circle of the tree */
export const LEARN_SHORT: Record<LearnId, { icon: string; name: string }> = {
  seed: { icon: '🌱', name: 'Collect seed' },
  nursery: { icon: '🪴', name: 'Plant nursery' },
  fish: { icon: '🐟', name: 'First fish' },
  walkers: { icon: '🦊', name: `${WALKERS} that walk` },
};
export type WorldMove = Extract<Move['type'], 'share' | 'open' | 'corridor'>;

export interface Branch {
  name: string;
  icon: string;
  /** What is learned first, in a patch */
  first: LearnId[];
  move: WorldMove;
  /** What the player can then do for the whole map */
  then: string;
  /** The same in two or three words, for the tree */
  short: string;
  gives: string;
}
export const TREE: Branch[] = [
  { name: 'Plants', icon: '🤝', first: ['seed', 'nursery'], move: 'share', then: 'Share a nursery', short: 'Shared nursery', gives: 'It raises plants for new games next to it.' },
  { name: 'Water', icon: '🌊', first: ['fish'], move: 'open', then: 'Open a blocked stream', short: 'Open streams', gives: 'Fish then come by themselves in every new game at the other end. A ladder is cheaper, but only a few kinds climb it.' },
  { name: 'Wildlife', icon: '🐾', first: ['walkers'], move: 'corridor', then: 'Make a wildlife corridor', short: 'Corridors', gives: 'Frogs, turtles, foxes and others then walk over to new games. You must have played in both places.' },
];

export const learnText = (id: LearnId) => LESSONS_LEARNED[id].text;
/** What this patch shows the player has learned by now */
export const learnedIn = (board: Board, state: GameState): LearnId[] =>
  state.long && !board.standsAlone ? (Object.keys(LESSONS_LEARNED) as LearnId[]).filter(id => LESSONS_LEARNED[id].isMet({ board, state })) : [];
/** What is still to learn before this can be done for the map */
export const stillToLearn = (move: WorldMove, learned: LearnId[]): LearnId[] => TREE.find(b => b.move === move)!.first.filter(id => !learned.includes(id));
