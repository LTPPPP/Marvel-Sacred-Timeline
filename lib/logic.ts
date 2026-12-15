// Pure logic shared by the pages, the build scripts and the tests.
import type { Character, Title } from './types.ts';

export const norm = (s: string): string =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Smallest edit distance between q and ANY PREFIX of w, so half-typed words still match; swapping two letters counts as one edit.
export function prefixDistance(q: string, w: string): number {
  let prev2: number[] = [], prev = Array.from({ length: w.length + 1 }, (_, j) => j);
  for (let i = 1; i <= q.length; i++) {
    const cur = [i];
    for (let j = 1; j <= w.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + Number(q[i - 1] !== w[j - 1]));
      if (i > 1 && j > 1 && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    [prev2, prev] = [prev, cur];
  }
  return Math.min(...prev);
}

export type Field = [text: string, weight: number];
export interface IndexDoc<T> { doc: T; name: string; fields: [string[], number][] }

export const indexDoc = <T,>(doc: T, fields: Field[]): IndexDoc<T> => ({
  doc,
  name: norm(fields[0][0]),
  fields: fields.map(([text, weight]) => {
    const w = norm(text).split(' ').filter(Boolean);
    return [[...w, ...w.slice(1).map((x, i) => w[i] + x)], weight] as [string[], number]; // joined pairs, so "ironman" finds "Iron Man"
  }),
});

// shortcut: linear scan over every entry; switch to an inverted index past roughly 10,000 entries
export function search<T>(index: IndexDoc<T>[], query: string, limit = 12): T[] {
  const q = norm(query), tokens = q.split(' ').filter(Boolean);
  if (!tokens.length) return [];
  const hits: { doc: T; score: number }[] = [], flat = (s: string) => s.replaceAll(' ', '');
  for (const { doc, name, fields } of index) {
    let total = 0;
    for (const t of tokens) {
      const allowed = /^\d+$/.test(t) || t.length < 4 ? 0 : t.length < 8 ? 1 : 2;
      let best = 0;
      for (const [words, weight] of fields)
        for (const w of words) {
          const s = w === t ? 1 : w.startsWith(t) ? 0.8 : allowed && prefixDistance(t, w) <= allowed ? 0.4 : 0;
          if (s * weight > best) best = s * weight;
        }
      if (!best) { total = 0; break; } // every word has to match
      total += best;
    }
    if (total) hits.push({ doc, score: total + (flat(name) === flat(q) ? 5 : flat(name).startsWith(flat(q)) ? 2 : 0) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map((h) => h.doc);
}

type Linked = { id: string; release: string | null; links: { to: string; strength: string }[] };

// Every title you need first, following "must" links through any number of steps, oldest first.
export function prerequisites<T extends Linked>(byId: Map<string, T>, id: string): T[] {
  const seen = new Set<string>(), stack = [id];
  while (stack.length)
    for (const l of byId.get(stack.pop()!)!.links)
      if (l.strength === 'must' && !seen.has(l.to)) { seen.add(l.to); stack.push(l.to); }
  return [...seen].map((x) => byId.get(x)!).sort((a, b) => (a.release ?? '9').localeCompare(b.release ?? '9'));
}

export function findCycle(byId: Map<string, { links: { to: string }[] }>): string[] | null {
  const state = new Map<string, number>();
  const visit = (id: string, path: string[]): string[] | null => {
    if (state.get(id) === 2) return null;
    if (state.get(id) === 1) return [...path.slice(path.indexOf(id)), id];
    state.set(id, 1);
    for (const l of byId.get(id)!.links) {
      const c = visit(l.to, [...path, id]);
      if (c) return c;
    }
    state.set(id, 2);
    return null;
  };
  for (const id of byId.keys()) { const c = visit(id, []); if (c) return c; }
  return null;
}

// "Akira Akbar (young) / Teyonah Parris" -> "Akira Akbar": the key used to look up a photo
export const actorKey = (actor: string | null | undefined): string => (actor ?? '').split(/[(/,;]| và /)[0].trim();

type HomeOf = Pick<Character, 'id' | 'universe'>;
export interface Crossing<T, C> { char: C; from: string; to: string; title: T; role: string }
// Characters who appear outside their home universe.
export const crossings = <T extends { universe: string | null; cast: { c: string; role?: string }[] }, C extends HomeOf>(titles: T[], chars: Map<string, C>): Crossing<T, C>[] =>
  titles.filter((t) => t.universe).flatMap((t) => t.cast.filter((m) => chars.get(m.c)!.universe !== t.universe)
    .map((m) => ({ char: chars.get(m.c)!, from: chars.get(m.c)!.universe, to: t.universe!, title: t, role: m.role ?? '' })));

// File name for a downloaded image: fixed per URL, keeps the original extension
export const photoName = (url: string): string => {
  let h = 5381;
  for (const c of url) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return `${h.toString(36)}${url.length.toString(36)}.${url.split('.').pop()!.toLowerCase()}`;
};
