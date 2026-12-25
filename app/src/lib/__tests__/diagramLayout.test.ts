import { describe, expect, it } from 'vitest';
import { boxesOverlap, layoutDiagram, nodeBox, wrapLabel } from '../diagramLayout';
import { transformToNodesEdges } from '../bubbleTreeUtils';
import type { SpeciesEdge, SpeciesNode } from '../bubbleTreeUtils';
import { buildSymbiosisMap, makeSpecies, makeSymbiosis } from '../../test/fixtures';

function star(count: number): { nodes: SpeciesNode[]; links: SpeciesEdge[] } {
  const partners = Array.from({ length: count }, (_, i) => ({
    id: `p${i}`, name: `Eastern Long-named Species ${i}`, form: i % 2 ? 'bird' : 'tree', depth: 1,
  }));
  return {
    nodes: [{ id: 'focal', name: 'Focal', form: 'bird', depth: 0 }, ...partners],
    links: partners.map(p => ({ source: 'focal', target: p.id, type: 'mutualism', strength: 'important', description: '' })),
  };
}

describe('layoutDiagram', () => {
  it('puts the focal species in the middle and keeps its label inside the bubble', () => {
    const { nodes, width } = layoutDiagram([star(0).nodes[0]], [], 700, 500);
    expect(nodes[0].x).toBe(width / 2);
    expect(Math.abs(nodes[0].labelY)).toBeLessThan(nodes[0].r);
  });

  it.each([[3, 700, 550], [12, 700, 550], [25, 700, 550], [12, 340, 550], [25, 340, 550]])(
    'keeps %i names readable and on the drawing in %ix%i',
    (count, width, height) => {
      const { nodes, links } = star(count);
      const layout = layoutDiagram(nodes, links, width, height);
      const boxes = layout.nodes.map(nodeBox);
      boxes.forEach((box, i) => {
        expect(boxes.slice(i + 1).some(other => boxesOverlap(box, other))).toBe(false);
        expect(box.left).toBeGreaterThanOrEqual(0);
        expect(box.right).toBeLessThanOrEqual(layout.width);
        expect(box.top).toBeGreaterThanOrEqual(0);
        expect(box.bottom).toBeLessThanOrEqual(layout.height);
      });
    },
  );

  it('draws two relationships between the same pair side by side', () => {
    const { nodes, links } = star(1);
    const { links: placed } = layoutDiagram(nodes, [links[0], { ...links[0], type: 'herbivory' }], 700, 500);
    expect(Math.hypot(placed[0].x1 - placed[1].x1, placed[0].y1 - placed[1].y1)).toBeGreaterThan(5);
  });
});

it('wrapLabel never splits a word', () => {
  expect(wrapLabel('Eastern Tiger Swallowtail')).toEqual(['Eastern Tiger', 'Swallowtail']);
  expect(wrapLabel('Northern Red-bellied Cooter').join(' ')).toBe('Northern Red-bellied Cooter');
});

describe('arrow direction', () => {
  const hawk = makeSpecies('bird_hawk', 'raptor', { common_name: 'Hawk' });
  const mouse = makeSpecies('mammal_mouse', 'mammal', { common_name: 'Mouse' });
  const speciesById = new Map([[hawk.id, hawk], [mouse.id, mouse]]);
  const index = buildSymbiosisMap([makeSymbiosis('predation', hawk.id, [mouse.id])]);

  it.each([[hawk.id, 'outward'], [mouse.id, 'inward']])('from %s it still points at the prey', (focal, direction) => {
    const { links } = transformToNodesEdges(focal, speciesById, index, 1);
    expect(links[0]).toMatchObject({ direction, description: 'Hawk eats Mouse' });
  });
});
