import type { Symbiosis } from '../types';

/** Where a relationship claim comes from — or that nobody has recorded a source yet. */
export function EvidenceNote({ symbiosis }: { symbiosis: Symbiosis }) {
  if (!symbiosis.evidence) {
    return <p className="px-2 pt-1 text-xs text-stone-500">No source recorded yet</p>;
  }
  return (
    <div className="px-2 pt-1 text-xs text-stone-500">
      {symbiosis.evidence.map(({ title, url, quote }) => (
        <p key={url}>
          {symbiosis.confidence === 'inferred' ? 'Inferred from' : 'Source'}:{' '}
          <a href={url} target="_blank" rel="noopener noreferrer" title={quote} className="underline hover:text-stone-700">
            {title} ↗
          </a>
          {' '}({new URL(url).hostname.replace(/^(www|en)\./, '')})
        </p>
      ))}
    </div>
  );
}
