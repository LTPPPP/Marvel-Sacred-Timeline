// Reads data/*.json, checks every rule, attaches downloaded images and translations. Build time only (Node).
import { readFileSync, existsSync } from 'node:fs';
import { findCycle, photoName } from './logic.ts';
import { apply, loadOverlay, readData } from './overlay.ts';
import { imageMaps, type Db, type DataFile, type Images } from './types.ts';

export const LANGS = ['vi', 'en'] as const;
export type Lang = (typeof LANGS)[number];
export const BASE = process.env.BASE_PATH ?? '';
export const asLang = (s: string): Lang => (LANGS as readonly string[]).includes(s) ? (s as Lang) : 'vi';

function base(): Db {
  const db: DataFile = { titles: [], characters: [], universes: [], events: [] };
  for (const [, part] of readData()) for (const k of Object.keys(db) as (keyof DataFile)[]) (db[k] as unknown[]).push(...(part[k] ?? []));

  const errors: string[] = [];
  const need = (ok: unknown, msg: string) => ok || errors.push(msg);
  const ids = (list: { id: string }[], k: string) => {
    const m = new Map<string, { id: string }>();
    for (const x of list) {
      need(/^[a-z0-9-]+$/.test(x.id), `${k}: bad id "${x.id}"`);
      need(!m.has(x.id), `${k}: duplicate id "${x.id}"`);
      m.set(x.id, x);
    }
    return m;
  };
  const titles = new Map(db.titles.map((t) => [t.id, t]));
  const characters = ids(db.characters, 'characters'), universes = ids(db.universes, 'universes');
  ids(db.titles, 'titles'); ids(db.events, 'events');
  const oneOf = (v: unknown, list: string) => list.split('|').includes(String(v));

  for (const c of db.characters) {
    need(c.name && c.bio, `${c.id}: missing name or bio`);
    need(universes.has(c.universe), `${c.id}: unknown universe "${c.universe}"`);
    need(!c.variantOf || characters.has(c.variantOf), `${c.id}: unknown variantOf "${c.variantOf}"`);
  }
  for (const t of db.titles) {
    need(oneOf(t.type, 'film|series|special'), `${t.id}: type "${t.type}"`);
    need(oneOf(t.status, 'released|upcoming'), `${t.id}: status "${t.status}"`);
    need(t.release === null ? t.status === 'upcoming' : /^\d{4}-\d\d-\d\d$/.test(t.release) && !isNaN(+new Date(t.release)), `${t.id}: release "${t.release}"`);
    need((t.universe && universes.has(t.universe)) || (t.universe === null && t.status === 'upcoming'), `${t.id}: unknown universe "${t.universe}"`);
    need(t.title && t.synopsis && t.group, `${t.id}: missing title, synopsis or group`);
    need(t.order === null || Number.isFinite(t.order), `${t.id}: order "${t.order}"`);
    need(t.credits === null || Array.isArray(t.credits) && t.credits.every((c) => oneOf(c.when, 'mid|post|note') && c.text), `${t.id}: credits`);
    need(t.sources?.length && t.sources.every((s) => s.startsWith('https://')), `${t.id}: needs https sources`);
    for (const m of t.cast) {
      need(characters.has(m.c), `${t.id}: unknown character "${m.c}"`);
      need(oneOf(m.kind, 'hero|villain|ally|cameo') && m.role, `${t.id}/${m.c}: kind or role`);
    }
    need(new Set(t.cast.map((m) => m.c)).size === t.cast.length, `${t.id}: character listed twice in cast`);
    for (const l of t.links) {
      need(titles.has(l.to), `${t.id}: link to unknown title "${l.to}"`);
      need(oneOf(l.type, 'sequel|plot|character|postcredit|multiverse') && oneOf(l.strength, 'must|nice') && l.why, `${t.id}→${l.to}: type, strength or why`);
    }
    need(new Set(t.links.map((l) => l.to)).size === t.links.length, `${t.id}: duplicate link`);
  }
  for (const e of db.events) {
    need(e.universe === null || universes.has(e.universe), `event ${e.id}: unknown universe "${e.universe}"`);
    for (const id of e.titles) need(titles.has(id), `event ${e.id}: unknown title "${id}"`);
  }
  if (!errors.length) { const cycle = findCycle(titles); need(!cycle, `links form a loop: ${cycle?.join(' → ')}`); }
  if (errors.length) throw new Error(`${errors.length} data errors:\n${errors.join('\n')}`);

  // Only images already downloaded (scripts/photos.ts) are used; prepare.ts copies them to public/img
  const images = JSON.parse(readFileSync('assets/images.json', 'utf8')) as Images;
  for (const m of imageMaps(images)) for (const [k, v] of Object.entries(m)) {
    if (existsSync(`assets/img/${photoName(v.src)}`)) v.src = `${BASE}/img/${photoName(v.src)}`; else delete m[k];
  }
  return { ...db, images };
}

const cache: Partial<Record<Lang, Db>> = {};
// Data in one language: Vietnamese is the source, other languages lay their translations over it
// (anything untranslated stays Vietnamese).
export function getDb(lang: Lang = 'vi'): Db {
  const vi = (cache.vi ??= base());
  if (!cache[lang]) {
    const tr = loadOverlay(lang);
    cache[lang] = {
      images: vi.images,
      titles: vi.titles.map((x) => apply(x, tr.titles?.[x.id])),
      characters: vi.characters.map((x) => apply(x, tr.characters?.[x.id])),
      universes: vi.universes.map((x) => apply(x, tr.universes?.[x.id])),
      events: vi.events.map((x) => apply(x, tr.events?.[x.id])),
    };
  }
  return cache[lang]!;
}
