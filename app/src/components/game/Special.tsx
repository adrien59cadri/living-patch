import { useState } from 'react';
import { useUserPreferences } from '../../hooks/useUserPreferences';
import type { Feature } from '../../lib/features';

interface Props {
  title: string;
  features: Feature[];
  /** Those the player has not met in any place so far */
  fresh?: Feature[];
}

/** The cards lie over the bottom of a small screen, so what was asked for comes above them */
const bringUp = (text: HTMLElement | null) => text?.scrollIntoView?.({ block: 'start' });

/** What most other places lack, as icons with a name. A tap says what the player does with it */
export function Special({ title, features, fresh = [] }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const language = useUserPreferences().preferences.speciesLanguage;
  if (features.length === 0) return null;
  const shown = features.find(f => f.id === open);
  return (
    <section aria-label={title} className="text-sm text-stone-800">
      <div className="flex flex-wrap items-center gap-1.5">
        <h3 className="font-semibold">{title}</h3>
        {features.map(f => (
          <button
            key={f.id}
            aria-expanded={shown === f}
            onClick={() => setOpen(shown === f ? null : f.id)}
            className={`rounded-full border px-2 py-1 ${shown === f ? 'border-stone-900 bg-amber-100' : 'border-amber-400 bg-amber-50'}`}
          >
            <span aria-hidden="true">{f.icon}</span> {f.name[language]}{fresh.includes(f) && <strong> · New</strong>}
          </button>
        ))}
      </div>
      {shown && <p key={shown.id} ref={bringUp} role="status" className="mt-1 scroll-mt-28">{shown.about[language]}</p>}
    </section>
  );
}
