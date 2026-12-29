import { describe, expect, it } from 'vitest';
import { buildIndexes } from '../../data';
import { basePack } from '../../test/realData';
import { ideasOn, placesOn, RIVER_MAPS } from '../riverMaps';

describe('river maps', () => {
  const { decks, planned, paths } = buildIndexes([basePack]);
  const pennypack = RIVER_MAPS.find(map => map.id === 'pennypack-creek')!;
  const delaware = RIVER_MAPS.find(map => map.id === 'delaware-philadelphia')!;

  it('groups the existing places and the river ideas without moving their region', () => {
    expect(placesOn(pennypack, decks).map(d => d.id)).toEqual(['pennypack', 'beaver_pond', 'meadow', 'backyard_wood', 'upper_pennypack', 'pennypack_mouth']);
    expect(placesOn(delaware, decks).map(d => d.id)).toEqual(['tinicum']);
    expect(ideasOn(pennypack, planned).map(p => p.name)).toEqual(['Worn-out farm field']);
    expect(ideasOn(delaware, planned).map(p => p.name)).toEqual(['Mussel river', 'Cramer Hill waterfront', 'Washington Avenue Pier']);
    expect(pennypack.spots.pennypack_mouth[1]).toBeGreaterThan(Math.max(...pennypack.places.filter(id => id !== 'pennypack_mouth').map(id => pennypack.spots[id][1])));
    expect(paths.find(p => p.between.includes('pennypack') && p.between.includes('tinicum'))?.opens?.to).toBe('tinicum');
  });
});
