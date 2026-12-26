import data from '../data/silhouettes.json';
import { BIRD_FORMS, INSECT_FORMS, PLANT_FORMS } from './designTokens';

export const shapes: Record<string, { box: string; d: string; from?: string }> = data.shapes;

/** Kinds that share the shape of a close relative */
const LIKE: Record<string, string> = {
  eagle: 'raptor', falcon: 'raptor', kite: 'raptor', accipiter: 'raptor', vulture: 'raptor', plover: 'shorebird', quail: 'galliforme',
  toad: 'frog', treefrog: 'frog', amphibian: 'frog', newt: 'salamander', lizard: 'salamander', skink: 'salamander', anole: 'salamander',
  glass_lizard: 'snake', reptile: 'snake', worm: 'snake', tortoise: 'turtle',
  spider: 'bug', arachnid: 'bug', scorpion: 'crustacean', arthropod: 'bug', invertebrate: 'bug', mollusk: 'crustacean',
};

export function shapeFor(form: string): string {
  if (shapes[form]) return form;
  if (LIKE[form]) return LIKE[form];
  if (BIRD_FORMS.has(form)) return 'songbird';
  if (INSECT_FORMS.has(form)) return 'insect';
  return PLANT_FORMS.has(form) ? 'plant' : 'mammal';
}
