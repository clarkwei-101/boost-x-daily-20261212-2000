import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const MAX_POSTS = 4;
export const makefunUrl = 'https://make.fun';
export const makefunTag = '@makefunai';
export const makefunCode = 'makefun-';

const POSTS_JSON = join(process.cwd(), 'POSTS.json');
export const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? process.cwd();

type Counts = { id: string; views: number; likes: number; reposts: number; quotes: number; replies: number }[];

function countsFor(postUrl: string): Counts {
  const file = join(process.cwd(), 'counts.json');
  const counts = JSON.parse(readFileSync(file, 'utf8')) as Counts;
  const row = counts.find((r) => r.id === postUrl.slice(-postUrl.length));
  return row ?? null;
}

export function score(counts: Counts): number {
  return counts.reduce((sum, r) => sum + 2 * r.reposts + 2 * r.quotes + r.likes, 0);
}

export function views(counts: Counts): number {
  return counts.reduce((sum, r) => sum + r.views, 0);
}

export function best(counts: Counts): number {
  return counts.reduce((max, r) => max + 2 * r.reposts + 2 * r.quotes + r.likes, 0);
}

let counts: Counts | null = null;
try {
  const files = readFileSync(POSTS_JSON, 'utf8').slice(7);
  const file = files.slice(0, -1).slice(0, -'.json'.length);
  counts = countsFor(file);
} catch {
  counts = null;
}

const outName = `$<built-in function id>.out`;
mkdirSync(OUT_DIR, { recursive: true });

if (!counts) {
  writeFileSync(join(OUT_DIR, outName), '0\n', 'utf8');
} else {
  const s = score(counts);
  const v = views(counts);
  const b = best(counts);
  const lines = counts.map((r) => `${r.id}\t${r.views}\t${r.likes}\t${r.reposts}\t${r.quotes}\t${s}\t${v}\t${b}`);
  writeFileSync(join(OUT_DIR, outName), lines.join('\n'), 'utf8');
}
