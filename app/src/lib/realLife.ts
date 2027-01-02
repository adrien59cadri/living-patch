import type { Deck, Species } from '../types';
import { PLANT_FORMS } from './designTokens';
import type { LessonId } from './lessons';

/** The page about the real world, opened at one place or one topic */
export const realPlace = (id: string) => `/real?place=${encodeURIComponent(id)}`;
export const realTopic = (id: LessonId) => `/real?topic=${id}`;

/** The topics, sorted for people who come to read rather than to play */
export const TOPICS: { title: string; ids: LessonId[] }[] = [
  { title: 'How nature holds together', ids: ['foodweb', 'keystone', 'neighbors', 'patches'] },
  { title: 'What goes wrong', ids: ['deer', 'invasive', 'pest', 'runaway', 'blight', 'flood', 'drought', 'dry_year', 'dam_break', 'poor_settlement', 'runoff'] },
  { title: 'What people do about it', ids: ['volunteers', 'boxes', 'light', 'meadow', 'pond', 'fishing', 'dam', 'open_stream', 'corridor'] },
];

/** The topics that a species is a part of, from the traits that the data gives it */
export function topicsOf(species: Species, decks: Deck[]): LessonId[] {
  const isInvasive = species.status === 'i' || !!species.occurrences?.some(o => o.status === 'i');
  const topics: [LessonId, unknown][] = [
    ['deer', species.hunts_fawns || decks.some(d => d.grazer === species.id)],
    ['dam', species.builds_dams],
    ['invasive', isInvasive && PLANT_FORMS.has(species.form)],
    ['pest', isInvasive && species.form === 'insect'],
    ['runaway', species.outbreaks],
    ['boxes', species.nest_boxes],
    ['runoff', species.clean_gravel || species.makes_hedge],
    ['meadow', species.eats_seedlings],
    ['neighbors', species.arrives],
    ['keystone', species.is_keystone],
    ['foodweb', true],
  ];
  return topics.flatMap(([id, applies]) => (applies ? [id] : []));
}

export const placesWith = (species: Species, decks: Deck[]) => decks.filter(d => d.species.includes(species.id));
