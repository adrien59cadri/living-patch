import type { Move } from './board';

export const MOVE_LETTERS: Record<Move['type'], string> = {
  runoff_cut: 'N', skim: 'A', landing: 'J', shell: 'H', stock: 'T', survey: 'R', stepBack: 'V', add: 'a', pull: 'p', fence: 'f', box: 'b', swap: 's', cull: 'c', wall: 'w', hunt: 'h', volunteer: 'v', protect: 'r', dam: 'd', mend: 'M', build: 'B', outlet: 'U', close: 'F', drain: 'n', pond: 'o', crew: 't', deer_fence: 'x', nursery: 'y', raise: 'q', wish: 'i', goOn: 'g', end: 'e', seed: 'j', mow: 'm', mow_part: 'l', mow_plan: 'k', girdle: 'u', fell: 'z', gap_plan: 'G', share: 'S', open: 'O', ladder: 'L', corridor: 'C', event: 'E',
};

const WITH_ID = ['add', 'pull', 'fence', 'box', 'seed', 'raise', 'open', 'ladder', 'corridor', 'event'];
export const moveNeedsId = (type: string): boolean => WITH_ID.includes(type);

export function isMove(value: unknown): value is Move {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!('type' in value) || typeof value.type !== 'string' || !Object.hasOwn(MOVE_LETTERS, value.type)) return false;
  return !moveNeedsId(value.type) || ('id' in value && typeof value.id === 'string' && value.id.length > 0);
}
