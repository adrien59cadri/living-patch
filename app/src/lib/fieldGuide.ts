import type { ChapterGoal } from './chapters';

export const guide = '/learn/field-guide';
export const themes = {
  water: 'Water',
  'stream-banks': 'Creeks and banks',
  meadows: 'Meadows',
  ponds: 'Ponds',
  pressure: 'Deer and invasive plants',
  community: 'Food and shelter',
};
export type Theme = keyof typeof themes;
export const topicPath = (theme: Theme) => theme === 'stream-banks' ? '/learn/stream-banks' : guide + '/' + theme;

export function themeOf(kind: ChapterGoal['kind']): Theme {
  switch (kind) {
    case 'bank_mix': case 'bank': case 'bank_kinds': case 'dry_open': case 'dry_trees': case 'gravel':
      return 'stream-banks';
    case 'grassland': case 'rotation': case 'refuge': case 'open':
      return 'meadows';
    case 'pond_access': case 'pond_edge': case 'kept_pond':
      return 'ponds';
    case 'clear': case 'few_deer': case 'weed_free': case 'looked_after': case 'quiet':
      return 'pressure';
    case 'water': case 'water_life': case 'settle_water': case 'dry_pond': case 'storm':
    case 'ages': case 'wild_finds': case 'independent': case 'settlers':
      return 'water';
    case 'animals': case 'backup': case 'calm': case 'feeding': case 'floor': case 'hands_off':
    case 'hedges': case 'lit': case 'pillars': case 'rare': case 'still_here': case 'thriving': case 'top_hunters':
      return 'community';
  }
}
