import data from '../data/silhouettes.json';
import { BIRD_FORMS, INSECT_FORMS, PLANT_FORMS } from './designTokens';

export const shapes: Record<string, { box: string; d: string; from?: string }> = data.shapes;

/** Kinds that share the shape of a close relative */
const LIKE: Record<string, string> = {
  vulture: 'raptor', toad: 'frog', amphibian: 'frog', lizard: 'salamander', reptile: 'snake',
  spider: 'bug', invertebrate: 'bug', mollusk: 'crustacean',
};

export function shapeFor(form: string): string {
  if (shapes[form]) return form;
  if (LIKE[form]) return LIKE[form];
  if (BIRD_FORMS.has(form)) return 'songbird';
  if (INSECT_FORMS.has(form)) return 'insect';
  return PLANT_FORMS.has(form) ? 'plant' : 'mammal';
}
