/** Places the species of a patch in rows: plants at the bottom, then each step of the food chain above. */

export const COLUMNS = 4;
export const ROW_HEIGHT = 84;
/** Room for the name of the step above its first row */
const LABEL_HEIGHT = 16;
/** From the top of a row to the middle of the photo */
const PHOTO_MIDDLE = 28;
/** Middle first, so a small patch looks balanced and nothing moves sideways as it grows */
const SLOTS = [1, 2, 0, 3];

export interface Spot {
  id: string;
  /** Middle of the photo: percent of the width, and pixels from the top */
  x: number;
  y: number;
}

export interface WebLayout {
  spots: Map<string, Spot>;
  /** Top of each step's band, in pixels, highest step first */
  bands: { step: number; top: number; height: number }[];
  height: number;
}

export function layoutWeb(patch: string[], steps: Map<string, number>, topStep: number): WebLayout {
  const spots = new Map<string, Spot>();
  const bands: WebLayout['bands'] = [];
  let top = 0;
  for (let step = topStep; step >= 0; step--) {
    const ids = patch.filter(id => steps.get(id) === step);
    if (ids.length === 0) continue;
    const rows = Math.ceil(ids.length / COLUMNS);
    ids.forEach((id, i) => {
      // New rows of the same step go on top, so the first ones stay at the bottom
      const row = rows - 1 - Math.floor(i / COLUMNS);
      // Every other row is shifted a little, so lines between rows don't hide behind photos
      const shift = (bands.length + row) % 2 === 0 ? -2.5 : 2.5;
      spots.set(id, {
        id,
        x: ((SLOTS[i % COLUMNS] + 0.5) * 100) / COLUMNS + shift,
        y: top + LABEL_HEIGHT + row * ROW_HEIGHT + PHOTO_MIDDLE,
      });
    });
    bands.push({ step, top, height: LABEL_HEIGHT + rows * ROW_HEIGHT });
    top += LABEL_HEIGHT + rows * ROW_HEIGHT;
  }
  return { spots, bands, height: top };
}
