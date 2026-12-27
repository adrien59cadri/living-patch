import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { chainOfDay } from '../chainOfDay';

const { species, symbiosis } = buildIndexes([basePack]);
const days = Array.from({ length: 120 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));
const chains = days.map(day => chainOfDay(species, symbiosis, 'northeast_pa', day)!);

describe('the food chain of the day', () => {
  it('goes from a plant up, each step a link in the data', () => {
    for (const chain of chains) {
      expect(new Set(chain).size).toBe(4);
      expect(chain[0].ecological_role).toBe('producer');
      chain.slice(1).forEach((eater, i) => {
        expect(symbiosis.some(l => l.source === eater.id && l.targets.includes(chain[i].id))).toBe(true);
      });
    }
  });

  it('only shows native species with a photo', () => {
    for (const s of chains.flat()) {
      expect(s.status).toBeUndefined();
      expect(s.image?.url).toBeTruthy();
    }
  });

  it('is the same all day, and changes often', () => {
    expect(chainOfDay(species, symbiosis, 'northeast_pa', days[0])).toEqual(chains[0]);
    expect(new Set(chains.map(c => c.map(s => s.id).join())).size).toBeGreaterThan(80);
    expect(new Set(chains.map(c => c[0].id)).size).toBeGreaterThan(30);
  });

  it('is left out when there is no data for the region', () => {
    expect(chainOfDay(species, symbiosis, 'nowhere', days[0])).toBeNull();
  });
});
