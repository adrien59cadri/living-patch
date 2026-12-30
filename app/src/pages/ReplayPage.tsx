import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDataset } from '../hooks/useDataset';
import { replayGame } from '../lib/replayGame';
import { Game } from '../components/game/Game';
import type { Shelf } from '../components/game/Game';
import { archiveWorld } from './archiveWorld';

const sandbox: Shelf = { read: () => [], save: () => {}, best: () => 0, saveBest: () => 0 };

export default function ReplayPage() {
  const [params, setParams] = useSearchParams();
  const input = params.get('code') ?? '';
  const data = useDataset();
  const replay = useMemo(() => input ? replayGame(input, data) : null, [input, data]);
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/play" className="text-sm text-emerald-700 underline">← Build a Patch</Link>
      <h1 className="text-2xl font-bold">Watch a replay</h1>
      <form className="space-y-2" onSubmit={e => {
        e.preventDefault();
        const text = String(new FormData(e.currentTarget).get('code')).trim();
        // Keep pasted logs out of the URL. Only the replay line is needed.
        const line = text.split('\n').find(l => /^(Short|Replay) code: /.test(l));
        const check = text.split('\n').find(l => /^Build a Patch .+: turn /.test(l));
        setParams({ code: line ? [check, line].filter(Boolean).join('\n') : text });
      }}>
        <label htmlFor="replay" className="block text-sm">Paste a short code or a game log</label>
        <textarea key={input} id="replay" name="code" required rows={2} defaultValue={input}
          className="block w-full rounded-lg border border-stone-300 p-2 font-mono text-sm" />
        <button className="rounded-lg bg-emerald-700 px-4 py-2 text-white">Open replay</button>
      </form>
      {replay?.error && <p role="alert">{replay.error}</p>}
      {replay?.line && <>
        <p className="rounded-lg bg-emerald-50 p-3 text-sm">
          <strong>{[...data.decks, ...data.storyDecks].find(d => d.id === replay.code.place)?.name}</strong> · Sandbox. Go on from any move. Nothing here is saved.
        </p>
        <Game key={input} board={replay.board} place={replay.code.place} mode={replay.code.mode}
          goal={replay.goal} shelf={sandbox} replay={replay.line} world={() => archiveWorld(replay.code.place, [])} />
      </>}
    </div>
  );
}
