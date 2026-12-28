import { longPath, patchPath } from './playPaths';
import { ADDS_A_TURN } from './slow';

const pond = { region: 'northeast_pa', id: 'beaver_pond' };
export const TRIALS = [
  { key: 'betaCampaign', name: 'Bring the creek back', about: 'A campaign of six missions over one year. It has its own saved patches.', to: '/play/story' },
  { key: 'betaWeather', name: 'Weather and dams', about: 'Rain, leaks and repairs change water levels in new Long and Let them come games at the Beaver pond.', to: longPath(pond.id) },
  { key: 'betaValley', name: 'The valley without us', about: 'Start a new Let them come game at the Beaver pond. After chapter 4, step back to one volunteer group.', to: patchPath(pond) },
  { key: 'betaSlow', name: 'Slower pace', about: `In new Long and Let them come games, add up to ${ADDS_A_TURN} species per turn. Plants need time to grow.`, to: '/play/long' },
] as const;
export type TrialKey = typeof TRIALS[number]['key'];
