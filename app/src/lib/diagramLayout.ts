/**
 * Places the relationship diagram: the chosen species in the middle, its partners around it, and
 * their partners further out. Pure arithmetic, so it can be tested without a browser.
 */
import { getNodeSizeByDepth } from './bubbleTreeUtils';
import type { SpeciesEdge, SpeciesNode } from './bubbleTreeUtils';

export interface PlacedNode extends SpeciesNode {
  x: number;
  y: number;
  r: number;
  /** The name, broken into lines */
  lines: string[];
  /** Vertical centre of the first line, relative to the node */
  labelY: number;
}

export interface PlacedLink extends SpeciesEdge {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DiagramLayout {
  /** Drawing size. Larger than the space available when a crowded diagram has to be shrunk to fit. */
  width: number;
  height: number;
  nodes: PlacedNode[];
  links: PlacedLink[];
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export const LABEL_FONT_SIZE = 12;
export const LINE_HEIGHT = 14;
const CHAR_WIDTH = 6.4;
const MAX_LINE_CHARS = 14;
const EDGE_GAP = 6;
const PARALLEL_GAP = 7;
const GROWTH = 1.12;
const MAX_GROWTH_STEPS = 12;

const FORM_ORDER = ['bird', 'mammal', 'amphibian', 'reptile', 'insect', 'plant'];

/** Break a name into lines of about 14 characters without splitting words. */
export function wrapLabel(name: string): string[] {
  const lines: string[] = [];
  for (const word of name.split(' ')) {
    const last = lines.length - 1;
    if (last >= 0 && `${lines[last]} ${word}`.length <= MAX_LINE_CHARS) lines[last] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Distance from a bubble's centre to the first line of the name under it. */
function labelOffset(r: number): number {
  return r + LINE_HEIGHT * 0.7;
}

/** The space a node and its label take up. */
export function nodeBox({ x, y, r, lines, labelY }: PlacedNode): Box {
  const half = Math.max(r, (Math.max(...lines.map(l => l.length)) * CHAR_WIDTH) / 2);
  return {
    left: x - half,
    right: x + half,
    top: y - r,
    bottom: Math.max(y + r, y + labelY + (lines.length - 0.5) * LINE_HEIGHT),
  };
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
}

function hasOverlap(nodes: PlacedNode[]): boolean {
  const boxes = nodes.map(nodeBox);
  return boxes.some((box, i) => boxes.slice(i + 1).some(other => boxesOverlap(box, other)));
}

function formRank(form: string): number {
  const rank = FORM_ORDER.indexOf(form);
  return rank === -1 ? FORM_ORDER.length : rank;
}

function placeNodes(nodes: SpeciesNode[], links: SpeciesEdge[], width: number, height: number): PlacedNode[] {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const children = new Map<string, SpeciesNode[]>();
  const claimed = new Set<string>();
  for (const { source, target } of links) {
    const child = byId.get(target);
    if (!child || claimed.has(target)) continue;
    claimed.add(target);
    children.set(source, [...(children.get(source) ?? []), child]);
  }
  for (const list of children.values()) {
    list.sort((a, b) => formRank(a.form) - formRank(b.form) || a.form.localeCompare(b.form) || a.name.localeCompare(b.name));
  }

  const weights = new Map<string, number>();
  const weigh = (id: string): number => {
    const total = Math.max(1, (children.get(id) ?? []).reduce((sum, child) => sum + weigh(child.id), 0));
    weights.set(id, total);
    return total;
  };

  const rings = Math.max(1, ...nodes.map(n => n.depth));
  const countAt = (depth: number) => nodes.filter(n => n.depth === depth).length;
  const crowded = Array.from({ length: rings + 1 }, (_, depth) => countAt(depth) > 8 * depth);
  const seenAt: number[] = Array(rings + 1).fill(0);

  // Leave room at the edges for the longest name and the tallest label.
  const labels = nodes.filter(n => n.depth > 0).map(n => wrapLabel(n.name));
  const longest = Math.max(0, ...labels.flat().map(line => line.length));
  const tallest = Math.max(0, ...labels.map(l => l.length));
  const bubble = getNodeSizeByDepth(1);
  const marginX = Math.max(bubble, (longest * CHAR_WIDTH) / 2) + EDGE_GAP;
  const marginTop = bubble + EDGE_GAP;
  const marginBottom = labelOffset(bubble) + tallest * LINE_HEIGHT + EDGE_GAP;

  const centreX = width / 2;
  const centreY = marginTop + (height - marginTop - marginBottom) / 2;
  const radiusX = Math.max(40, width / 2 - marginX);
  const radiusY = Math.max(40, (height - marginTop - marginBottom) / 2);

  const placed: PlacedNode[] = [];
  const place = (node: SpeciesNode, from: number, to: number) => {
    const { depth } = node;
    const r = getNodeSizeByDepth(depth);
    const lines = wrapLabel(node.name);
    const angle = (from + to) / 2;
    // A crowded ring puts every other species a little closer in, which doubles the room for names.
    const inward = depth > 0 && crowded[depth] && seenAt[depth]++ % 2 === 1 ? 0.38 / rings : 0;
    const reach = depth / rings - inward;
    placed.push({
      ...node,
      x: centreX + Math.cos(angle) * radiusX * reach,
      y: centreY + Math.sin(angle) * radiusY * reach,
      r,
      lines,
      labelY: depth === 0 ? (-(lines.length - 1) * LINE_HEIGHT) / 2 : labelOffset(r),
    });
    let start = from;
    for (const child of children.get(node.id) ?? []) {
      const sweep = ((to - from) * weights.get(child.id)!) / weights.get(node.id)!;
      place(child, start, start + sweep);
      start += sweep;
    }
  };

  const focal = nodes.find(n => n.depth === 0);
  if (focal) {
    weigh(focal.id);
    place(focal, -Math.PI / 2, (3 * Math.PI) / 2);
  }
  return placed;
}

function placeLinks(links: SpeciesEdge[], nodes: PlacedNode[]): PlacedLink[] {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const pairOf = (link: SpeciesEdge) => `${link.source}|${link.target}`;
  const totals = new Map<string, number>();
  for (const link of links) totals.set(pairOf(link), (totals.get(pairOf(link)) ?? 0) + 1);
  const used = new Map<string, number>();

  return links.flatMap(link => {
    const a = byId.get(link.source);
    const b = byId.get(link.target);
    if (!a || !b) return [];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const ux = (b.x - a.x) / length;
    const uy = (b.y - a.y) / length;

    // Two relationships between the same pair run side by side instead of hiding each other.
    const index = used.get(pairOf(link)) ?? 0;
    used.set(pairOf(link), index + 1);
    const shift = (index - (totals.get(pairOf(link))! - 1) / 2) * PARALLEL_GAP;

    return [{
      ...link,
      x1: a.x + ux * a.r - uy * shift,
      y1: a.y + uy * a.r + ux * shift,
      x2: b.x - ux * (b.r + 2) - uy * shift,
      y2: b.y - uy * (b.r + 2) + ux * shift,
    }];
  });
}

/** Lay the diagram out for a given space, enlarging the drawing until no names overlap. */
export function layoutDiagram(
  nodes: SpeciesNode[],
  links: SpeciesEdge[],
  width: number,
  height: number,
): DiagramLayout {
  let drawingWidth = width;
  let drawingHeight = height;
  let placed = placeNodes(nodes, links, drawingWidth, drawingHeight);
  for (let step = 0; step < MAX_GROWTH_STEPS && hasOverlap(placed); step++) {
    drawingWidth *= GROWTH;
    drawingHeight *= GROWTH;
    placed = placeNodes(nodes, links, drawingWidth, drawingHeight);
  }
  return { width: drawingWidth, height: drawingHeight, nodes: placed, links: placeLinks(links, placed) };
}
