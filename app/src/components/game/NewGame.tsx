import { useState } from 'react';
import { Link } from 'react-router-dom';
import { STOCK_PLANTS } from '../../lib/numbers';
import type { Help } from '../../lib/board';
import { ADDS_A_TURN } from '../../lib/slow';
import { LEVELS } from '../../lib/level';
import type { Level } from '../../lib/level';
import { listed } from '../../lib/points';
import type { Start } from '../../types';
import { StartPicker } from './StartPicker';
import { ACTION_STYLE } from './actionStyle';

interface Props {
  trial?: string;
  hasSave?: boolean;
  onStart: (help?: Help, start?: string, isSlow?: boolean) => void;
  /** Offer the slower pace, which is a trial */
  canBeSlow?: boolean;
  /** How hard a new patch will be, chosen in Settings */
  level?: Level;
  /** The world was begun at this level, so it can't be changed here */
  isWorldLevel?: boolean;
  /** World games take help when a neighbor can provide it. */
  isWorld?: boolean;
  /** Plays the same patch again from its first turn: the same land, cards and trouble */
  onRestart: () => void;
  /** Other ways a game can begin here */
  starts?: Start[];
  /** What the player's other patches could give. Asked for only when a new game is about to start */
  offers?: () => Help[];
  nameOf?: (id: string) => string;
  /** Fish that come in every new game here, as the player opened the stream */
  brought?: string[];
}

/** Starts an endless game: the same one again, or a new one. Asks first, as the old one can't be brought back */
export function NewGame({ trial, hasSave, onStart, onRestart, starts = [], offers = () => [], nameOf = id => id, brought = [], canBeSlow = false, level = 'usual', isWorldLevel = false, isWorld = false }: Props) {
  const [asking, setAsking] = useState<Help[] | null>(() => trial && (hasSave || trial === 'betaSlow') ? offers() : null);
  const [begins, setBegins] = useState<Start | null>(null);
  const [isSlow, setSlow] = useState(trial === 'betaSlow');
  const button = `${ACTION_STYLE} px-3 py-1.5`;
  const start = (help?: Help) => {
    setAsking(null);
    onStart(help, begins?.id, canBeSlow && isSlow);
  };
  return (
    <div className="space-y-2 text-sm text-stone-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status">{asking ? trial && !hasSave ? 'Choose a new patch to start the trial.' : 'Your saved patch keeps its rules. Starting a new patch replaces it permanently.' : 'Your patch is kept between visits.'}</p>
        {asking ? <button onClick={() => setAsking(null)} className={button}>{trial && hasSave ? 'Continue saved game' : 'Keep playing'}</button> : <button onClick={() => setAsking(offers())} className={button}>New game</button>}
      </div>
      {asking && !isWorld && starts.length > 0 && <StartPicker starts={starts} picked={begins} onPick={setBegins} />}
      {asking && canBeSlow && (
        <label className="flex items-start gap-2 rounded-lg border border-stone-300 bg-white p-3 text-stone-800">
          <input type="checkbox" checked={isSlow} onChange={e => setSlow(e.target.checked)} className="mt-0.5 h-5 w-5 accent-emerald-700" />
          <span><strong>🐢 Slower pace for a new patch</strong> <span className="text-xs">(trial)</span><br />{ADDS_A_TURN} new species a turn, and plants take time to grow</span>
        </label>
      )}
      {asking && (
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => { setAsking(null); onRestart(); }} className={`${ACTION_STYLE} p-3 text-left`}>
            <span className="block font-semibold">↺ Restart this patch</span>
            <span className="block text-xs font-normal text-stone-600">Same land, same cards, from turn 1</span>
          </button>
          {(!isWorld || asking.length === 0) && <button onClick={() => start()} className={`${ACTION_STYLE} p-3 text-left`}>
            <span className="block font-semibold">{begins?.icon ?? '🎲'} New patch</span>
            <span className="block text-xs font-normal text-stone-600">{begins ? begins.name : 'Another deal of cards'}{asking.length > 0 && ', without help'}</span>
          </button>}
        </div>
      )}
      {asking && <p>Difficulty of a new patch: <strong>{LEVELS[level].icon} {LEVELS[level].name}</strong>{isWorldLevel ? ', as in all of your world' : <>. <Link to="/settings" className="text-emerald-700 underline">Change it</Link></>}</p>}
      {asking && brought.length > 0 && <p>🐟 There is a way up the stream, so {listed(brought.map(nameOf), Infinity)} can come by {brought.length === 1 ? 'itself' : 'themselves'} in a new patch.</p>}
      {asking?.map(help => (
        <div key={help.place} className="rounded-lg border border-emerald-700 bg-white p-3 text-stone-800">
          <p><strong>🤝 Your {help.name} can help.</strong>{' '}
            {help.species.length > 0 && <>From there {listed(help.species.map(nameOf), Infinity)} could come over by {help.species.length === 1 ? 'itself' : 'themselves'}, if the new land suits them. </>}
            {help.seeds.length > 0 && <>You also have seed of {listed(help.seeds.map(nameOf), Infinity)}. </>}
            {help.species.length + help.seeds.length > 0 && 'They take no cards. '}
            {help.stock && <>Its nursery raises {listed(help.stock.map(nameOf), Infinity)} for you: free cards, with {STOCK_PLANTS} plants each.</>}
          </p>
          <button onClick={() => start(help)} className="mt-2 w-full rounded-lg bg-emerald-700 px-3 py-2 font-medium text-white hover:bg-emerald-800">Start next to your {help.name}</button>
        </div>
      ))}
    </div>
  );
}
