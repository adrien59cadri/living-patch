export type MapDrawing = 'landscape' | 'watershed' | 'trail';

export const drawings: { id: MapDrawing; name: string }[] = [
  { id: 'landscape', name: 'Landscape' },
  { id: 'watershed', name: 'Watershed' },
  { id: 'trail', name: 'Trail' },
];

export const positions: Record<MapDrawing, [number, number][]> = {
  landscape: [[4, 39], [54, 72], [4, 4], [54, 4]],
  watershed: [[54, 39], [4, 72], [54, 4], [4, 4]],
  trail: [[28, 39], [28, 72], [4, 4], [54, 4]],
};
