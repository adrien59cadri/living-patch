import { tryDeal } from './puzzle';

/** Plays the many games behind a daily patch away from the page. The first message says which patch, the others which deal of it */
let asked: Parameters<typeof tryDeal>[0];
self.onmessage = ({ data }: MessageEvent<typeof asked | number>) => {
  if (typeof data === 'number') self.postMessage({ deal: data, found: tryDeal(asked, data) });
  else asked = data;
};
