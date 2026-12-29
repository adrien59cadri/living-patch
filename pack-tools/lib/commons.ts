import { load } from 'cheerio';
import { z } from 'zod';
import { RequestClient } from './request.js';

const Field = z.object({ value: z.union([z.string(), z.number()]) });
const ResponseSchema = z.object({
  query: z.object({
    normalized: z.array(z.object({ from: z.string(), to: z.string() })).optional(),
    redirects: z.array(z.object({ from: z.string(), to: z.string() })).optional(),
    pages: z.array(z.object({
      title: z.string(),
      missing: z.boolean().optional(),
      imageinfo: z.array(z.object({
        url: z.string().url(),
        thumburl: z.string().url().optional(),
        descriptionurl: z.string().url(),
        extmetadata: z.record(Field).optional(),
      })).optional(),
    })),
  }),
});

export type CommonsPhoto = {
  url: string;
  source_url: string;
  author: string | null;
  license: string | null;
  license_url: string | null;
  attribution: string | null;
};

export function commonsFileLink(imageUrl: string): string {
  const url = new URL(imageUrl);
  const parts = url.pathname.split('/');
  const index = parts.indexOf('commons');
  if (!['upload.wikimedia.org', 'thumb.wikimedia.org'].includes(url.hostname)
    || !url.pathname.startsWith('/wikipedia/commons/') || index < 0) throw new Error(`Not a Commons upload: ${imageUrl}`);
  const name = parts[index + (parts[index + 1] === 'thumb' ? 4 : 3)];
  if (!name) throw new Error(`No Commons filename in ${imageUrl}`);
  return `/wiki/${encodeURIComponent(`File:${decodeURIComponent(name)}`)}`;
}

export function assessCommonsPhoto(photo: CommonsPhoto) {
  const reasons: string[] = [];
  if (!photo.author) reasons.push('author not supplied');
  if (!photo.license) reasons.push('license not supplied');
  else if (/^GFDL/i.test(photo.license)) reasons.push('GFDL needs a human to look for a replacement');
  else if (!/^(?:CC BY(?:-SA)?\s+\d+(?:\.\d+)*(?:\s+(?:[a-z]{2}|unported|international))?|CC0(?:\s+1\.0)?|Public domain|Attribution|MIT|BSD|Apache(?:\s+\d+(?:\.\d+)*)?)$/i.test(photo.license)) {
    reasons.push(`license not on the accepted list: ${photo.license}`);
  }
  if (/^Attribution$/i.test(photo.license ?? '') && !photo.attribution) reasons.push('required attribution not supplied');
  const linkOptional = /^(?:CC0(?:\s+1\.0)?|Public domain)$/i.test(photo.license ?? '');
  if ((!photo.license_url && !linkOptional) || (photo.license_url && !/^https?:\/\//i.test(photo.license_url))) reasons.push('license link not supplied');
  if (reasons.length || !photo.author || !photo.license) return { status: 'review' as const, reasons };
  return {
    status: 'ready' as const,
    image: {
      url: photo.url, source_url: photo.source_url, author: photo.author,
      license: photo.license, ...(photo.license_url ? { license_url: photo.license_url } : {}),
      ...(photo.attribution ? { attribution: photo.attribution } : {}),
    },
  };
}

function text(value: string | number | undefined): string | null {
  if (value === undefined) return null;
  return load(String(value)).text().replace(/\s+/g, ' ').trim() || null;
}

export function commonsPhoto(answer: unknown): CommonsPhoto | null {
  const parsed = ResponseSchema.parse(answer);
  if (parsed.query.pages.length !== 1) throw new Error('Commons returned an unexpected number of file pages');
  return photoFromPage(parsed.query.pages[0]);
}

function photoFromPage(page: z.infer<typeof ResponseSchema>['query']['pages'][number]): CommonsPhoto | null {
  if (page.missing) return null;
  const image = page.imageinfo?.[0];
  if (!image) throw new Error(`Commons returned no image information for ${page.title}`);
  const data = image.extmetadata ?? {};
  const artist = text(data.Artist?.value);
  const author = artist && !/^(?:unknown|anonymous|photographer|no machine-readable author)/i.test(artist) ? artist : null;
  return {
    url: (image.thumburl ?? image.url).split('?')[0],
    source_url: image.descriptionurl,
    author,
    license: text(data.LicenseShortName?.value),
    license_url: text(data.LicenseUrl?.value),
    attribution: text(data.Attribution?.value),
  };
}

export async function fetchCommonsPhotos(fileLinks: string[], client: RequestClient): Promise<(CommonsPhoto | null)[]> {
  if (fileLinks.length > 50) throw new Error('Commons accepts at most 50 file titles per request');
  if (!fileLinks.length) return [];
  const titles = fileLinks.map(fileLink => {
    const file = new URL(fileLink, 'https://en.wikipedia.org');
    const title = decodeURIComponent(file.pathname.split('/').pop() ?? '').replace(/_/g, ' ');
    if (!/^File:.+/i.test(title)) throw new Error(`Not a Wikimedia file page: ${fileLink}`);
    return title;
  });
  const query = new URLSearchParams({
    action: 'query', format: 'json', formatversion: '2', redirects: '1', prop: 'imageinfo',
    iiprop: 'url|extmetadata', iiurlwidth: '960', titles: titles.join('|'),
  });
  const response = await client.fetch(`https://commons.wikimedia.org/w/api.php?${query}`);
  if (!response.ok) throw new Error(`Commons answered ${response.status} for ${titles.join(', ')}`);
  const result = ResponseSchema.parse(await response.json()).query;
  const aliases = new Map([...result.normalized ?? [], ...result.redirects ?? []].map(({ from, to }) => [from, to]));
  const pages = new Map(result.pages.map(page => [page.title, page]));
  return titles.map(title => {
    const seen = new Set<string>();
    while (aliases.has(title)) {
      if (seen.has(title)) throw new Error(`Commons returned a redirect cycle for ${title}`);
      seen.add(title);
      title = aliases.get(title)!;
    }
    const page = pages.get(title);
    if (!page) throw new Error(`Commons returned no page for ${title}`);
    return photoFromPage(page);
  });
}

export async function fetchCommonsPhoto(fileLink: string, client: RequestClient): Promise<CommonsPhoto | null> {
  return (await fetchCommonsPhotos([fileLink], client))[0];
}
