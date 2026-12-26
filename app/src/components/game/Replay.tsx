import { useMemo, useState } from 'react';
import { totalOf } from '../../lib/game';
import type { Puzzle } from '../../lib/game';
import { movesOf } from '../../lib/points';
import { RULES_VERSION } from '../../lib/gameStorage';
import { FEEL_LABELS, movesFromSteps, replaySteps } from '../../lib/shareCode';
import type { SharedGame } from '../../lib/shareCode';
import { Forecast } from './Risks';
import { MovePoints } from './Points';
import { ScoreBar } from './ScoreBar';
import { WebView } from './WebView';
import { ACTION_STYLE } from './actionStyle';

const pause = (seconds: number) => (seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`);

/** Someone's game, one step at a time. Only for looking: it changes nothing in your own games. */
export function Replay({ game, puzzle, onClose }: { game: SharedGame; puzzle: Puzzle | null; onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const states = useMemo(() => (puzzle ? replaySteps(puzzle.board, game) : null), [puzzle, game]);
  const close = <button onClick={onClose} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Back to my game</button>;

  if (!puzzle || !states) {
    return (
      <section aria-label="Shared game" className="space-y-3 rounded-lg border border-stone-200 bg-white p-3 text-sm">
        <p role="status">
          {game.rules === RULES_VERSION ? "This game can't be replayed, because the species data has changed since." : 'This game was played with other rules, so it can\'t be replayed here.'}
        </p>
        {close}
      </section>
    );
  }
  const { board, goal } = puzzle;
  const state = states[at];
  const step = at > 0 ? game.steps[at - 1] : null;
  const records = step && step.action.type !== 'undo' ? movesOf(board, movesFromSteps(game.steps.slice(0, at))) : [];
  const go = (to: number) => { setAt(to); setSelected(null); };
  return (
    <section aria-label="Shared game" className="space-y-3">
      <ScoreBar board={board} state={state} goal={goal} total={totalOf(board, state)} best={totalOf(board, states[states.length - 1])} gain={null} />
      <div className="space-y-2 rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-800">
        <p className="font-semibold">Shared game · step {at} of {game.steps.length}{game.feel && ` · “${FEEL_LABELS[game.feel]}”`}</p>
        <input type="range" aria-label="Step" min={0} max={game.steps.length} value={at} onChange={e => go(Number(e.target.value))} className="w-full accent-emerald-700" />
        <div className="flex gap-2">
          <button onClick={() => go(at - 1)} disabled={at === 0} className={`${ACTION_STYLE} flex-1 py-2.5`}>Back</button>
          <button onClick={() => go(at + 1)} disabled={at === game.steps.length} className={`${ACTION_STYLE} flex-1 py-2.5`}>Next</button>
        </div>
        <div aria-live="polite">
          {step && <p className="text-stone-600">After {pause(step.wait)}</p>}
          {!step ? <p>The start of the game.</p> : records.length > 0 ? <MovePoints record={records[records.length - 1]} showTurn /> : <p className="font-medium">Took the last move back.</p>}
        </div>
      </div>
      <Forecast key={at} board={board} state={state} />
      <WebView board={board} state={state} fresh={null} selected={selected && state.patch.includes(selected) ? selected : null} onSelect={setSelected} />
      {close}
    </section>
  );
}
