import { useState } from 'react';
import { useDataset } from '../../hooks/useDataset';
import { replaceRegion, storedWorldPlaces } from '../../lib/gameStorage';
import { copyRegion, inspectRegion, scopeOf } from '../../lib/mapCode';
import type { Deck } from '../../types';
import { ACTION_STYLE } from './actionStyle';

const style = ACTION_STYLE + ' px-3 py-2';
export function MapTransfer({ here, refresh }: { here: Deck[]; refresh: () => void }) {
  const data = useDataset();
  const [text, setText] = useState<string | null>(null);
  const [preview, setPreview] = useState<ReturnType<typeof inspectRegion>>();
  const [message, setMessage] = useState('');
  const [undo, setUndo] = useState<() => void>();
  const attempt = async (run: () => void | Promise<void>) => {
    setMessage('');
    try { await run(); } catch (e) { setMessage(e instanceof Error ? e.message : 'Could not read this map.'); }
  };
  const copy = () => attempt(async () => {
    const code = copyRegion(here, data);
    try {
      await navigator.clipboard.writeText(code);
      setMessage('Map copied.');
    } catch {
      setText(code);
      setPreview(undefined);
      setMessage('Select the text and copy it.');
    }
  });
  const close = () => { setPreview(undefined); setText(null); setMessage(''); };
  return <section aria-label="Map transfer" className="space-y-2 rounded-lg border border-stone-200 bg-white p-3 text-sm">
    <div className="flex flex-wrap gap-2">
      <button className={style} onClick={copy}>Copy map</button>
      <button className={style} onClick={() => { close(); setText(''); }}>Load a map</button>
    </div>
    <p>Only this region and its Let them come games. No sightings, settings or player names.</p>
    {text !== null && <>
      <textarea className="w-full rounded border p-2" rows={4} aria-label="Map code" placeholder="Paste the copied map here" value={text}
        onChange={e => { setText(e.target.value); setPreview(undefined); setMessage(''); }} />
      {preview ? <>
        <p className="whitespace-pre-line">{preview.summary}</p>
        <p>Replace this region’s connections, lessons and patches ({here.filter(d => storedWorldPlaces().includes(d.id)).map(d => d.name).join(', ') || 'no current patches'})? You can undo until you leave this page.</p>
        <button className={style} onClick={() => attempt(() => {
          const restore = replaceRegion(scopeOf(here), preview.save);
          if (!undo) setUndo(() => restore);
          close();
          refresh();
        })}>Replace this map</button>
      </> : <button className={style} onClick={() => attempt(() => setPreview(inspectRegion(text, here, data)))}>Preview map</button>}
      <button className="ml-3 underline" onClick={close}>Cancel</button>
    </>}
    {undo && <button className={style} onClick={() => attempt(() => {
      undo(); setUndo(undefined); close(); refresh();
    })}>Restore previous map</button>}
    {message && <p role="status">{message}</p>}
  </section>;
}
