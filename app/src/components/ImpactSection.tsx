import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Species, Symbiosis } from '../types';
import { simulateLoss } from '../lib/impact';
import type { Impact, ImpactLevel } from '../lib/impact';
import { getCommonName } from '../lib/labels';

interface Props {
  species: Species;
  symbiosis: Symbiosis[];
  speciesById: Map<string, Species>;
}

const LEVELS: { level: ImpactLevel; title: string; explanation: string; style: string }[] = [
  {
    level: 'severe', title: 'Could disappear too', style: 'border-l-red-500',
    explanation: 'Loses something critical, with no alternative recorded here.',
  },
  {
    level: 'strained', title: 'Would struggle', style: 'border-l-amber-500',
    explanation: 'Loses something it relies on.',
  },
  {
    level: 'minor', title: 'Would lose an option', style: 'border-l-stone-300',
    explanation: 'Has alternatives, or relies on it only a little.',
  },
];

function ImpactRow({ impact, style }: { impact: Impact; style: string }) {
  const { species, phrase, lost, notes, wave, alternatives } = impact;
  return (
    <li className={`border border-stone-200 border-l-4 ${style} rounded-lg bg-white p-3`}>
      <Link to={`/species/${species.id}`} className="text-sm font-medium text-emerald-700 hover:underline">
        {getCommonName(species.common_name)}
      </Link>
      <span className="text-sm text-stone-600"> {phrase} {getCommonName(lost.common_name)}</span>
      <p className="mt-1 text-xs text-stone-500">{notes}</p>
      {(wave > 1 || alternatives > 0) && (
        <p className="mt-1 text-xs text-stone-500">
          {wave > 1 && `Knock-on effect, step ${wave}. `}
          {alternatives > 0 && `${alternatives} alternative${alternatives === 1 ? '' : 's'} recorded.`}
        </p>
      )}
    </li>
  );
}

export function ImpactSection({ species, symbiosis, speciesById }: Props) {
  const [open, setOpen] = useState(false);
  const { impacts, released } = useMemo(
    () => simulateLoss(species.id, symbiosis, speciesById),
    [species.id, symbiosis, speciesById],
  );
  if (impacts.length === 0 && released.length === 0) return null;

  const count = (level: ImpactLevel) => impacts.filter(i => i.level === level).length;
  const summary = [
    count('severe') > 0 && `${count('severe')} could disappear too`,
    count('strained') > 0 && `${count('strained')} would struggle`,
    count('minor') > 0 && `${count('minor')} would lose an option`,
    released.length > 0 && `${released.length} might increase`,
  ].filter(Boolean).join(' · ');

  return (
    <section>
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 text-left rounded-lg border border-stone-200 bg-white p-3 hover:border-emerald-300"
      >
        <span>
          <span className="block text-sm font-semibold text-stone-800">What if it disappeared?</span>
          <span className="block text-xs text-stone-500 mt-0.5">{summary}</span>
        </span>
        <span className="text-stone-400" aria-hidden>{open ? '▾' : '▸'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-4">
          {LEVELS.map(({ level, title, explanation, style }) => {
            const rows = impacts.filter(i => i.level === level);
            if (rows.length === 0) return null;
            return (
              <div key={level}>
                <h3 className="text-sm font-semibold text-stone-700">{title}</h3>
                <p className="text-xs text-stone-500 mb-2">{explanation}</p>
                <ul className="space-y-2">
                  {rows.map(impact => <ImpactRow key={impact.species.id} impact={impact} style={style} />)}
                </ul>
              </div>
            );
          })}
          {released.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-stone-700">Might increase</h3>
              <p className="text-xs text-stone-500 mb-1">Eaten, crowded out or outcompeted by it today.</p>
              <p className="text-sm">
                {released.map((s, i) => (
                  <span key={s.id}>
                    {i > 0 && ', '}
                    <Link to={`/species/${s.id}`} className="text-emerald-700 hover:underline">{getCommonName(s.common_name)}</Link>
                  </span>
                ))}
              </p>
            </div>
          )}
          <p className="text-xs text-stone-500">
            A thought experiment based only on the relationships recorded in this app. Real ecosystems have many more.
          </p>
        </div>
      )}
    </section>
  );
}
