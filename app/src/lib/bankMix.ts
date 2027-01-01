/** Stream-bank plants supported by the sources in the bank guide. */
export const BANK_MIX = {
  rush: ['plant_soft-rush'],
  shrub: ['plant_buttonbush', 'plant_american-elderberry'],
  tree: ['plant_black-willow', 'plant_river-birch'],
} as const;

export const bankMixPlants: readonly string[] = Object.values(BANK_MIX).flat();

export function bankMixOf(patch: readonly string[]) {
  return {
    rush: BANK_MIX.rush.some(id => patch.includes(id)),
    shrub: BANK_MIX.shrub.some(id => patch.includes(id)),
    tree: BANK_MIX.tree.some(id => patch.includes(id)),
  };
}
