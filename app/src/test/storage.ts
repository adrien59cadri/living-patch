import { beforeEach } from 'vitest';

// ── localStorage mock ─────────────────────────────────────────────────────────
// jsdom's --localstorage-file flag can leave window.localStorage in a broken
// state (setItem missing). Override it with a reliable in-memory implementation.
let _store: Record<string, string> = {};
const localStorageMock: Storage = {
  getItem: (key: string) => _store[key] ?? null,
  setItem: (key: string, value: string) => { _store[key] = String(value); },
  removeItem: (key: string) => { delete _store[key]; },
  clear: () => { _store = {}; },
  get length() { return Object.keys(_store).length; },
  key: (i: number) => Object.keys(_store)[i] ?? null,
};
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
});

beforeEach(() => {
  _store = {};
});
