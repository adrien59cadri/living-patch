import type { Board } from '../../lib/board';
import { SmallPhoto } from '../SmallPhoto';
import { Silhouette } from './Silhouette';

/** The species photo, or a silhouette when there is none or it can't load (offline, for example). */
export function Photo({ board, id, className }: { board: Board; id: string; className: string }) {
  const { image, form } = board.speciesById.get(id)!;
  return (
    <span aria-hidden="true" className={`shrink-0 inline-flex items-center justify-center overflow-hidden bg-stone-100 ${className}`}>
      <SmallPhoto url={image?.url} fallback={<Silhouette form={form} />} />
    </span>
  );
}
