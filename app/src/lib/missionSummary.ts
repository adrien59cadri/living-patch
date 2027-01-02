import { ACTIONS } from './actions';
import type { Board } from './board';
import { isPlant } from './ground';
import { HELPERS_DID } from './nursery';
import { isKeystone, linksOf } from './score';
import type { Timeline } from './timeline';

type WorkId = 'add' | 'volunteer' | 'pull' | 'crew' | 'cull' | 'hunt' | 'fence' | 'mow_part' | 'mow_plan' | 'runoff_cut' | 'skim' | 'landing';
type Work = { id: WorkId; icon: string; name: string; amount: number; unit: string };

/** Counts observable work in the replay, not an estimate of its ecological importance. */
export function missionWork(board: Board, line: Timeline): Work[] {
  const amounts: Record<WorkId, number> = { add: 0, volunteer: 0, pull: 0, crew: 0, cull: 0, hunt: 0, fence: 0, mow_part: 0, mow_plan: 0, runoff_cut: 0, skim: 0, landing: 0 };
  const used = new Set<WorkId>();
  for (let i = 0; i < line.at; i++) {
    const move = line.moves[i];
    const before = line.states[i];
    const after = line.states[i + 1];
    switch (move.type) {
      case 'add': used.add('add'); if (isPlant(board.speciesById.get(move.id)!)) amounts.add++; break;
      case 'pull': used.add('pull'); amounts.pull++; break;
      case 'cull': used.add('cull'); amounts.cull += before.herd - after.herd; break;
      case 'fence': used.add('fence'); amounts.fence++; break;
      case 'mow_part': used.add('mow_part'); amounts.mow_part += before.meadow ? 1 : Math.max(0, (before.woody ?? 0) - (after.woody ?? 0)); break;
      case 'runoff_cut': case 'landing': used.add(move.type); amounts[move.type]++; break;
      case 'skim': used.add(move.type); amounts.skim += before.fishing!.algae - after.fishing!.algae; break;
      case 'mow_plan': used.add(move.type); break;
      case 'volunteer': case 'crew': case 'hunt': used.add(move.type); break;
      case 'end':
        if (before.long?.hasMowing && after.meadow && after.meadow.cuts !== before.meadow?.cuts) amounts.mow_plan++;
        amounts.volunteer += before.volunteers;
        if (before.isHunted) amounts.hunt++;
        if (after.news.some(news => news.startsWith(HELPERS_DID.crew))) amounts.crew++;
        break;
    }
  }
  const units: Record<WorkId, string> = {
    add: 'plant cards added', volunteer: 'effort added by volunteers', pull: 'weed removals',
    crew: 'weed removals by the crew', cull: 'deer removed', hunt: 'turns with the hunt',
    runoff_cut: 'source reduced', skim: 'sections skimmed', landing: 'fishing spot opened',
    fence: 'plant kinds fenced', mow_part: board.storyMeadow ? 'thirds mowed' : 'thirds opened', mow_plan: 'thirds mowed automatically',
  };
  return (Object.keys(amounts) as WorkId[]).filter(id => used.has(id) && amounts[id] > 0)
    .map(id => {
      const action = id === 'add' ? undefined : ACTIONS[id];
      return { id, amount: amounts[id], unit: units[id], icon: action?.icon ?? '🌱',
        name: !action ? 'Plant cards' : typeof action.name === 'string' ? action.name : action.name(board) };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function missionSpecies(board: Board, line: Timeline) {
  const patch = line.states[line.at].patch;
  return patch.map(id => ({ id, links: linksOf(board, patch, id), keystone: isKeystone(board, id) }))
    .sort((a, b) => Number(b.keystone) - Number(a.keystone) || b.links.length - a.links.length)
    .slice(0, 3);
}
