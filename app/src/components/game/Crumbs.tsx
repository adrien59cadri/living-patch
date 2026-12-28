import { Link } from 'react-router-dom';

/** The way back up, one level at a time: Play › World › Eastern Pennsylvania */
export function Crumbs({ trail = [] }: { trail?: [name: string, to: string][] }) {
  return (
    <nav aria-label="Where you are" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5">
        {[['Play', '/play'] as const, ...trail].map(([name, to], i) => (
          <li key={to}>{i > 0 && <span aria-hidden="true" className="mr-1.5 text-stone-500">›</span>}<Link to={to} className="inline-block py-1 font-medium text-emerald-700 underline">{name}</Link></li>
        ))}
      </ol>
    </nav>
  );
}
