import type { Species } from '../types';
import { POND, afterBreak, fitAt } from './water';
import { belongsIn, onlyIn, settingById } from './settings';
import type { SetbackId } from '../../../pack-tools/lib/vocabulary';

/**
 * What can go wrong late in a game. Each puzzle has one, announced from the start, on top of the
 * deer and the invasive plants. The deck says which can come on each kind of land. Why these, and where the facts come from, is in docs/game-design.md.
 */
export type { SetbackId };

export interface Setback {
  id: SetbackId;
  name: string;
  icon: string;
  /** What it does, after its name: "Flood: washes away ..." */
  does: string;
  /** Said of a plant it would take */
  risk: string;
  /** Said of a plant it took */
  took: string;
  /** Which plants it takes. Left out for the blight, which takes the plant most animals rely on */
  hits?: (species: Species) => boolean;
  /** Takes animals as well, when the ground they live on goes */
  hitsAnimals?: true;
  /** What a player can pay for to stop it */
  protect?: { label: string; done: string };
}

/** What a drought does while a dam holds water back */
export const WATERED_DROUGHT = { does: 'finds water behind the dam, and does no harm', hits: () => false, protect: undefined };

/** What a break does while enough beavers live here */
export const MENDED_BREAK = { does: 'is mended by your beavers overnight, and does no harm', hits: () => false, protect: undefined };
/** And when there is no water left to lose */
export const EMPTY_BREAK = { does: 'finds no water left to let out', hits: () => false, protect: undefined };

const creek = settingById('creek');

export const SETBACKS: Record<SetbackId, Setback> = {
  poor_settlement: {
    id: 'poor_settlement', name: 'Poor settlement', icon: '🌊',
    does: 'stops wild arrivals for one turn', hits: () => false,
    risk: 'No new settlers', took: 'did not settle',
  },
  blight: {
    id: 'blight', name: 'Blight', icon: '🍂',
    does: 'kills the plant most of your animals rely on',
    risk: 'At risk from the blight', took: 'was killed by the blight',
  },
  flood: {
    id: 'flood', name: 'Flood', icon: '🌊',
    does: "washes away plants that don't grow by water",
    risk: 'A flood would take it', took: 'was washed away by the flood',
    hits: s => !belongsIn(s.habitat, creek),
    protect: { label: 'Hold the bank with logs', done: 'Logs hold the bank, so the flood will do no harm.' },
  },
  drought: {
    id: 'drought', name: 'Drought', icon: '☀️',
    does: 'kills plants that only grow on wet ground',
    risk: 'A drought would kill it', took: 'dried out in the drought',
    hits: s => onlyIn(s.habitat, creek),
    protect: { label: 'Store water', done: 'You have stored water, so the drought will do no harm.' },
  },
  dam_break: {
    id: 'dam_break', name: 'Dam break', icon: '🌧️',
    does: 'lets out most of the water, and what lives in it goes too',
    risk: 'Would go if the dam broke', took: 'could not stay when the water went',
    // From a full pond. Later in a game it depends on the water there is: see setbackOf
    hits: s => fitAt(s, afterBreak(POND)) === 'none', hitsAnimals: true,
    protect: { label: 'Mend the dam', done: 'You mended the dam, so it will hold.' },
  },
  dry_year: {
    id: 'dry_year', name: 'Dry year', icon: '☀️',
    does: 'stops plants from growing for some turns, while everything goes on eating',
    risk: 'Would go if the water fell', took: 'could not stay when the water fell',
    // What it takes depends on how many beavers there are: see setbackOf
    hits: () => false, hitsAnimals: true,
  },
  runoff: {
    id: 'runoff', name: 'Muddy runoff', icon: '🟤',
    does: 'washes soil off the fields into the stream, and buries clean gravel',
    risk: 'Mud in the stream would drive it out', took: 'left when mud buried the gravel it needs',
    hits: s => !!s.clean_gravel, hitsAnimals: true,
    protect: { label: 'Sow a grass strip by the stream', done: 'A strip of grass catches the mud, so the runoff will do no harm.' },
  },
};
