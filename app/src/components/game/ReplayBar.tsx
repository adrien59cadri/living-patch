import { useEffect } from 'react';
import { ACTION_STYLE } from './actionStyle';
import { stateAt } from '../../lib/timeline';
import type { Timeline } from '../../lib/timeline';

/** Milliseconds for each move, at normal speed and fast */
const STEP = { 1: 1100, 3: 350 } as const;
export type Speed = keyof typeof STEP;

interface Props {
  sandbox?: boolean;
  line: Timeline;
  playing: boolean;
  speed: Speed;
  onPlaying: (playing: boolean) => void;
  onSpeed: (speed: Speed) => void;
  onGo: (at: number) => void;
  /** Left out where there is nothing left to play, at the end of a finished game */
  onPlayFrom?: () => void;
  onClose: () => void;
}

/** Takes the place of the cards while a game is played back. */
export function ReplayBar({ sandbox, line, playing, speed, onPlaying, onSpeed, onGo, onPlayFrom, onClose }: Props) {
  const { at, moves } = line;
  const isEnd = at === moves.length;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (isEnd ? onPlaying(false) : onGo(at + 1)), isEnd ? 0 : STEP[speed]);
    return () => clearTimeout(timer);
  });

  const icon = `${ACTION_STYLE} h-10 min-w-10 px-2`;
  return (
    <section
      aria-label="Replay"
      className="-mx-4 space-y-2 border-t border-stone-300 bg-white px-4 py-3 text-sm shadow-[0_-4px_12px_rgba(0,0,0,0.06)] sticky bottom-0 z-[8]"
    >
      <p className="flex justify-between text-stone-700">
        <span className="font-semibold text-stone-900">Replay · turn {stateAt(line).turn + 1}</span>
        <span>{at} of {moves.length} moves</span>
      </p>
      {sandbox && <p>{stateAt(line).patch.length} species</p>}
      {sandbox && <div className="flex justify-between gap-2">
        <button className={icon} disabled={!at} onClick={() => {
          onPlaying(false);
          const turn = stateAt(line).turn;
          onGo(Math.max(0, line.states.findIndex(s => s.turn === turn - 1)));
        }}>Previous turn</button>
        <button className={icon} disabled={isEnd} onClick={() => {
          onPlaying(false);
          const next = line.states.findIndex(s => s.turn > stateAt(line).turn);
          onGo(next < 0 ? moves.length : next);
        }}>Next turn</button>
      </div>}
      <input
        type="range"
        aria-label="Move"
        min={0}
        max={moves.length}
        value={at}
        onChange={e => { onPlaying(false); onGo(Number(e.target.value)); }}
        className="block w-full accent-emerald-700"
      />
      <div className="flex items-center justify-center gap-2">
        <button aria-label="One move back" disabled={at === 0} onClick={() => { onPlaying(false); onGo(at - 1); }} className={icon}>◀</button>
        <button
          onClick={() => {
            if (isEnd) onGo(0);
            onPlaying(!playing);
          }}
          className="h-10 rounded-lg bg-emerald-700 px-4 font-medium text-white hover:bg-emerald-800"
        >
          {playing ? 'Pause' : isEnd ? 'Watch again' : 'Play'}
        </button>
        <button aria-label="One move forward" disabled={isEnd} onClick={() => { onPlaying(false); onGo(at + 1); }} className={icon}>▶</button>
        <button aria-label="Fast" aria-pressed={speed === 3} onClick={() => onSpeed(speed === 3 ? 1 : 3)} className={`${icon} ${speed === 3 ? 'ring-2 ring-emerald-700' : ''}`}>3×</button>
      </div>
      <div className="flex gap-2">
        {onPlayFrom && <button onClick={onPlayFrom} disabled={!sandbox && isEnd} className={`${ACTION_STYLE} flex-1 px-2 py-2`}>{sandbox ? 'Go on from here' : 'Play on from here'}</button>}
        <button onClick={sandbox ? () => { onPlaying(false); onGo(moves.length); } : onClose} className={`${ACTION_STYLE} flex-1 px-2 py-2`}>{sandbox ? 'Go to last move' : 'Back to my game'}</button>
      </div>
    </section>
  );
}
