import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { delay } from './rate-limiter.js';

const CACHE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../.cache/requests');
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const RETRY = new Set([429, 500, 502, 503, 504]);

export function userAgent(contact = process.env.WIKIMEDIA_CONTACT?.trim()): string {
  return contact ? `LivingPatchBot/1.0 (${contact})` : 'Mozilla/5.0 (compatible; LivingPatchBot/1.0)';
}

type Options = {
  cacheDir?: string;
  readCache?: boolean;
  writeCache?: boolean;
  fresh?: boolean;
  pause?: (hostname: string) => number;
  attempts?: number;
  retryNetwork?: boolean;
  onRetry?: (hostname: string, status: number, waitMs: number) => void;
};

type CachedResponse = { time: number; status: number; headers: [string, string][]; body: string };

export class RequestClient {
  private readonly options: Required<Options>;
  private readonly queues = new Map<string, Promise<void>>();
  private readonly next = new Map<string, number>();

  constructor(options: Options = {}) {
    this.options = {
      cacheDir: options.cacheDir ?? CACHE,
      readCache: options.readCache ?? false,
      writeCache: options.writeCache ?? false,
      fresh: options.fresh ?? false,
      pause: options.pause ?? (() => 0),
      attempts: options.attempts ?? 5,
      retryNetwork: options.retryNetwork ?? false,
      onRetry: options.onRetry ?? (() => {}),
    };
  }

  async fetch(url: string, init: RequestInit = {}, { cache = true } = {}): Promise<Response> {
    const method = (init.method ?? 'GET').toUpperCase();
    const requestHeaders = new Headers(init.headers);
    const parsedUrl = new URL(url);
    const privateQuery = [...parsedUrl.searchParams.keys()].some(key => /token|secret|password|signature|api.?key/i.test(key));
    const cacheable = cache && method === 'GET' && !parsedUrl.username && !parsedUrl.password && !privateQuery
      && !requestHeaders.has('Authorization') && !requestHeaders.has('Cookie') && !requestHeaders.has('Range');
    const key = createHash('sha256').update(JSON.stringify([
      url, requestHeaders.get('accept'), requestHeaders.get('accept-language'),
    ])).digest('hex');
    const file = path.join(this.options.cacheDir, `${key}.json`);
    if (cacheable && this.options.readCache && !this.options.fresh) {
      try {
        const entry = JSON.parse(await fs.readFile(file, 'utf8')) as CachedResponse;
        if (Date.now() - entry.time < MAX_AGE) {
          return new Response(Buffer.from(entry.body, 'base64'), { status: entry.status, headers: entry.headers });
        }
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      }
    }

    const host = parsedUrl.hostname;
    const previous = this.queues.get(host) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>(resolve => { release = resolve; });
    this.queues.set(host, current);
    await previous;
    try {
      const wait = Math.min(this.options.pause(host), (this.next.get(host) ?? 0) - Date.now());
      if (wait > 0) await delay(wait);
      for (let attempt = 1; ; attempt++) {
        let response: Response;
        try {
          const headers = new Headers(requestHeaders);
          if (!headers.has('User-Agent')) headers.set('User-Agent', userAgent());
          response = await fetch(url, {
            ...init,
            headers,
            signal: init.signal ?? AbortSignal.timeout(30_000),
          });
        } catch (error) {
          if (init.signal?.aborted || !this.options.retryNetwork || attempt === this.options.attempts) throw error;
          await delay(3000 * attempt);
          continue;
        }
        if (RETRY.has(response.status)) {
          if (attempt === this.options.attempts) {
            throw new Error(`${host} answered ${response.status} after ${attempt} tries`);
          }
          const retryAfter = response.headers?.get('retry-after');
          const seconds = Number(retryAfter);
          const asked = retryAfter && Number.isFinite(seconds)
            ? seconds * 1000
            : retryAfter ? Date.parse(retryAfter) - Date.now() : 0;
          const waitMs = asked > 0 ? asked : 5000 * attempt;
          if (waitMs > 120_000) throw new Error(`${host} asked to retry after ${waitMs / 1000} seconds; run again later`);
          this.options.onRetry(host, response.status, waitMs);
          await delay(waitMs);
          continue;
        }
        const cacheControl = response.headers?.get('cache-control') ?? '';
        if (cacheable && this.options.writeCache && response.status === 200
          && !response.headers.has('set-cookie') && response.headers.get('vary') !== '*'
          && !/\b(?:private|no-store)\b/i.test(cacheControl)) {
          const bytes = Buffer.from(await response.clone().arrayBuffer());
          const type = response.headers.get('content-type') ?? '';
          const text = bytes.toString('utf8');
          const blocked = (/html/i.test(type) || /^\s*(?:<!doctype html|<html)/i.test(text))
            && /incapsula|captcha|access denied|are you a robot|enable javascript/i.test(text);
          let apiError = false;
          if (/json/i.test(type)) {
            try {
              const json: unknown = JSON.parse(text);
              apiError = typeof json === 'object' && json !== null && 'error' in json;
            } catch {
              apiError = true;
            }
          }
          if (!blocked && !apiError) {
            const headers = [...response.headers].filter(([name]) => name !== 'content-length' && name !== 'content-encoding');
            const entry: CachedResponse = { time: Date.now(), status: response.status, headers, body: bytes.toString('base64') };
            await fs.mkdir(this.options.cacheDir, { recursive: true });
            const temporary = `${file}.${process.pid}.tmp`;
            try {
              await fs.writeFile(temporary, JSON.stringify(entry));
              await fs.rename(temporary, file);
            } finally {
              await fs.rm(temporary, { force: true });
            }
          }
        }
        return response;
      }
    } finally {
      this.next.set(host, Date.now() + this.options.pause(host));
      release();
      if (this.queues.get(host) === current) this.queues.delete(host);
    }
  }
}

export const sitePause = (host: string) =>
  host === 'wikipedia.org' || host.endsWith('.wikipedia.org') || host === 'wikimedia.org' || host.endsWith('.wikimedia.org') ? 1500
    : host === 'api.inaturalist.org' ? 1000 : 700;
