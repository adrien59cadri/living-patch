import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { FilterSection, FilterTone } from '../lib/filterSections';
import { useUserPreferences } from '../hooks/useUserPreferences';

interface Props {
  section: FilterSection;
  selected: string[];
  onChange: (selected: string[]) => void;
  /** chips: compact pills throughout · panel: titled, with checkboxes */
  variant: 'chips' | 'panel';
}

const TONES: Record<FilterTone, { on: string; off: string; border: string }> = {
  amber: { on: 'bg-amber-600 text-white', off: 'bg-amber-100 text-amber-800 hover:bg-amber-200', border: 'border-amber-300' },
  emerald: { on: 'bg-emerald-600 text-white', off: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200', border: 'border-emerald-300' },
  sky: { on: 'bg-sky-600 text-white', off: 'bg-sky-100 text-sky-800 hover:bg-sky-200', border: 'border-sky-300' },
  stone: { on: 'bg-stone-600 text-white', off: 'bg-stone-100 text-stone-600 hover:bg-stone-200', border: 'border-stone-300' },
  rose: { on: 'bg-rose-600 text-white', off: 'bg-rose-100 text-rose-800 hover:bg-rose-200', border: 'border-rose-300' },
  violet: { on: 'bg-violet-700 text-white', off: 'bg-violet-100 text-violet-800 hover:bg-violet-200', border: 'border-violet-300' },
};

function toggle(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter(i => i !== item) : [...list, item];
}

function Chip({ label, active, tone, onClick }: { label: string; active: boolean; tone: FilterTone; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`text-xs px-2 py-0.5 rounded-full transition-colors ${active ? TONES[tone].on : TONES[tone].off}`}
    >
      {label}
    </button>
  );
}

function CheckboxItem({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-3.5 h-3.5 rounded border-stone-300 text-emerald-600 accent-emerald-600"
      />
      <span className="text-xs text-stone-600 group-hover:text-stone-900">{label}</span>
    </label>
  );
}

function GlobalFilterNotice() {
  return (
    <p className="text-xs text-violet-700">
      Global filter active —{' '}
      <Link to="/settings" className="underline hover:text-violet-900">change in Settings</Link>
    </p>
  );
}

export function FilterGroup({ section, selected, onChange, variant }: Props) {
  const { items, label, tone, childrenOf } = section;
  const { preferences } = useUserPreferences();
  const [opened, setOpened] = useState<string | null>(null);

  const isActive = (item: string) =>
    selected.includes(item) || (childrenOf?.(item).some(c => selected.includes(c)) ?? false);
  // Show the sub-categories of whatever was opened last, or of the current selection.
  const openItem = childrenOf ? opened ?? items.find(isActive) : undefined;
  const openChildren = openItem && childrenOf ? childrenOf(openItem) : [];

  /** Selecting a category replaces its sub-categories; clearing it clears them too. */
  const toggleCategory = (item: string) => {
    const family = [item, ...(childrenOf?.(item) ?? [])];
    const others = selected.filter(s => !family.includes(s));
    if (isActive(item)) {
      if (opened === item) setOpened(null);
      onChange(others);
    } else {
      setOpened(item);
      onChange([...others, item]);
    }
  };
  /** Choosing a sub-category narrows the search, so the whole-category filter is dropped. */
  const toggleChild = (child: string) => onChange(toggle(selected.filter(s => s !== openItem), child));

  const flatCheckboxes = variant === 'panel' && !childrenOf;

  return (
    <div className="space-y-1.5" role="group" aria-label={section.title}>
      {variant === 'panel' && (
        <span className="block text-xs font-medium text-stone-500 uppercase tracking-wide">{section.title}</span>
      )}
      {section.key === 'ecological_statuses' && preferences.ecologicalStatusMode !== 'all' && selected.length > 0 && (
        <GlobalFilterNotice />
      )}

      <div className={flatCheckboxes ? 'flex flex-col gap-1.5' : 'flex flex-wrap gap-1.5'}>
        {items.map(item =>
          flatCheckboxes ? (
            <CheckboxItem key={item} label={label(item)} checked={selected.includes(item)} onChange={() => onChange(toggle(selected, item))} />
          ) : (
            <Chip
              key={item}
              label={label(item)}
              active={isActive(item)}
              tone={tone}
              onClick={() => (childrenOf ? toggleCategory(item) : onChange(toggle(selected, item)))}
            />
          ),
        )}
      </div>

      {openChildren.length > 0 && (
        <div className={`pl-2 border-l-2 ${TONES[tone].border} ${variant === 'panel' ? 'space-y-1.5' : 'flex flex-wrap gap-1.5'}`}>
          {openChildren.map(child =>
            variant === 'panel' ? (
              <CheckboxItem key={child} label={`└─ ${label(child)}`} checked={selected.includes(child)} onChange={() => toggleChild(child)} />
            ) : (
              <Chip key={child} label={`└─ ${label(child)}`} active={selected.includes(child)} tone={tone} onClick={() => toggleChild(child)} />
            ),
          )}
        </div>
      )}
    </div>
  );
}
