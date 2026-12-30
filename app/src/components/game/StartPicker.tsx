import type { Start } from '../../types';
import { startJob } from '../../lib/chapters';

interface Props {
  starts: Start[];
  /** The one picked, or null for the usual start */
  picked: Start | null;
  onPick: (start: Start | null) => void;
}

/** How a new long game begins: the usual way, or in one of the situations of this place */
export function StartPicker({ starts, picked, onPick }: Props) {
  const choices: (Start | null)[] = [null, ...starts];
  return (
    <fieldset className="text-sm text-stone-700">
      <legend className="font-semibold text-stone-900">How should a new game begin?</legend>
      <div className="mt-2 space-y-2">
        {choices.map(start => {
          const isPicked = start?.id === picked?.id;
          return (
            <div key={start?.id ?? 'usual'} className={`rounded-lg border ${isPicked ? 'border-emerald-700 bg-emerald-50' : 'border-stone-300 bg-white'}`}>
              <label className="flex cursor-pointer items-center gap-2 p-3 font-medium text-stone-900">
                <input type="radio" name="start" checked={isPicked} onChange={() => onPick(start)} className="accent-emerald-700" />
                <span><span aria-hidden="true">{start?.icon ?? '🌱'}</span> {start?.name ?? 'The usual start'}</span>
              </label>
              {isPicked && start && (
                <div className="space-y-1 px-3 pb-3">
                  <p>{start.about} <a href={start.source} target="_blank" rel="noopener noreferrer" className="underline">Source ↗</a></p>
                  <p><strong>Your job:</strong> {startJob(start)}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
