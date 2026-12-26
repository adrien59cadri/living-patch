import type { Species } from '../types';
import { belongsIn, onlyIn, settingById } from './settings';
import type { SettingId } from './settings';

/**
 * What can go wrong late in a game. Each puzzle has one, announced from the start, on top of the
 * deer and the invasive plants. Why these, and where the facts come from, is in docs/game-design.md.
 */
export type SetbackId = 'blight' | 'flood' | 'drought';

export interface Setback {
  id: SetbackId;
  name: string;
  icon: string;
  /** What it does, after its name: "Flood: washes away ..." */
  does: string;
  /** Why it takes a plant. Left out for the blight, which depends on the patch */
  why?: string;
  /** Said of a plant it would take */
  risk: string;
  /** Said of a plant it took */
  took: string;
  /** Which plants it takes. Left out for the blight, which takes the plant most animals rely on */
  hits?: (species: Species) => boolean;
  /** What a player can pay for to stop it */
  protect?: { label: string; done: string };
}

const creek = settingById('creek');

export const SETBACKS: Record<SetbackId, Setback> = {
  blight: {
    id: 'blight', name: 'Blight', icon: '🍂',
    does: 'kills the plant most of your animals rely on',
    risk: 'At risk from the blight', took: 'was killed by the blight',
  },
  flood: {
    id: 'flood', name: 'Flood', icon: '🌊',
    does: "takes 2 dots from plants that don't grow by water",
    why: "it doesn't grow by water, so it loses 2 dots.",
    risk: 'A flood would harm it', took: 'was washed away by the flood',
    hits: s => !belongsIn(s.habitat, creek),
    protect: { label: 'Hold the bank with logs', done: 'Logs hold the bank, so the flood will do no harm.' },
  },
  drought: {
    id: 'drought', name: 'Drought', icon: '☀️',
    does: 'takes 2 dots from plants that only grow on wet ground',
    why: 'it only grows on wet ground, so it loses 2 dots.',
    risk: 'A drought would harm it', took: 'dried out in the drought',
    hits: s => onlyIn(s.habitat, creek),
    protect: { label: 'Store water', done: 'You have stored water, so the drought will do no harm.' },
  },
};

/** Which setbacks suit each kind of land. They take turns, so one never comes two days running. */
export const SETBACKS_IN: Record<SettingId, SetbackId[]> = {
  woods: ['blight', 'drought'],
  meadow: ['drought', 'blight'],
  creek: ['flood', 'drought'],
};
