import { splitName } from '../../lib/tightName';

/** A name where there is little room: what it is first, then which one. So what gets cut off is never the word that matters */
export function TightName({ name, className = '' }: { name: string; className?: string }) {
  const parts = splitName(name);
  if (!parts) return <span className={`line-clamp-2 ${className}`}>{name}</span>;
  return (
    <span className={`block max-w-full ${className}`}>
      <span className="sr-only">{name}</span>
      <span aria-hidden="true" className="block">{parts.kind}</span>
      <span aria-hidden="true" className="line-clamp-2 font-normal text-stone-600">{parts.which}</span>
    </span>
  );
}
