import { seededRandom } from './random';
import type { Chapter } from './chapters';

export const settlementJobs = {
  shell: { branch: 'oysters' as const, icon: '🐚', name: 'Lay shell', cost: 2, does: 'Add a bare surface where wild young can settle.' },
  stock: { branch: 'oysters' as const, icon: '🛶', name: 'Bring young oysters', cost: 3, does: 'Lay shell first, then add three young. A delivery interrupts the run without a boat.' },
  survey: { branch: 'oysters' as const, icon: '🔎', name: 'Survey', cost: 1, does: 'Record the young here now. Repeat after a new settlement without a delivery.' },
};
type Job = keyof typeof settlementJobs;

export function initialSettlement() {
  return { shell: 0, brought: 0, wild: 0, grown: 4, surveyed: false, finds: 0, independent: 0, evidence: 0 };
}
export type Settlement = ReturnType<typeof initialSettlement>;
export const settlementBonus = (s?: Settlement) => s && s.evidence >= 2 && s.independent >= 3 ? 12 : 0;

export function settlementPrice(s: Settlement | undefined, job: Job) {
  if (!s || (job === 'shell' && s.shell >= 3) || (job === 'survey' && s.surveyed) || (job === 'stock' && (!s.shell || s.brought))) return null;
  return settlementJobs[job].cost;
}

export function tend(s: Settlement, job: Job) {
  if (job === 'shell') return { ...s, shell: s.shell + 1 };
  if (job === 'stock') return { ...s, brought: 3, independent: 0, evidence: 0 };
  return { ...s, surveyed: true, finds: s.finds + Number(s.wild > 0), evidence: s.evidence + Number(s.wild > 0 && !s.brought) };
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
    stage('Watch for young', 'Lay shell and survey when wild young arrive.', [
      { kind: 'wild_finds', count: 10 },
    ]),
    stage('Grow without deliveries', 'More shell gives young a better chance of replacing losses.', [
      { kind: 'ages' }, { kind: 'independent', turns: 15 }, { kind: 'settlers', count: 8 },
    ]),
    stage('Build a food web', 'Keep hunters and their prey together.', [
      { kind: 'feeding', count: 8 }, { kind: 'calm', turns: 6 },
    ]),
    stage('Leave the boat ashore', 'Keep the reef growing through poor settlement.', [
      { kind: 'independent', turns: 22 }, { kind: 'settlers', count: 12 }, { kind: 'ages' },
    ]),
    stage('Your own way', '', []),
  ];
}
