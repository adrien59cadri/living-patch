import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { select, zoom, zoomIdentity } from 'd3';
import type { Species, Symbiosis } from '../types';
import {
  getFormColor,
  getLinkColorByStrength,
  getLinkOpacityByStrength,
  getLinkStrokeWidth,
  getNodeOpacityByDepth,
  transformToNodesEdges,
} from '../lib/bubbleTreeUtils';
import type { SpeciesNode } from '../lib/bubbleTreeUtils';
import { LABEL_FONT_SIZE, LINE_HEIGHT, layoutDiagram } from '../lib/diagramLayout';
import type { PlacedLink, PlacedNode } from '../lib/diagramLayout';
import { formLabel, symbiosisLabel } from '../lib/labels';

interface Props {
  /** ID of focal (center) species */
  focalId: string;
  speciesById: Map<string, Species>;
  symbiosisBySpeciesId: Map<string, Symbiosis[]>;
  /** Called with the ID of a partner when it is chosen */
  onNodeClick?: (speciesId: string) => void;
  /** Pixels. Fills the container when left out. */
  width?: number;
  height?: number;
  /** How many relationships away from the focal species to show */
  maxDepth?: number;
}

const MIN_SIZE = 320;

/** The size of an element, kept up to date as it changes. */
function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 800, height: 600 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => {
      const { width, height } = element.getBoundingClientRect();
      setSize({ width: Math.max(width, MIN_SIZE), height: Math.max(height, MIN_SIZE) });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

function Link({ link, arrowPrefix }: { link: PlacedLink; arrowPrefix: string }) {
  const { x1, y1, x2, y2, type, strength, direction, description } = link;
  const color = getLinkColorByStrength(type, strength);
  const arrow = `url(#${arrowPrefix}${color.slice(1)})`;
  return (
    <line
      className="diagram-link"
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={getLinkStrokeWidth(strength)}
      opacity={getLinkOpacityByStrength(strength)}
      // The arrow points at the species that is eaten, parasitized or suppressed.
      markerStart={direction === 'inward' ? arrow : undefined}
      markerEnd={direction === 'outward' ? arrow : undefined}
    >
      <title>{description}</title>
    </line>
  );
}

function Node({ node, onSelect }: { node: PlacedNode; onSelect?: (id: string) => void }) {
  const isFocal = node.depth === 0;
  const select = isFocal || !onSelect ? undefined : () => onSelect(node.id);
  return (
    <g
      className={`node node-${node.id} ${select ? 'cursor-pointer' : ''}`}
      transform={`translate(${node.x},${node.y})`}
      onClick={select}
      {...(select && {
        role: 'button',
        tabIndex: 0,
        'aria-label': node.name,
        onKeyDown: (event: React.KeyboardEvent) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          select();
        },
      })}
    >
      <circle
        className="diagram-node"
        r={node.r}
        fill={getFormColor(node.form)}
        opacity={getNodeOpacityByDepth(node.depth)}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={LABEL_FONT_SIZE}
        fontWeight={isFocal ? 'bold' : 500}
        fill="#333333"
        // A pale outline keeps names readable where a line passes behind them
        stroke={isFocal ? undefined : '#fafafa'}
        strokeWidth={3}
        paintOrder="stroke"
        pointerEvents="none"
      >
        {node.lines.map((line, i) => (
          <tspan key={i} x={0} y={node.labelY + i * LINE_HEIGHT}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
}

/** Explains only the colors and lines that are in this diagram. */
function Legend({ nodes, links }: { nodes: SpeciesNode[]; links: PlacedLink[] }) {
  const forms = new Map(nodes.map(n => [formLabel(n.form), getFormColor(n.form)]));
  const types = [...new Set(links.map(l => l.type))];
  const strengths = (['critical', 'important', 'incidental'] as const).filter(s => links.some(l => l.strength === s));
  return (
    <div className="legend px-3 py-2 text-xs text-stone-600 flex flex-wrap gap-x-3 gap-y-1">
      {[...forms].map(([label, color]) => (
        <span key={label} className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
          {label}
        </span>
      ))}
      {types.map(type => (
        <span key={type} className="inline-flex items-center gap-1">
          <span className="w-4 h-0.5" style={{ backgroundColor: getLinkColorByStrength(type, 'important') }} />
          {symbiosisLabel(type)}
        </span>
      ))}
      {strengths.length > 1 &&
        strengths.map(strength => (
          <span key={strength} className="inline-flex items-center gap-1">
            <span className="w-4 bg-stone-500" style={{ height: getLinkStrokeWidth(strength) }} />
            {strength}
          </span>
        ))}
      {links.some(l => l.direction) && <span>→ points at the species that is harmed</span>}
    </div>
  );
}

/**
 * A species and the species it is linked to. Choosing one calls onNodeClick; with more than one
 * step shown, the diagram can also be zoomed and dragged.
 */
export function RelationshipBubbleTree({
  focalId,
  speciesById,
  symbiosisBySpeciesId,
  onNodeClick,
  width: fixedWidth,
  height: fixedHeight,
  maxDepth = 1,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const arrowPrefix = `${useId()}-arrow-`;
  const size = useSize(frameRef);
  const width = fixedWidth ?? size.width;
  const height = fixedHeight ?? size.height;

  const layout = useMemo(() => {
    if (!speciesById.has(focalId)) return null;
    const { nodes, links } = transformToNodesEdges(focalId, speciesById, symbiosisBySpeciesId, maxDepth);
    return layoutDiagram(nodes, links, width, height);
  }, [focalId, speciesById, symbiosisBySpeciesId, maxDepth, width, height]);

  const canZoom = maxDepth > 1;
  const [view, setView] = useState('');
  useEffect(() => {
    if (!canZoom || !svgRef.current) return;
    const svg = select(svgRef.current);
    const behavior = zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 6])
      .on('zoom', event => setView(event.transform.toString()));
    svg.call(behavior);
    svg.call(behavior.transform, zoomIdentity);
    return () => { svg.on('.zoom', null); };
  }, [canZoom, focalId]);

  if (!layout) return null;
  const focal = layout.nodes.find(n => n.depth === 0);
  const arrowColors = [
    ...new Set(layout.links.filter(l => l.direction).map(l => getLinkColorByStrength(l.type, l.strength))),
  ];

  return (
    <div className="flex flex-col w-full h-full bg-[#fafafa]">
      <div
        ref={frameRef}
        className="flex-1 min-h-0 w-full overflow-hidden"
        style={{ width: fixedWidth, height: fixedHeight }}
      >
        <svg
          ref={svgRef}
          width={width}
          height={height}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="block max-w-full"
          role="group"
          aria-label={`Species linked to ${focal?.name ?? ''}`}
        >
          <defs>
            {arrowColors.map(color => (
              <marker
                key={color}
                id={arrowPrefix + color.slice(1)}
                viewBox="0 0 8 8"
                markerWidth={9}
                markerHeight={9}
                refX={7}
                refY={4}
                orient="auto-start-reverse"
                markerUnits="userSpaceOnUse"
              >
                <path d="M0,0 L8,4 L0,8 z" fill={color} />
              </marker>
            ))}
          </defs>
          <g transform={canZoom ? view : undefined}>
            <g className="links">
              {layout.links.map((link, i) => (
                <Link key={i} link={link} arrowPrefix={arrowPrefix} />
              ))}
            </g>
            <g className="nodes">
              {layout.nodes.map(node => (
                <Node key={node.id} node={node} onSelect={onNodeClick} />
              ))}
            </g>
          </g>
        </svg>
      </div>
      {layout.links.length > 0 && <Legend nodes={layout.nodes} links={layout.links} />}
    </div>
  );
}

export default RelationshipBubbleTree;
