import { describe, it, expect } from 'vitest';
import { BEHAVIORS, DIETS, FORMS, FORM_GROUPS, HABITATS, HABITAT_GROUPS, KEYSTONE_TYPES, SEASONS, keysOf, replacements } from '../../lib/vocabulary.js';

const lists = { FORMS, HABITATS, SEASONS, DIETS };

describe('vocabulary', () => {
  it('has each word and each old word once, written the same way', () => {
    for (const words of Object.values(lists)) {
      const old = Object.values(words).flatMap((w: { formerly?: readonly string[] }) => w.formerly ?? []);
      const all = [...Object.keys(words), ...old];
      expect(new Set(all).size).toBe(all.length);
      for (const word of all) expect(word).toMatch(/^[a-z]+(_[a-z]+)*$/);
      expect(replacements(words).size).toBe(old.length);
    }
    expect(new Set(BEHAVIORS).size).toBe(BEHAVIORS.length);
  });

  it('never uses a group name for a word in it', () => {
    for (const [words, groups] of [[FORMS, FORM_GROUPS], [HABITATS, HABITAT_GROUPS]] as [Record<string, unknown>, object][]) {
      expect(keysOf(words).filter(w => w in groups)).toEqual([]);
    }
  });

  it('puts keystone types under ones that exist', () => {
    for (const type of Object.values(KEYSTONE_TYPES)) if ('under' in type) expect(KEYSTONE_TYPES).toHaveProperty(type.under);
  });
});
