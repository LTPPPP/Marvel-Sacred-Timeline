// Translations of the data live in locales/<lang>/*.json as sparse "overlays": the same shape as data/*.json,
// holding only the translated strings. Arrays keep their length, with null where nothing needs translating.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import type { DataFile } from './types.ts';

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export type Overlay = Record<string, Record<string, Json>>;

export const VI = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i; // letters only Vietnamese uses
// Acute, grave and tilde also appear in Spanish or French names ("Hernández"), so such strings are sent for translation too;
// the translation simply keeps the name.
const ACCENT = /[àáãèéìíòóõùúý]/i;
const needs = (v: string) => VI.test(v) || ACCENT.test(v);
const SKIP = new Set(['id', 'c', 'sources', 'source', 'universe', 'variantOf', 'titles', 'to', 'group', 'kind', 'status', 'type', 'saga', 'release', 'strength']);

function pick(v: unknown, key?: string): Json | undefined {
  if (key && SKIP.has(key)) return undefined;
  if (typeof v === 'string') return needs(v) ? v : undefined;
  if (Array.isArray(v)) { const a = v.map((x) => pick(x) ?? null); return a.some((x) => x !== null) ? a : undefined; }
  if (v && typeof v === 'object') {
    const o: Record<string, Json> = {};
    for (const [k, x] of Object.entries(v)) { const p = pick(x, k); if (p !== undefined) o[k] = p; }
    return Object.keys(o).length ? o : undefined;
  }
  return undefined;
}

// The Vietnamese source overlay of a data file: every string that needs translating.
export function overlayOf(part: Partial<DataFile>): Overlay {
  const out: Overlay = {};
  for (const [k, list] of Object.entries(part)) {
    out[k] = {};
    for (const x of list as { id: string }[]) { const p = pick(x); if (p) out[k][x.id] = p; }
  }
  return out;
}

// Lay an overlay over a value: strings replace strings, arrays go by index, objects by key.
export function apply<T>(v: T, o: Json | undefined): T {
  if (o === null || o === undefined) return v;
  if (typeof o === 'string') return o as T;
  if (Array.isArray(o)) return (v as unknown[]).map((x, i) => apply(x, o[i])) as T;
  const r = { ...(v as Record<string, unknown>) };
  for (const [k, x] of Object.entries(o as Record<string, Json>)) r[k] = apply(r[k], x);
  return r as T;
}

const merge = (a: Json | undefined, b: Json | undefined): Json | undefined =>
  a === undefined || a === null ? b : b === undefined || b === null ? a
    : Array.isArray(b) ? b.map((x, i) => merge((a as Json[])[i], x) ?? null)
    : typeof b === 'object' ? Object.fromEntries([...new Set([...Object.keys(a as object), ...Object.keys(b)])].map((k) => [k, merge((a as Record<string, Json>)[k], b[k]) ?? null]))
    : b;

// All overlay files of a language, deep-merged (several files may cover parts of the same entry).
export function loadOverlay(lang: string): Overlay {
  const o: Overlay = {}, dir = `locales/${lang}`;
  if (existsSync(dir)) for (const f of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const p = JSON.parse(readFileSync(`${dir}/${f}`, 'utf8')) as Overlay;
    for (const [k, items] of Object.entries(p)) for (const [id, x] of Object.entries(items)) (o[k] ??= {})[id] = merge(o[k][id], x)!;
  }
  return o;
}

// Paths where a translation is missing, has the wrong shape, or still contains Vietnamese.
export function gaps(src: Json, tr: Json | undefined, path: string, out: string[]): void {
  if (src === null) return;
  if (typeof src === 'string') {
    if (typeof tr !== 'string' || !tr.trim()) out.push(`${path}: missing`);
    else if (VI.test(tr)) out.push(`${path}: still Vietnamese`);
    return;
  }
  if (Array.isArray(src)) {
    if (!Array.isArray(tr) || tr.length !== src.length) { out.push(`${path}: array length differs`); return; }
    src.forEach((x, i) => gaps(x, tr[i], `${path}[${i}]`, out));
    return;
  }
  for (const [k, x] of Object.entries(src as Record<string, Json>)) gaps(x, (tr as Record<string, Json> | undefined)?.[k], `${path}.${k}`, out);
}

export function readData(): [string, DataFile][] {
  return readdirSync('data').filter((f) => f.endsWith('.json')).sort()
    .map((f) => [f, JSON.parse(readFileSync(`data/${f}`, 'utf8')) as DataFile]);
}
