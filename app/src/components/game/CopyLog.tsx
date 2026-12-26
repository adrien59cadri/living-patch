import { useState } from 'react';
import type { Board } from '../../lib/game';
import { logOf } from '../../lib/points';
import type { MoveRecord } from '../../lib/points';
import { ACTION_STYLE } from './actionStyle';

/** Copies every move and what it did, so a game that went oddly can be shown to someone. */
export function CopyLog({ board, moves, details }: { board: Board; moves: MoveRecord[]; details: () => string }) {
  const [copied, setCopied] = useState<{ text: string; failed: boolean; after: MoveRecord[] } | null>(null);
  const copy = async (text: string) => {
    let failed = false;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      failed = true;
    }
    setCopied({ text, failed, after: moves });
  };
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => copy(logOf(board, moves))} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy log</button>
        <button onClick={() => copy(details())} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy full details</button>
      </div>
      <p className="mt-1 text-xs text-stone-600">Something odd? The full details have every turn, and let the game be played again exactly.</p>
      {copied?.after === moves && <p role="status" className="mt-2 whitespace-pre-line text-sm [overflow-wrap:anywhere]">{copied.failed ? copied.text : 'Copied. Paste it anywhere.'}</p>}
    </div>
  );
}
