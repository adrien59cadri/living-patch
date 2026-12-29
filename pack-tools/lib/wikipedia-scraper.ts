/**
 * Wikipedia image scraper
 * 
 * Scrapes Wikipedia pages to extract species images and metadata
 * from the infobox and associated file pages on Wikimedia Commons
 */

import { load } from 'cheerio';
import { delay } from './rate-limiter.js';
import { isBlockMessage, wordsOf } from './online-check.js';

interface ScrapedImage {
  url: string;
  author: string;
  source_url?: string;
}

type ConservationStatus = 'EX' | 'EW' | 'CR' | 'EN' | 'VU' | 'NT' | 'LC' | 'DD';

const IUCN_TEXT_MAP: Record<string, ConservationStatus> = {
  'extinct': 'EX',
  'ex': 'EX',
  'extinct in the wild': 'EW',
  'ew': 'EW',
  'critically endangered': 'CR',
  'cr': 'CR',
  'endangered': 'EN',
  'en': 'EN',
  'vulnerable': 'VU',
  'vu': 'VU',
  'near threatened': 'NT',
  'nt': 'NT',
  'least concern': 'LC',
  'lc': 'LC',
  'data deficient': 'DD',
  'dd': 'DD',
};

/**
 * Who is asking. Wikimedia wants scripts to say how to reach their owner, and may refuse those that do not.
 * Set WIKIMEDIA_CONTACT to a web page or an address before a long run.
 */
export function userAgent(contact = process.env.WIKIMEDIA_CONTACT?.trim()): string {
  return contact ? `LivingPatchBot/1.0 (${contact})` : 'Mozilla/5.0 (compatible; LivingPatchBot/1.0)';
}

/** Too many requests, or busy: ask again later. Anything else is an answer */
const ASK_AGAIN = [429, 503];
const MAX_TRIES = 5;

/**
 * Fetches a page, and waits as long as Wikipedia asks when it wants fewer requests.
 * Without this, a refusal would look the same as a species without a page.
 */
export async function fetchPolitely(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, {
      headers: { 'User-Agent': userAgent() },
    });
    if (!ASK_AGAIN.includes(response.status)) return response;
    if (attempt === MAX_TRIES) throw new Error(`Wikipedia still answers ${response.status} after ${MAX_TRIES} tries. Run again later`);
    const asked = Number(response.headers?.get('retry-after')) * 1000;
    await delay(Math.min(asked > 0 ? asked : 5000 * attempt, 120000));
  }
}

/**
 * Converts a species name to a Wikipedia page title
 * Handles URL encoding and spaces
 * For scientific names (e.g., "Quercus alba"), preserves original casing
 * For common names (e.g., "White Oak"), applies title case
 */
function speciesNameToWikiTitle(name: string): string {
  const trimmed = name.trim();
  const words = trimmed.split(/\s+/);
  
  // A scientific name has its first word capitalized and one or two more in lowercase
  if (words.length <= 3 && /^[A-Z]/.test(words[0]) && words.length > 1 && words.slice(1).every(word => /^[a-z]/.test(word))) {
    // Preserve original casing for scientific names
    return words.join('_');
  }
  
  // Apply title case for common names
  return words
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join('_');
}

/**
 * The pages to look for, best first: the scientific name, then what it is part of, then the common name.
 * "Dolomedes species" and "Solidago spp." are on the page of the genus, "Vespidae family" on that of the family,
 * and a subspecies such as "Acris gryllus dorsalis" on that of its species.
 */
export function pageNames(latinName: string | null | undefined, commonName: string): string[] {
  // Wikipedia titles most species as "Suwannee cooter"
  const common = commonName.replace(/\s*\(.*\)/, '');
  const names = [common, common.charAt(0) + common.slice(1).toLowerCase()];
  const latin = latinName?.trim();
  if (!latin) return [...new Set(names)];
  const group = latin.match(/^(\w+)\s+(?:spp?\.?|species|genus|family|order)$/i)?.[1];
  const subspecies = latin.match(/^([A-Z]\w+ [a-z-]+) [a-z-]+$/)?.[1];
  // An order is too wide: butterflies and moths would get the same photo
  const wide = / order$/i.test(latin);
  const found = wide ? [...names, latin, group] : [latin, group, subspecies, ...names];
  return [...new Set(found.filter((name): name is string => !!name))];
}

