import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Only inspect prose. Keep inline code in headings because GitHub includes its text.
export function linesOf(file) {
  let fence;
  return readFileSync(file, 'utf8').split(/\r?\n/).map(line => {
    const mark = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (mark?.startsWith(fence) && line.trim() === mark) fence = undefined;
      return '';
    }
    if (mark) fence = mark;
    return mark ? '' : line;
  });
}

export function headings(lines) {
  const seen = new Set();
  for (const line of lines) {
    const title = /^ {0,3}#{1,6}\s+(.+)$/.exec(line)?.[1];
    if (!title) continue;
    const base = title.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/<[^>]+>/g, '')
      .replace(/\s+#+$/, '').trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').replaceAll(' ', '-');
    let id = base;
    for (let n = 1; seen.has(id); n++) id = base + '-' + n;
    seen.add(id);
  }
  return seen;
}

export function checkTasks(lines) {
  const rows = new Set();
  const sections = new Set();
  const errors = [];
  for (const line of lines) {
    const row = /^\|\s*(\d+)\s*\|/.exec(line);
    const section = /^## (\d+)\. /.exec(line);
    const seen = section ? sections : rows;
    const ids = line.startsWith('**Done:**')
      ? [...line.matchAll(/(?:^|,\s*|\*\*Done:\*\*\s+)(\d+)\s/g)].map(match => match[1])
      : [row?.[1] ?? section?.[1]];
    for (const id of ids) {
      if (!id) continue;
      if (seen.has(id)) errors.push('Duplicate task ' + id);
      seen.add(id);
    }
  }
  for (const line of lines) {
    const id = /^\|\s*(\d+)\s*\|/.exec(line)?.[1];
    if (id && !sections.has(id)) errors.push('Missing section for task ' + id);
  }
  return errors;
}

export function checkLinks(files) {
  const cache = new Map();
  const errors = [];
  for (const file of files) {
    const lines = linesOf(file);
    if (resolve(file) === resolve('docs/tasks.md')) errors.push(...checkTasks(lines));
    for (const [index, line] of lines.entries()) {
      const prose = line.replace(/`[^`]*`/g, '');
      for (const [, link] of prose.matchAll(/(?:\]\(\s*|^ {0,3}\[[^\]]+\]:\s*)<?([^\s)>]+)/g)) {
        if (/^(?:[a-z][\w+.-]*:|\/\/)/i.test(link)) continue;
        const problem = reason => errors.push(`${relative('.', file)}:${index + 1}: ${reason} ${link}`);
        const [path, anchor] = link.split('#');
        let target, id;
        try {
          const name = decodeURIComponent(path.split('?')[0]);
          target = name ? resolve(dirname(file), name) : resolve(file);
          id = decodeURIComponent(anchor ?? '');
        } catch {
          problem('Invalid encoding');
          continue;
        }
        if (!existsSync(target)) problem('Missing file');
        else if (id && /\.md$/i.test(target)) {
          if (!cache.has(target)) cache.set(target, headings(linesOf(target)));
          if (!cache.get(target).has(id)) problem('Missing heading');
        }
      }
    }
  }
  return errors;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.md', ':!docs/archive/**'],
    { encoding: 'utf8' }).split('\0').filter(file => file && existsSync(file));
  const errors = checkLinks(files);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  }
  console.log('Checked local links in ' + files.length + ' Markdown files');
}
