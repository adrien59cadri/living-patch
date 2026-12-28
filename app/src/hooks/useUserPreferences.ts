import { createContext, useContext } from 'react';
import type { EcologicalStatusMode } from '../types';

export interface UserPreferences {
  showThumbnailsInList: boolean;
  ecologicalStatusMode: EcologicalStatusMode;
  /** Try other ways to see the patch in the game */
  betaViews: boolean;
  /** Offer the campaign, which is a trial */
  betaCampaign: boolean;
}

export const defaultPreferences: UserPreferences = {
  showThumbnailsInList: false,
  ecologicalStatusMode: 'all',
  betaViews: false,
  betaCampaign: false,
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
