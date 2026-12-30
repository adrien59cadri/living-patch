import type { Deck } from '../types';
import type { Language, SetbackId } from '../../../pack-tools/lib/vocabulary';
import { STARTING_HERD } from './herd';
import { HEDGE_KINDS, LIVING_BANK } from './numbers';
import type { Board } from './board';
import type { SettingId } from './settings';
import { mapLand } from './mapPlaces';
import { profiles } from './waterBudget';
import { LONG_RULES } from './rules';

/*
 * What makes a place special: something to do, or something about the land, that most places lack.
 * Worked out from the rules a place already has, so the list can't promise what a game doesn't do.
 */
interface Ground { land: SettingId; setbacks: readonly SetbackId[]; opens: boolean; herd: number }

export interface Feature {
  id: string;
  icon: string;
  name: Record<Language, string>;
  /** What it means for the player */
  about: Record<Language, string>;
  isAt: (ground: Ground) => boolean;
}

export const FEATURES: Feature[] = [
  { id: 'dam', icon: '🦫', name: { en: 'Beaver dam', fr: 'Barrage de castors' }, isAt: g => g.land === 'beaver_pond',
    about: {
      en: 'Feed the beavers or mend the dam yourself, or let the water go. A pond, a marsh and a meadow each have their own life.',
      fr: 'Nourrissez les castors, réparez le barrage vous-même ou laissez partir l’eau. L’étang, le marais et la prairie ont chacun leur vie.',
    } },
  { id: 'field', icon: '🌾', name: { en: 'Growing field', fr: 'Champ qui se referme' }, isAt: g => g.land === 'old_field',
    about: {
      en: 'Shrubs and trees move in by themselves. Choose when to mow, and how much.',
      fr: 'Arbustes et arbres s’installent tout seuls. Choisissez quand faucher, et combien.',
    } },
  { id: 'light', icon: '🌤️', name: { en: 'Light in the wood', fr: 'Lumière dans le bois' }, isAt: g => g.land === 'shady_woods',
    about: {
      en: 'Take out a tree to let sun reach the ground. The gap closes again, and weeds like light too.',
      fr: 'Retirez un arbre pour que le soleil touche le sol. La trouée se referme, et les mauvaises herbes aiment aussi la lumière.',
    } },
  { id: 'hedges', icon: '🌿', name: { en: 'Hedges', fr: 'Haies' }, isAt: g => g.land === 'hedgerows',
    about: {
      en: `Grow ${HEDGE_KINDS} kinds of hedge trees and shrubs, and they join up.`,
      fr: `Faites pousser ${HEDGE_KINDS} espèces d’arbres et d’arbustes de haie, et elles se rejoignent.`,
    } },
  { id: 'mud', icon: '🟤', name: { en: 'Clean gravel', fr: 'Gravier propre' }, isAt: g => g.setbacks.includes('runoff'),
    about: {
      en: 'Salmon, trout and pearl mussels need clean gravel in the stream. Rain washes mud over it unless something holds the soil.',
      fr: 'Saumons, truites et mulettes ont besoin de gravier propre dans le cours d’eau. La pluie y dépose de la boue si rien ne retient la terre.',
    } },
  { id: 'reef', icon: '🦪', name: { en: 'Oyster reef', fr: 'Récif d’huîtres' }, isAt: g => g.land === 'intertidal',
    about: {
      en: 'Build the ground itself out of shell, then bring young oysters and keep them alive.',
      fr: 'Construisez le sol lui-même avec des coquilles, puis apportez de jeunes huîtres et gardez-les en vie.',
    } },
  { id: 'tide', icon: '🌙', name: { en: 'Tides', fr: 'Marées' }, isAt: g => !!profiles[g.land].tide,
    about: {
      en: 'The tide brings water back every turn, so the ground hardly ever dries out.',
      fr: 'La marée ramène l’eau à chaque tour : le sol ne sèche presque jamais.',
    } },
  { id: 'flood', icon: '🌊', name: { en: 'Floods', fr: 'Crues' }, isAt: g => g.setbacks.includes('flood'),
    about: {
      en: `High water washes plants away. ${LIVING_BANK} kinds of plants with strong roots hold the bank.`,
      fr: `Les hautes eaux emportent des plantes. ${LIVING_BANK} espèces aux racines solides tiennent la berge.`,
    } },
  { id: 'deer', icon: '🦌', name: { en: 'Too many deer', fr: 'Trop de cerfs' }, isAt: g => g.herd > STARTING_HERD,
    about: {
      en: 'The herd is large when you begin and eats what you plant. Bring it down, or plant behind a fence.',
      fr: 'La harde est grande dès le début et mange ce que vous plantez. Réduisez-la, ou plantez derrière une clôture.',
    } },
  { id: 'stream', icon: '🐟', name: { en: 'Blocked stream', fr: 'Cours d’eau barré' }, isAt: g => g.opens,
    about: {
      en: 'From chapter 2 on you can open a blocked stream.',
      fr: 'À partir du chapitre 2, vous pouvez rouvrir un cours d’eau barré.',
    } },
];

const opensOne = (opens: Deck['opens']) => !!opens?.some(o => !o.isRetired && (!o.retiredFrom || o.retiredFrom > LONG_RULES));
const herdAt = ({ starts, on_map, grazing }: Deck) => starts?.find(s => s.id === on_map?.start)?.herd ?? grazing?.start ?? 0;
const featuresAt = (grounds: Ground[]) => FEATURES.filter(f => grounds.some(f.isAt));

/** What this game has. Not every new game in a place is dealt on the same land */
export const featuresOfBoard = (board: Board): Feature[] =>
  featuresAt([{ land: board.setting.id, setbacks: (board.setbacks ?? [board.setback]).map(s => s.id), opens: opensOne(board.opens), herd: board.herd }]);

/** What a place on the map can have, over all the kinds of land it is dealt on there */
export const featuresOfPlace = (deck: Deck): Feature[] =>
  featuresAt(deck.lands.filter(l => l.land === (mapLand(deck) ?? l.land)).map(({ land, setbacks, long_setbacks = [] }) => ({ land, setbacks: [...setbacks, ...long_setbacks], opens: opensOne(deck.opens), herd: herdAt(deck) })));

/** Every feature of some places together, each once */
export const featuresOfMap = (decks: Deck[]): Feature[] => {
  const here = new Set(decks.flatMap(featuresOfPlace));
  return FEATURES.filter(f => here.has(f));
};