/**
 * Fetches a Wikipedia page for a given species name
 * @param speciesName Common name or latin name
 * @returns HTML content or null if page not found
 */
export async function fetchWikipediaPage(speciesName: string): Promise<string | null> {
  const title = speciesNameToWikiTitle(speciesName);
  const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`;
  const response = await fetchPolitely(url);
  if (response.status === 404 || response.status === 410) return null;
  if (!response.ok) throw new Error(`Wikipedia answered ${response.status} for "${speciesName}"`);
  const html = await response.text();
  if (isBlockMessage(wordsOf(html))) throw new Error(`Wikipedia blocked the request for "${speciesName}"`);
  return html;
}

/**
 * Extracts the file page link from a Wikipedia infobox
 * Looks for image links with /wiki/File: pattern
 * @param html Wikipedia page HTML
 * @returns File page link (e.g., "/wiki/File:Bubo_virginianus.jpg") or null
 */
export function extractImageLink(html: string): string | null {
  try {
    const $ = load(html);
    
    // Look for infobox biota table
    const infobox = $('table.infobox.biota');
    
    if (infobox.length === 0) {
      return null;
    }

    // Find all image links within the infobox
    const imageLinks = infobox.find('a[href*="/wiki/File:"]');
    
    if (imageLinks.length === 0) {
      return null;
    }

    // Get the href of the first image link
    const link = imageLinks.first().attr('href');
    
    return link || null;
  } catch (error) {
    throw new Error(`Error extracting image link: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Fetches a Wikimedia file page and extracts image URL and author
 * @param fileLink File page link (e.g., "/wiki/File:Bubo_virginianus.jpg")
 * @returns Object with url and author, or null if unable to extract
 */
export async function fetchFilePageAndExtractData(fileLink: string): Promise<ScrapedImage | null> {
  try {
    // Wikipedia links file pages as relative, protocol-relative or absolute addresses
    const fileUrl = new URL(fileLink, 'https://en.wikipedia.org').toString();
    
    const response = await fetchPolitely(fileUrl);

    if (response.status === 404 || response.status === 410) return null;
    if (!response.ok) throw new Error(`Wikipedia answered ${response.status} for "${fileLink}"`);

    const html = await response.text();
    if (isBlockMessage(wordsOf(html))) throw new Error('Wikipedia blocked the file page request');
    const $ = load(html);

    // Extract image URL from the file page
    // Look for the actual image in the file description page
    let imageUrl: string | null = null;
    
    // Primary approach: Look for the actual image on the page (the file itself)
    // This should be an img tag with src containing upload.wikimedia.org/wikipedia/commons
    // The page marks it with #file. Descriptions can hold other pictures, such as a photographer's banner
    const anyImages = $('img[src*="upload.wikimedia.org/wikipedia/commons"]');
    const mainImage = anyImages.filter('#file img');
    const fileImages = mainImage.length > 0 ? mainImage : anyImages;
    if (fileImages.length > 0) {
      const src = fileImages.first().attr('src');
      if (src) {
        imageUrl = src.startsWith('http') ? src : 'https:' + src;
      }
    }
    
    // Fallback: Try to find the original file link (some pages have this)
    if (!imageUrl) {
      const originalLink = $('a:contains("Original file")').first().attr('href');
      if (originalLink) {
        imageUrl = originalLink.startsWith('http') ? originalLink : `https:${originalLink}`;
      }
    }

    // Fallback: look for any link to upload.wikimedia.org
    if (!imageUrl) {
      const wikimediaLink = $('a[href*="upload.wikimedia.org"]').first().attr('href');
      if (wikimediaLink) {
        imageUrl = wikimediaLink.startsWith('http') ? wikimediaLink : `https:${wikimediaLink}`;
      }
    }

    // Extract author from file info template
    let author = 'Wikimedia Commons';

    // Wikimedia placeholder strings that mean "no author recorded"
    const AUTHOR_PLACEHOLDERS = [
      'this file is lacking author information',
      'unknown',
      'unbekannt',
      'inconnu',
      'desconocido',
      'photographer',
      // What the Source field says when the photographer uploaded it
      'own work',
    ];
    const isPlaceholder = (text: string) =>
      AUTHOR_PLACEHOLDERS.some(p => text.toLowerCase().startsWith(p));

    // Extracts and cleans raw cell text into a usable attribution string
    const cleanCellText = (raw: string): string => {
      let t = raw
        .split('\n')[0]
        // Strip Wikimedia's "no machine-readable author" prefix, keeping the username after it
        .replace(/^No machine-readable author provided\.\s*/i, '')
        .replace(/^\.mw-parser.*$/gm, '')
        .replace(/Picasa.*$/, '')
        .replace(/based on copyright claims.*$/i, '')
        .replace(/\(based\s+on.*?\)/gi, '')
        .replace(/\s+\(.*?(assumed|assumed.*based).*?\)/i, '')
        .replace(/assumed.*$/i, '')
        .trim();
      if (t.length > 100) t = t.substring(0, 100).trim();
      return t;
    };

    // The file information is in a table with class fileinfotpl-type-information or similar
    // Structure: <td>Author</td><td>Name</td>

    // Approach 1: Look for "Author" / "Source" rows in the file info table.
    // We collect both so we can fall back to Source when Author is a placeholder.
    const allTables = $('table.fileinfotpl-type-information, table[class*="fileinfo"]');
    let found = false;
    let sourceText = '';

    allTables.find('tr').each((i, row) => {
      const cells = $(row).find('th, td');

      cells.each((j, cell) => {
        const label = $(cell).text().trim();
        if (j + 1 >= cells.length) return;
        const value = cleanCellText($(cells[j + 1]).text().trim());

        if ((label === 'Author' || label === 'Creator') && !found) {
          if (value && value !== 'Author' && value !== 'Creator' && !isPlaceholder(value)) {
            author = value;
            found = true;
          }
        } else if (label === 'Source' && !sourceText) {
          if (value && !isPlaceholder(value)) {
            sourceText = value;
          }
        }
      });
    });

    // Fall back to Source field when Author was missing or a placeholder
    if (!found && sourceText) {
      author = sourceText;
    }

    // Approach 2: If still not found, try looking in the old-style fileinfotpl structure
    if (!found && author === 'Wikimedia Commons') {
      const aut = $('#fileinfotpl_aut').first();
      if (aut.length > 0) {
        const authorText = aut.text().trim();
        if (authorText && authorText !== 'Author' && authorText.length > 0 && !isPlaceholder(authorText)) {
          author = authorText;
        }
      }
    }

    if (!imageUrl) {
      return null;
    }

    // Wikipedia adds codes that track where a picture is used
    imageUrl = imageUrl.split('?')[0];

    return {
      url: imageUrl,
      author,
    };
  } catch (error) {
    throw new Error(`Error fetching file page "${fileLink}": ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Extracts IUCN conservation status code from a Wikipedia species page.
 * Returns the shorthand code (e.g. 'LC', 'CR') or null if not found.
 * Idempotent: passing an already-valid code returns it unchanged.
 */
export function extractConservationStatus(html: string): ConservationStatus | null {
  try {
    const $ = load(html);
    const infobox = $('table.infobox.biota, table.infobox-biota, table.infobox');

    // Approach 1 (primary): IUCN status SVG badge image in the infobox.
    // Wikipedia renders status as <img alt="Least Concern" src="...Status_iucn3.1_LC.svg...">
    // Extract the 2-letter code from the SVG filename — most reliable signal.
    const iucnImg = infobox.find('img[src*="Status_iucn3.1_"]').first();
    if (iucnImg.length > 0) {
      const src = iucnImg.attr('src') ?? '';
      const srcMatch = src.match(/Status_iucn3\.1_([A-Z]+)\.svg/i);
      if (srcMatch) {
        const code = srcMatch[1].toUpperCase();
        if (code in IUCN_TEXT_MAP) return IUCN_TEXT_MAP[code.toLowerCase()];
      }
      // Fallback within approach 1: map full alt text (e.g., "Least Concern" → LC)
      const alt = iucnImg.attr('alt') ?? '';
      if (IUCN_TEXT_MAP[alt.toLowerCase()]) return IUCN_TEXT_MAP[alt.toLowerCase()];
    }

    // Other systems (NatureServe, CITES, the US list) use the same words for their own ratings
    if (!/IUCN/i.test(infobox.text())) return null;

    // Approach 2: any infobox img whose alt is a full IUCN status label
    const altImg = infobox.find('img[alt]').filter((_: number, el: any) => {
      return Boolean(IUCN_TEXT_MAP[($(el).attr('alt') ?? '').toLowerCase()]);
    });
    if (altImg.length > 0) {
      const alt = altImg.first().attr('alt') ?? '';
      return IUCN_TEXT_MAP[alt.toLowerCase()] ?? null;
    }

    // Approach 3: find "Conservation status" header row then read the NEXT row's text.
    // Wikipedia puts the label and the badge in separate <tr> elements.
    const rows = infobox.find('tr').toArray();
    for (let i = 0; i < rows.length - 1; i++) {
      if (!$(rows[i]).text().toLowerCase().includes('conservation status')) continue;
      // Check the next 1-2 rows for a recognisable status string
      for (let j = i + 1; j < Math.min(i + 3, rows.length); j++) {
        const text = $(rows[j]).text().trim();
        // Exact match first
        if (IUCN_TEXT_MAP[text.toLowerCase()]) return IUCN_TEXT_MAP[text.toLowerCase()];
        // Prefix match for "Least Concern (IUCN 3.1)..." style text
        for (const [key, code] of Object.entries(IUCN_TEXT_MAP)) {
          if (text.toLowerCase().startsWith(key)) return code;
        }
      }
    }

    return null;
  } catch (error) {
    throw new Error(`Error extracting conservation status: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Fetches and returns the IUCN conservation status for a species.
 * Tries latin name first, then common name, same as scrapeSpeciesImage.
 */
export async function scrapeConservationStatus(
  latinName: string | null | undefined,
  commonName: string,
): Promise<ConservationStatus | null> {
  const namesToTry = pageNames(latinName, commonName);

  for (const name of namesToTry) {
    const pageHtml = await fetchWikipediaPage(name);
    if (!pageHtml) continue;
    const status = extractConservationStatus(pageHtml);
    if (status) return status;
  }
  return null;
}

/**
 * Main scraping function: orchestrates fetching Wikipedia page and extracting image data
 * Attempts latin name first, then falls back to common name
 * @param latinName Latin/scientific name of species
 * @param commonName Common name of species
 * @returns Object with url and author, or null if unable to extract
 */
export async function scrapeSpeciesImage(
  latinName: string | null | undefined,
  commonName: string,
): Promise<ScrapedImage | null> {
  const namesToTry = pageNames(latinName, commonName);

  for (const name of namesToTry) {
    const pageHtml = await fetchWikipediaPage(name);
    if (!pageHtml) continue;
    const fileLink = extractImageLink(pageHtml);
    if (!fileLink) continue;
    const imageData = await fetchFilePageAndExtractData(fileLink);
    if (imageData) {
      const title = speciesNameToWikiTitle(name);
      imageData.source_url = `https://en.wikipedia.org/wiki/${encodeURIComponent(title)}`;
      return imageData;
    }
  }

  return null;
}
