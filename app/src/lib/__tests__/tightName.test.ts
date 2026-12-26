import { expect, it } from 'vitest';
import { splitName } from '../tightName';

it('says first what a species is, then which one', () => {
  expect(splitName('Common Eastern Bumble Bee')).toEqual({ kind: 'Bumble Bee', which: 'Common Eastern' });
  expect(splitName('Great Blue Heron')).toEqual({ kind: 'Heron', which: 'Great Blue' });
  expect(splitName('Ruby-throated Hummingbird')).toEqual({ kind: 'Hummingbird', which: 'Ruby-throated' });
  for (const name of ['Carpenter Ant', 'Coyote', 'Tree of Heaven', 'Groundhog (Woodchuck)']) expect(splitName(name)).toBeNull();
});
