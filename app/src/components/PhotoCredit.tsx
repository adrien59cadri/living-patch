import type { Species } from '../types';

const style = 'text-emerald-800 underline underline-offset-2';

export function PhotoCredit({ image }: { image: Species['image'] }) {
  if (!image) return null;
  const author = image.attribution || image.author;
  const license = image.license_url || (image.license === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : image.source_url);
  return (
    <p className="text-sm leading-6 text-stone-700 [overflow-wrap:anywhere]">
      Photo: {image.source_url ? (
        <a className={style} href={image.source_url} target="_blank" rel="noopener noreferrer">
          {author}<span className="sr-only"> on Wikimedia Commons</span>
        </a>
      ) : author}
      {image.license && <>, {license ? (
        <a className={style} href={license} target="_blank" rel="noopener noreferrer">{image.license}</a>
      ) : image.license}</>}
    </p>
  );
}
