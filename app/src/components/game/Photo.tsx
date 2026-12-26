import { useState } from 'react';
import type { Board } from '../../lib/game';
import { Silhouette } from './Silhouette';

/** The species photo, or a silhouette when there is none or it can't load (offline, for example). */
export function Photo({ board, id, className }: { board: Board; id: string; className: string }) {
  const { image, form } = board.speciesById.get(id)!;
  const [failed, setFailed] = useState(false);
  return (
    <span aria-hidden="true" className={`shrink-0 inline-flex items-center justify-center overflow-hidden bg-stone-100 ${className}`}>
      {image?.url && !failed
        ? <img src={image.url} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
        : <Silhouette form={form} />}
    </span>
  );
}
