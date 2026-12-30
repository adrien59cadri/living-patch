export const SOIL_ROOM = [4, 8, 12] as const;
export const SOIL_MODELS = ['no-soil', 'timed', 'persistent-cover'] as const;
export type SoilModel = typeof SOIL_MODELS[number];
export type SoilStage = 0 | 1 | 2;

export function nextSoilStage(model: SoilModel, stage: SoilStage, turn: number, tenuredPlants: number): SoilStage {
  if (model === 'no-soil') return 2;
  if (model === 'timed') return Math.min(2, Math.floor(turn / 12)) as SoilStage;
  if (stage === 0 && tenuredPlants >= 4) return 1;
  if (stage === 1 && tenuredPlants >= 7) return 2;
  return stage;
}
