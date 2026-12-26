import { useState } from 'react';
import type { ReactNode } from 'react';
import { smallPhoto } from '../lib/photos';

/** A photo shown small: first the small version, then the one in the data, then `fallback`. */
export function SmallPhoto({ url, alt = '', fallback }: { url?: string; alt?: string; fallback: ReactNode }) {
  // Which addresses failed, so another species' photo is still tried
  const [failed, setFailed] = useState<string[]>([]);
  const src = url && [smallPhoto(url), url].find(address => !failed.includes(address));
  if (!src) return fallback;
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(before => [...before, src])} className="h-full w-full object-cover" />;
}
