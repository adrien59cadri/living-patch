import { useState } from 'react';
import type { Board } from '../../lib/game';
import { logOf } from '../../lib/points';
import type { MoveRecord } from '../../lib/points';
import { ACTION_STYLE } from './actionStyle';

/** Copies every move and what it did, so a game that went oddly can be shown to someone. */
export function CopyLog({ board, moves }: { board: Board; moves: MoveRecord[] }) {
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const log = logOf(board, moves);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(log);
      setFailed(false);
    } catch {
      setFailed(true);
    }
    setText(log);
  };
  return (
    <div>
      <button onClick={copy} className={`${ACTION_STYLE} px-3 py-2 text-sm`}>Copy log</button>
      {text === log && <p role="status" className="mt-2 whitespace-pre-line text-sm">{failed ? log : 'Copied. Paste it anywhere.'}</p>}
    </div>
  );
}
