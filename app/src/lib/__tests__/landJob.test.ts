import { describe, expect, it } from 'vitest';
import { longGameIn } from '../decks';
import { LONG_RULES } from '../game';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';

const { species, symbiosis, decks } = buildIndexes([basePack]);
const pennypack = decks.find(d => d.id === 'pennypack')!;
const boards = (rules?: number, start = '') => Array.from({ length: 24 }, (_, i) => longGameIn(pennypack, species, symbiosis, `job${i}${start}`, rules)!);
const kinds = (goals: { kind: string }[]) => goals.map(g => g.kind);

describe('the second chapter in the Pennypack valley', () => {
  it('is about what troubles each kind of land, and never about missing water', () => {
    const jobs = new Map(boards().map(b => [b.setting.id, b.chapters![1]]));
    expect([...jobs.keys()].sort()).toEqual(['creek', 'meadow', 'woods']);
    expect(jobs.get('creek')!.name).toBe('Heal the creek');
    expect(kinds(jobs.get('creek')!.goals)).toEqual(['bank', 'water_life', 'calm']);
    expect(kinds(jobs.get('woods')!.goals)).toEqual(['few_deer', 'floor', 'calm']);
    expect(kinds(jobs.get('meadow')!.goals)).toEqual(['grassland', 'clear', 'calm']);
    for (const { goals } of jobs.values()) for (const goal of goals) if ('count' in goal) expect(goal.count).toBeGreaterThan(3);
  });

  it('does not ask again for what a start asked for', () => {
    for (const [start, goal] of [['~flood', 'bank'], ['~deer', 'few_deer']]) {
      const [first, second] = boards(undefined, start)[0].chapters!;
      expect(kinds(first.goals)).toContain(goal);
      expect(kinds(second.goals)).not.toContain(goal);
    }
  });

  it('keeps its goals in games begun before', () => {
    for (const board of boards(LONG_RULES - 1)) expect(kinds(board.chapters![1].goals)).toEqual(['water', 'water_life', 'bank']);
  });
});
