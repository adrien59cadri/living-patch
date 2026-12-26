import { useState } from 'react';
import { RULES_VERSION } from '../../lib/gameStorage';
import { FEEL_LABELS, decodeGame, encodeGame } from '../../lib/shareCode';
import type { Feel, SharedGame, Step } from '../../lib/shareCode';
import { ACTION_STYLE } from './actionStyle';


/** A code for this game, to send to someone. Nothing is sent by the app. */
export function ShareGame({ seed, steps }: { seed: string; steps: Step[] }) {
  const [feel, setFeel] = useState<Feel>();
  const [copied, setCopied] = useState<{ code: string; ok: boolean } | null>(null);
  const code = encodeGame({ rules: RULES_VERSION, seed, steps, feel });
  const copy = async () => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      ok = false;
    }
    setCopied({ code, ok });
  };
  return (
    <section aria-label="Share this game" className="space-y-2 rounded-lg border border-stone-200 bg-white p-3 text-sm text-stone-800">
      <h3 className="font-semibold text-stone-900">How was it?</h3>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(FEEL_LABELS) as [Feel, string][]).map(([id, label]) => (
          <button
            key={id}
            aria-pressed={feel === id}
            onClick={() => setFeel(feel === id ? undefined : id)}
            className={feel === id ? 'rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-2 font-medium text-white' : `${ACTION_STYLE} px-3 py-2`}
          >
            {label}
          </button>
        ))}
      </div>
      <p>The code holds this patch, your moves and undos, the pauses between them, and your answer. No name, and nothing is sent unless you share it.</p>
      <button onClick={copy} className={`${ACTION_STYLE} w-full py-2.5`}>Copy the game code</button>
      {copied?.code === code && <p role="status">{copied.ok ? 'Copied. Paste it in a message.' : 'Copying was blocked. Select the code below.'}</p>}
      {copied?.code === code && !copied.ok && (
        <textarea aria-label="Game code" readOnly value={code} rows={3} onFocus={e => e.currentTarget.select()} className="w-full break-all rounded-lg border border-stone-300 p-2 font-mono text-xs" />
      )}
    </section>
  );
}

/** Paste a code to watch the game it holds. */
export function PasteGame({ onOpen }: { onOpen: (game: SharedGame) => void }) {
  const [text, setText] = useState('');
  const game = decodeGame(text);
  return (
    <details className="text-sm text-stone-700">
      <summary className="cursor-pointer font-medium text-emerald-700">Watch a shared game</summary>
      <div className="mt-2 space-y-2">
        <label className="block" htmlFor="game-code">Paste its code</label>
        <input id="game-code" value={text} onChange={e => setText(e.target.value)} autoComplete="off" className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-base" />
        {text.trim() !== '' && !game && <p role="status" className="text-red-800">This is not a complete game code.</p>}
        {game && <button onClick={() => { setText(''); onOpen(game); }} className={`${ACTION_STYLE} w-full py-2.5`}>Watch it</button>}
      </div>
    </details>
  );
}
