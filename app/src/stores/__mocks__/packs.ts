import { basePack } from '../../test/realData';

const state = {
  loadedPacks: [basePack],
  isInitialized: true,
  initializePacks: () => Promise.resolve(),
};

const selectorFn = (selector?: (s: typeof state) => unknown) =>
  selector ? selector(state) : state;

export const usePacksStore = Object.assign(selectorFn, {
  getState: () => state,
});
