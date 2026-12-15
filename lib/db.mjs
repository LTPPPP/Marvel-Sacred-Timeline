// Đọc data/*.json, kiểm tra ràng buộc, gắn ảnh đã tải và bản dịch. Chỉ chạy lúc build (Node), không gửi xuống trình duyệt.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { findCycle, photoName } from './logic.js';
import { apply, load } from '../i18n.mjs';

export const LANGS = ['vi', 'en'];

function base() {
  const db = { titles: [], characters: [], universes: [], events: [] };
  for (const f of readdirSync('data').filter((f) => f.endsWith('.json')).sort()) {
    const part = JSON.parse(readFileSync(`data/${f}`, 'utf8'));
    for (const k in db) db[k].push(...(part[k] ?? []));
  }

  const errors = [];
  const need = (ok, msg) => ok || errors.push(msg);
  const maps = {};
  for (const k in db) {
    maps[k] = new Map();
    for (const x of db[k]) {
      need(/^[a-z0-9-]+$/.test(x.id), `${k}: id sai định dạng "${x.id}"`);
      need(!maps[k].has(x.id), `${k}: trùng id "${x.id}"`);
      maps[k].set(x.id, x);
    }
  }
  const { titles, characters, universes } = maps;
  const oneOf = (v, list) => list.split('|').includes(v);
  for (const c of db.characters) {
    need(c.name && c.bio, `${c.id}: thiếu tên hoặc tiểu sử`);
    need(universes.has(c.universe), `${c.id}: vũ trụ lạ "${c.universe}"`);
    need(!c.variantOf || characters.has(c.variantOf), `${c.id}: variantOf lạ "${c.variantOf}"`);
  }
  for (const t of db.titles) {
    need(oneOf(t.type, 'film|series|special'), `${t.id}: type "${t.type}"`);
    need(oneOf(t.status, 'released|upcoming'), `${t.id}: status "${t.status}"`);
    need(t.release === null ? t.status === 'upcoming' : /^\d{4}-\d\d-\d\d$/.test(t.release) && !isNaN(new Date(t.release)), `${t.id}: ngày chiếu "${t.release}"`);
    need(universes.has(t.universe) || (t.universe === null && t.status === 'upcoming'), `${t.id}: vũ trụ lạ "${t.universe}"`);
    need(t.title && t.synopsis && t.group, `${t.id}: thiếu tên, mô tả hoặc nhóm`);
    need(t.order === null || Number.isFinite(t.order), `${t.id}: order "${t.order}"`);
    need(t.sources?.length && t.sources.every((s) => s.startsWith('https://')), `${t.id}: thiếu nguồn https`);
    for (const m of t.cast) {
      need(characters.has(m.c), `${t.id}: nhân vật lạ "${m.c}"`);
      need(oneOf(m.kind, 'hero|villain|ally|cameo') && m.role, `${t.id}/${m.c}: kind hoặc role`);
    }
    need(new Set(t.cast.map((m) => m.c)).size === t.cast.length, `${t.id}: nhân vật bị lặp trong cast`);
    for (const l of t.links) {
      need(titles.has(l.to), `${t.id}: link tới phim lạ "${l.to}"`);
      need(oneOf(l.type, 'sequel|plot|character|postcredit|multiverse') && oneOf(l.strength, 'must|nice') && l.why, `${t.id}→${l.to}: type, strength hoặc why`);
    }
    need(new Set(t.links.map((l) => l.to)).size === t.links.length, `${t.id}: link bị lặp`);
  }
  for (const e of db.events) {
    need(e.universe === null || universes.has(e.universe), `event ${e.id}: vũ trụ lạ "${e.universe}"`);
    for (const id of e.titles) need(titles.has(id), `event ${e.id}: phim lạ "${id}"`);
  }
  if (!errors.length) { const cycle = findCycle(titles); need(!cycle, `link tạo vòng: ${cycle?.join(' → ')}`); }
  if (errors.length) throw new Error(`${errors.length} lỗi dữ liệu:\n${errors.join('\n')}`);

  // Chỉ dùng ảnh đã tải về (node photos.mjs); ảnh nằm ở public/img sau scripts/prepare.mjs
  db.images = JSON.parse(readFileSync('assets/images.json', 'utf8'));
  for (const m of Object.values(db.images)) for (const [k, v] of Object.entries(m)) {
    if (existsSync(`assets/img/${photoName(v.src)}`)) v.src = `${process.env.BASE_PATH ?? ''}/img/${photoName(v.src)}`; else delete m[k];
  }
  return db;
}

let cache;
// Dữ liệu theo ngôn ngữ: bản tiếng Việt là gốc, ngôn ngữ khác phủ bản dịch lên (chỗ chưa dịch giữ tiếng Việt)
export function getDb(lang = 'vi') {
  cache ??= { vi: base() };
  if (!cache[lang]) {
    const vi = cache.vi, tr = load(lang), out = { images: vi.images };
    for (const k of ['titles', 'characters', 'universes', 'events']) out[k] = vi[k].map((x) => apply(x, tr[k]?.[x.id]));
    cache[lang] = out;
  }
  return cache[lang];
}
