import type { Board, GameState, Goal } from '../../lib/board';
import { isOver } from '../../lib/ground';
import { scoreOf } from '../../lib/score';
import { partsOf } from '../../lib/points';
import type { MoveRecord, PointLine } from '../../lib/points';

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const toneOf = (n: number) => (n > 0 ? 'text-emerald-800' : n < 0 ? 'text-red-800' : 'text-stone-600');

/** One line for each thing that changed the score, with its points in front. */
function PointList({ lines, picked, onPick }: { lines: PointLine[] } & Picking) {
  const scored = lines.some(l => l.points !== null);
  return (
    <ul className="space-y-0.5">
      {lines.map(({ text, points, marks }, i) => {
        const row = (
          <>
            {scored && <span className={`w-7 shrink-0 text-right font-bold tabular-nums ${toneOf(points ?? 0)}`}>{points !== null && signed(points)}</span>}
            <span>{text}</span>
          </>
        );
        return (
          <li key={i}>
            {marks && onPick ? (
              <button
                onClick={() => onPick(picked === i ? null : i)}
                aria-pressed={picked === i}
                className={`flex w-full gap-2 rounded text-left ${picked === i ? 'bg-violet-100' : 'hover:bg-violet-50'}`}
              >
                {row}<span aria-hidden="true" className="ml-auto shrink-0 text-violet-700">◎</span>
              </button>
            ) : <div className="flex gap-2">{row}</div>}
          </li>
        );
      })}
    </ul>
  );
}

/** Which line is being shown in the patch */
interface Picking { picked?: number | null; onPick?: (line: number | null) => void }

const TONES = { bad: 'font-medium text-red-800', warn: 'font-medium text-amber-900', good: 'font-medium text-emerald-800', calm: '' };

/** One move: what was done, what it earned or cost, and why. */
export function MovePoints({ record, showTurn = false, picked, onPick }: { record: MoveRecord; showTurn?: boolean } & Picking) {
  return (
    <>
      <p className="mb-1 flex items-center justify-between gap-3">
        <span className="mr-auto font-medium text-stone-900">{showTurn && record.turn > 0 && `Turn ${record.turn}: `}{record.title}</span>
        {record.points !== 0 && (
          <span className={`shrink-0 font-bold ${toneOf(record.points)}`}>{signed(record.points)} point{Math.abs(record.points) === 1 ? '' : 's'}</span>
        )}
      </p>
      {record.headlines ? (
        <>
          <ul className="space-y-1">
            {record.headlines.map(({ icon, text, tone }) => (
              <li key={text} className={`flex gap-2 ${TONES[tone]}`}><span aria-hidden="true" className="w-5 shrink-0 text-center">{icon}</span><span>{text}</span></li>
            ))}
          </ul>
          <details className="mt-1">
            <summary className="cursor-pointer py-1 text-emerald-700">Everything that happened</summary>
            <PointList lines={record.lines} picked={picked} onPick={onPick} />
          </details>
        </>
      ) : <PointList lines={record.lines} picked={picked} onPick={onPick} />}
    </>
  );
}

/** The score by where it came from, next to the best game's when that may be shown. */
export function ScoreTable({ board, state, goal }: { board: Board; state: GameState; goal?: Goal }) {
  const score = scoreOf(board, state.patch, state);
  const best = goal && partsOf(scoreOf(board, goal.end.patch, goal.end));
  const labels = {
    chain: 'Food chains',
    links: 'Links',
    pillars: 'Pillars of the patch',
    threatened: 'Threatened species',
    settlement: 'Repeated settlement without deliveries',
    thriving: 'Thriving animals',
    cover: 'Invasive species',
    wish: board.dailyGoal ? 'Daily goal' : isOver(state) ? 'Wish' : 'Wish, at the end',
    held: `${board.setback.name}: ${score.held ? 'your patch held' : state.isProtected ? 'stopped, so no bonus' : state.turn < board.setbackStrikes ? 'still to come' : 'no bonus'}`,
  };
  return (
    <table className="w-full text-sm text-stone-700">
      <thead>
        <tr className="text-xs text-stone-600">
          <th scope="col" className="text-left font-normal">Points from</th>
          <th scope="col" className="w-14 text-right font-normal">You</th>
          {best && <th scope="col" className="w-20 text-right font-normal">Best game</th>}
        </tr>
      </thead>
      <tbody>
        {partsOf(score).map(({ id, points }, i) => (
          <tr key={id} className="border-t border-stone-200">
            <th scope="row" className="py-1 text-left font-normal">{labels[id]}</th>
            <td className="text-right font-medium text-stone-900">{points}</td>
            {best && <td className="text-right">{best[i].points}</td>}
          </tr>
        ))}
        <tr className="border-t border-stone-300 font-bold text-stone-900">
          <th scope="row" className="py-1 text-left">Total</th>
          <td className="text-right">{score.total}</td>
          {goal && <td className="text-right">{goal.best}</td>}
        </tr>
      </tbody>
    </table>
  );
}

/** Every turn so far with its moves, the latest turn first. */
export function TurnList({ moves }: { moves: MoveRecord[] }) {
  const turns = [...new Set(moves.map(m => m.turn))].reverse();
  return (
    <ol className="space-y-4">
      {turns.map(turn => (
        <li key={turn}>
          <p className="mb-1 border-b border-stone-200 text-xs font-semibold text-stone-600">{turn === 0 ? 'At the start' : `Turn ${turn}`}</p>
          <div className="space-y-2">{moves.filter(m => m.turn === turn).map((record, i) => <div key={i}><MovePoints record={record} /></div>)}</div>
        </li>
      ))}
    </ol>
  );
}
