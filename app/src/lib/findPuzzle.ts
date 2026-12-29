import type { Puzzle } from './board';
import { buildPuzzle, pickDeal, PUZZLE_TRIES, puzzleOf, tryDeal, type Found } from './puzzle';

/** More would leave too little for the page, and most dates need only a few deals */
const MOST_WORKERS = 4;

/** Tries several deals side by side in workers. It picks the same one as `buildPuzzle`. Returns what stops the search */
export function findPuzzle(asked: Parameters<typeof tryDeal>[0], onFound: (puzzle: Puzzle | null) => void): () => void {
  const tried: (Found | null | undefined)[] = [];
  let next = 0;
  let isDone = false;
  const count = Math.max(1, Math.min(MOST_WORKERS, (navigator.hardwareConcurrency || 2) - 1));
  const workers = Array.from({ length: count }, () => new Worker(new URL('./puzzle.worker.ts', import.meta.url), { type: 'module' }));
  const stop = () => {
    isDone = true;
    workers.forEach(w => w.terminate());
  };
  for (const worker of workers) {
    const more = () => { if (next < PUZZLE_TRIES) worker.postMessage(next++); };
    worker.onmessage = ({ data }: MessageEvent<{ deal: number; found: Found | null }>) => {
      if (isDone) return;
      tried[data.deal] = data.found;
      const picked = pickDeal(tried);
      if (picked === undefined) return more();
      stop();
      onFound(puzzleOf(asked, picked));
    };
    // Opened as one file, the app has no second file to run, so the page does the work itself
    worker.onerror = () => {
      if (isDone) return;
      stop();
      onFound(buildPuzzle(...asked));
    };
    worker.postMessage(asked);
    more();
  }
  return stop;
}
