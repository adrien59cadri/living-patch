import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** One line of a menu: where it goes, and what is there */
export function Row({ to, name, children }: { to: string; name: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="flex items-center justify-between gap-3 py-3 text-stone-800 no-underline hover:text-emerald-800">
        <span>
          <span className="block text-sm font-semibold">{name}</span>
          <span className="block text-sm text-stone-600">{children}</span>
        </span>
        <span aria-hidden="true" className="text-stone-400">›</span>
      </Link>
    </li>
  );
}
