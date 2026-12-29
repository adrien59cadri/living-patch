import fs from 'fs';
import os from 'os';
import path from 'path';
import { expect, it, vi } from 'vitest';
import { loadTaxa, saveTaxa } from '../../lib/taxa-file.js';

it('preserves the previous file if a checkpoint write fails', () => {
  const data = loadTaxa();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'livingpatch-taxa-test-'));
  const file = path.join(dir, 'taxa.json');
  fs.writeFileSync(file, 'previous contents');
  const originalWrite = fs.writeFileSync;
  const write = vi.spyOn(fs, 'writeFileSync').mockImplementationOnce((target) => {
    if (!String(target).startsWith(`${dir}${path.sep}`)) throw new Error('write escaped test directory');
    originalWrite(target, 'partial contents');
    throw new Error('disk full');
  });

  try {
    expect(() => saveTaxa(data, file)).toThrow('disk full');
    expect(fs.readFileSync(file, 'utf8')).toBe('previous contents');
  } finally {
    write.mockRestore();
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
});

it('atomically replaces a valid checkpoint while preserving file permissions', () => {
  const data = loadTaxa();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'livingpatch-taxa-test-'));
  const file = path.join(dir, 'taxa.json');
  fs.writeFileSync(file, 'previous contents', { mode: 0o600 });
  try {
    saveTaxa(data, file);
    expect(JSON.parse(fs.readFileSync(file, 'utf8'))).toEqual(data);
    expect(fs.statSync(file).mode & 0o777).toBe(0o600);
    expect(fs.readdirSync(dir)).toEqual(['taxa.json']);
  } finally {
    fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
});
