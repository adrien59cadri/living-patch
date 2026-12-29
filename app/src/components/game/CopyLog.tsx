import { useState } from 'react';
import type { Board } from '../../lib/board';
import { logOf } from '../../lib/points';
import type { MoveRecord } from '../../lib/points';
import { ACTION_STYLE } from './actionStyle';

/** Copies every move and what it did, so a game that went oddly can be shown to someone. */
export function CopyLog({ board, moves, details, short }: { board: Board; moves: MoveRecord[]; details: () => string; short: () => string }) {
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
        <button onClick={() => copy(logOf(board, moves) + '\n' + short())} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy log</button>
        <button onClick={() => copy(details())} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy full details</button>
        <button onClick={() => copy(short())} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy short code</button>
        <button onClick={() => copy(location.href.split('#')[0] + '#/play/replay?code=' + encodeURIComponent(short()))}
          className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy replay link</button>
      </div>
      <p className="mt-1 text-xs text-stone-600">Something odd? Send the short code: it is enough to play the whole game again. The full details have every turn, to read.</p>
      {copied?.after === moves && <p role="status" className="mt-2 whitespace-pre-line text-sm [overflow-wrap:anywhere]">{copied.failed ? copied.text : 'Copied. Paste it anywhere.'}</p>}
    </div>
  );
}
