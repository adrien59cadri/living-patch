import { createContext, useContext } from 'react';
import type { Language } from '../../../pack-tools/lib/vocabulary';
import type { Level } from '../lib/level';
import type { EcologicalStatusMode } from '../types';
import type { MapDrawing } from '../components/game/storyMapOptions';

export interface UserPreferences {
  showThumbnailsInList: boolean;
  ecologicalStatusMode: EcologicalStatusMode;
  /** What species names and texts are shown in. The rest of the app is in English */
  speciesLanguage: Language;
  /** Offer the campaign, which is a trial */
  betaCampaign: boolean;
  betaValley?: boolean;
  /** Offer a slower pace for new long games, which is a trial */
  betaSlow: boolean;
  /** Play any place of a map from the start, instead of opening one with another */
  showDevelopment?: boolean;
  allPlaces: boolean;
  /** How hard new long games are */
  level: Level;
  storyMapDrawing?: MapDrawing;
}

export const defaultPreferences: UserPreferences = {
  showThumbnailsInList: false,
  ecologicalStatusMode: 'all',
  speciesLanguage: 'en',
  betaCampaign: false,
  betaValley: false,
  betaSlow: false,
  showDevelopment: false,
  allPlaces: false,
  level: 'usual',
};

export const STORAGE_KEY = 'living-patch-preferences';

export interface ContextValue {
  preferences: UserPreferences;
  setPreferences: (prefs: UserPreferences) => void;
}

export const UserPreferencesContext = createContext<ContextValue | null>(null);

export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  if (!context) {
    throw new Error('useUserPreferences must be used within UserPreferencesProvider');
  }
  return context;
}
