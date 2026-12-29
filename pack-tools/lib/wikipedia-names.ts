/**
 * Wikipedia language-name fetcher
 *
 * Queries the Wikipedia langlinks API to find the vernacular name of a species
 * in a target language (e.g. French), based on either the Latin name or the
 * English common name.
 */

import { fetchPolitely } from './wikipedia-scraper.js';
import { RequestClient } from './request.js';

const API_BASE = 'https://en.wikipedia.org/w/api.php';

/**
 * Resolves a candidate name (latin or common) to a canonical Wikipedia page title.
 * Follows redirects via `&redirects=1`. Returns null if the page does not exist
 * or resolves to a disambiguation page.
 */
export async function resolveWikipediaTitle(name: string, client?: RequestClient): Promise<string | null> {
  const params = new URLSearchParams({
    action: 'query',
    titles: name,
    redirects: '1',
    prop: 'pageprops',
    ppprop: 'disambiguation',
    format: 'json',
  });

  const url = `${API_BASE}?${params}`;

  const response = await fetchPolitely(url, client);
  if (!response.ok) throw new Error(`Wikipedia answered ${response.status} for "${name}"`);
  const json = (await response.json()) as WikiQueryResponse;
  const pages = json?.query?.pages;
  if (!pages) throw new Error(`Wikipedia returned no pages for "${name}"`);
  const page = Object.values(pages)[0];
  if (!page) throw new Error(`Wikipedia returned no page for "${name}"`);
  if (page.missing !== undefined || page.pageprops?.disambiguation !== undefined) return null;
  if (!page.title) throw new Error(`Wikipedia returned no title for "${name}"`);
  return page.title;
}

/**
 * Given a resolved Wikipedia page title and a BCP-47 language code, returns
 * the title of the corresponding article in that language (the vernacular name),
 * or null if no interlanguage link exists.
 */
export async function fetchLangLink(pageTitle: string, lang: string, client?: RequestClient): Promise<string | null> {
  const params = new URLSearchParams({
    action: 'query',
    titles: pageTitle,
    prop: 'langlinks',
    lllang: lang,
    format: 'json',
  });

  const url = `${API_BASE}?${params}`;

  const response = await fetchPolitely(url, client);
  if (!response.ok) throw new Error(`Wikipedia answered ${response.status} for "${pageTitle}"`);
  const json = (await response.json()) as WikiLangLinksResponse;
  const pages = json?.query?.pages;
  if (!pages) throw new Error(`Wikipedia returned no pages for "${pageTitle}"`);
  const page = Object.values(pages)[0];
  if (!page) throw new Error(`Wikipedia returned no page for "${pageTitle}"`);
  const raw = page.langlinks?.[0]?.['*'];
  return raw ? normaliseName(raw) : null;
}

/**
 * High-level helper: tries latin name first, then English common name, to
 * resolve a Wikipedia page and fetch the target-language vernacular name.
 * Returns the name string or null if nothing was found.
 */
export async function fetchLangName(
  latinName: string | null | undefined,
  enName: string,
  lang: string,
  client?: RequestClient,
): Promise<string | null> {
  const candidates = [latinName, enName].filter((c): c is string => Boolean(c));

  for (const candidate of candidates) {
    const pageTitle = await resolveWikipediaTitle(candidate, client);
    if (!pageTitle) continue;

    const name = await fetchLangLink(pageTitle, lang, client);
    if (name) return name;
  }

  return null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normaliseName(raw: string): string {
  // Replace underscores with spaces
  let name = raw.replace(/_/g, ' ').trim();

  // If entirely uppercase (unlikely but possible), convert to title case
  if (name === name.toUpperCase()) {
    name = name
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  return name;
}

// ---------------------------------------------------------------------------
// Internal types
// ---------------------------------------------------------------------------

interface WikiPage {
  title?: string;
  missing?: '';
  pageprops?: { disambiguation?: string };
  langlinks?: Array<{ lang: string; '*': string }>;
}

interface WikiQueryResponse {
  query?: {
    pages?: Record<string, WikiPage>;
  };
}

interface WikiLangLinksResponse {
  query?: {
    pages?: Record<string, WikiPage>;
  };
}
