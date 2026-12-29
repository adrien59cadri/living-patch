import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Help } from '../../lib/board';
import { ADDS_A_TURN } from '../../lib/slow';
import { LEVELS } from '../../lib/level';
import type { Level } from '../../lib/level';
import { listed } from '../../lib/points';
import type { Start } from '../../types';
import { StartPicker } from './StartPicker';
import { ACTION_STYLE } from './actionStyle';
import { HelpNote } from './HelpNote';

interface Props {
  trial?: string;
  hasSave?: boolean;
  onStart: (start?: string, isSlow?: boolean) => void;
  /** Offer the slower pace, which is a trial */
  canBeSlow?: boolean;
  /** How hard a new patch will be, chosen in Settings */
  level?: Level;
  /** The world was begun at this level, so it can't be changed here */
  isWorldLevel?: boolean;
  isWorld?: boolean;
  /** Plays the same patch again from its first turn: the same land, cards and trouble */
  onRestart: () => void;
  /** Other ways a game can begin here */
  starts?: Start[];
  /** What the player's other patches would give. Asked for only when a new game is about to start */
  helpNow?: () => Help | null;
  nameOf?: (id: string) => string;
  /** Fish that come in every new game here, as the player opened the stream */
  brought?: string[];
}

/** Starts an endless game: the same one again, or a new one. Asks first, as the old one can't be brought back */
export function NewGame({ trial, hasSave, onStart, onRestart, starts = [], helpNow = () => null, nameOf = id => id, brought = [], canBeSlow = false, level = 'usual', isWorldLevel = false, isWorld = false }: Props) {
  const [asking, setAsking] = useState<{ help: Help | null } | null>(() => (trial && (hasSave || trial === 'betaSlow') ? { help: helpNow() } : null));
  const [begins, setBegins] = useState<Start | null>(null);
  const [isSlow, setSlow] = useState(trial === 'betaSlow');
  const button = `${ACTION_STYLE} px-3 py-1.5`;
  const start = () => {
    setAsking(null);
    onStart(begins?.id, canBeSlow && isSlow);
  };
  return (
    <div className="space-y-2 text-sm text-stone-600">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status">{asking ? trial && !hasSave ? 'Choose a new patch to start the trial.' : 'Your saved patch keeps its rules. Starting a new patch replaces it permanently.' : 'Your patch is kept between visits.'}</p>
        {asking ? <button onClick={() => setAsking(null)} className={button}>{trial && hasSave ? 'Continue saved game' : 'Keep playing'}</button> : <button onClick={() => setAsking({ help: helpNow() })} className={button}>New game</button>}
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
          <button onClick={start} className={`${ACTION_STYLE} p-3 text-left`}>
            <span className="block font-semibold">{begins?.icon ?? '🎲'} New patch</span>
            <span className="block text-xs font-normal text-stone-600">{begins ? begins.name : 'Another deal of cards'}</span>
          </button>
        </div>
      )}
      {asking && <p>Difficulty of a new patch: <strong>{LEVELS[level].icon} {LEVELS[level].name}</strong>{isWorldLevel ? ', as in all of your world' : <>. <Link to="/settings" className="text-emerald-700 underline">Change it</Link></>}</p>}
      {asking && brought.length > 0 && <p>🐟 There is a way up the stream, so {listed(brought.map(nameOf), Infinity)} can come by {brought.length === 1 ? 'itself' : 'themselves'} in a new patch.</p>}
      {asking?.help && <HelpNote help={asking.help} nameOf={nameOf} title="Your patches next door help a new patch" />}
    </div>
  );
}
