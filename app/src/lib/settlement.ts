import { seededRandom } from './random';
import type { Chapter } from './chapters';

export const settlementJobs = {
  shell: { icon: '🐚', name: 'Lay shell', cost: 2, does: 'Add a bare surface where wild young can settle.' },
  stock: { icon: '🛶', name: 'Bring young oysters', cost: 3, does: 'Add three young on shell. A delivery interrupts the run without a boat.' },
  survey: { icon: '🔎', name: 'Survey', cost: 1, does: 'Record the young here now. Repeat after a new settlement without a delivery.' },
};
type Job = keyof typeof settlementJobs;

export function initialSettlement() {
  return { shell: 0, brought: 0, wild: 0, grown: 4, surveyed: false, visits: 0, independent: 0, evidence: 0 };
}
export type Settlement = ReturnType<typeof initialSettlement>;
export const settlementBonus = (s?: Settlement) => s && s.evidence >= 2 && s.independent >= 3 ? 12 : 0;

export function settlementPrice(s: Settlement | undefined, job: Job) {
  if (!s || (job === 'shell' && s.shell >= 3) || (job === 'survey' && s.surveyed) || (job === 'stock' && s.brought)) return null;
  return settlementJobs[job].cost;
}

export function tend(s: Settlement, job: Job) {
  if (job === 'shell') return { ...s, shell: s.shell + 1 };
  if (job === 'stock') return { ...s, brought: 3, independent: 0, evidence: 0 };
  return { ...s, surveyed: true, visits: s.visits + 1, evidence: s.evidence + Number(s.wild > 0 && !s.brought) };
}

// A cohort spends one interval as young. Bare settlement surface persists even
// when adults are lost. All rates and the survey bonus are game assumptions.
export function advanceColony(s: Settlement, living: number, seed: string, turn: number, poor: boolean): Settlement {
  const remaining = Math.max(0, living - Math.max(1, Math.floor(living / 4)));
  const grown = Math.min(9, remaining);
  const arrival = seededRandom(seed + '/settlement/' + turn)();
  const wild = poor || arrival < 0.25 ? 0 : Math.min(s.shell, 1 + Math.floor(arrival * 3));
  return { ...s, grown, wild, brought: 0, surveyed: false, evidence: grown + wild ? s.evidence : 0,
    independent: s.brought || !(grown + wild) ? 0 : s.independent + 1 };
}

export function settlementChapters(): Chapter[] {
  const stage = (name: string, job: string, goals: Chapter['goals']): Chapter =>
    ({ name, job, goals, icon: '🦪', brings: [], opens: [] });
  return [
    stage('Make room', 'Lay shell and survey the reef.', [{ kind: 'shell' }, { kind: 'survey' }]),
    stage('Watch for young', 'Find young on bare shell without stocking.', [{ kind: 'settlers' }]),
    stage('Build a food web', 'Support other animals around the reef.', [{ kind: 'animals', count: 4 }]),
    stage('Leave the boat ashore', 'Document repeated settlement without a delivery.', [{ kind: 'independent' }]),
    stage('Your own way', '', []),
  ];
}
