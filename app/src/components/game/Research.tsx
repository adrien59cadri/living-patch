import { RESEARCH_STEPS, researchLabel, stepOf } from '../../lib/research';
import type { Research as Found } from '../../types';

/** What the place sheet says so far, with the way to it */
export function Research({ research }: { research?: Found }) {
  if (!research) return null;
  return (
    <p>
      <strong>{researchLabel(research)}.</strong> {research.says}
      {research.sheet && <> <a href={research.sheet} target="_blank" rel="noreferrer" className="font-medium text-emerald-700 underline">Read the place sheet</a></>}
    </p>
  );
}

/** Counts the places of a map by how far they are */
export function ResearchCounts({ playable, planned }: { playable: number; planned: { research?: Found }[] }) {
  const count = (step: keyof typeof RESEARCH_STEPS) => planned.filter(p => stepOf(p.research) === step).length;
  const parts = [`🎮 To play: ${playable}`, ...(['done', 'started', 'idea'] as const).filter(count).map(step => `${RESEARCH_STEPS[step]}: ${count(step)}`)];
  return <p className="px-1 pt-1 text-xs text-stone-600">{parts.join(' · ')}</p>;
}
