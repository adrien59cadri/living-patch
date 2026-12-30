import { learnText } from '../../lib/tree';
import type { ActionNow } from '../../lib/actions';

const STATUS = { done: ['✅', 'Done'], locked: ['🔒', 'Not open yet'], unavailable: ['—', 'Not offered here'], open: null } as const;

/** What the player can do about something: what it does, what it costs, and when it opens */
export function ActionList({ title, actions }: { title: string; actions: ActionNow[] }) {
  if (actions.length === 0) return null;
  return (
    <section aria-label={title} className="space-y-1.5">
      <h3 className="font-semibold text-stone-900">{title}</h3>
      <ul className="space-y-2">
        {actions.map(({ id, icon, name, does, cost, status, when, first }) => {
          const mark = STATUS[status];
          return (
            <li key={id} className="flex gap-2">
              <span aria-hidden="true">{icon}</span>
              <div>
                <p>
                  <strong>{name}</strong> · {status === 'done' ? 'done' : status === 'unavailable' ? 'not offered here' : `${cost} effort`}{mark && <> <span role="img" aria-label={mark[1]}>{mark[0]}</span></>}
                </p>
                <p>{does}{when && <> <strong className="font-medium">{when}.</strong></>}</p>
                {first && (
                  <ul>
                    {first.map(({ id: lesson, isLearned }) => (
                      <li key={lesson}><span role="img" aria-label={isLearned ? 'Learned' : 'Not learned yet'}>{isLearned ? '✅' : '⬜'}</span> {learnText(lesson)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
