import type { Board, Giver, Help } from './board';

/** The patches that gave something, also in games from when only one could */
export const giversOf = (help: Help | undefined): Giver[] =>
  help?.from ?? (help?.place ? [{ place: help.place, name: help.name, gives: [...help.species, ...help.seeds, ...(help.stock ?? [])] }] : []);

/** The help that this deal took. Some of what was offered may not suit the land, or is on a card anyway */
export function takenHelp({ help, comers = [], seeds = [], stock = [] }: Board): Help | null {
  if (!help) return null;
  const here = new Set([...comers, ...seeds, ...stock]);
  const from = giversOf(help).map(giver => ({ ...giver, gives: giver.gives.filter(id => here.has(id)) })).filter(giver => giver.gives.length > 0);
  return from.length > 0 ? { ...help, from } : null;
}

// In a short code, what each gave is its place in the lists that come before, so no species is written twice
const all = (help: Help) => [...help.species, ...help.seeds, ...(help.stock ?? [])];
export const writeGivers = (help: Help): string =>
  (help.from ?? []).map(({ place, name, gives }) => [place, name, gives.map(id => all(help).indexOf(id)).join('.')].join('~')).join(';');
export const readGivers = (text: string, help: Help): Giver[] =>
  text.split(';').map(part => {
    const [place, name = '', gives = ''] = part.split('~');
    return { place, name, gives: gives.split('.').flatMap(at => all(help)[Number(at)] ?? []) };
  });
