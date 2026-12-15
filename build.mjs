// node build.mjs : gộp data/*.json, kiểm tra ràng buộc, xuất dist/index.html tự chứa. Có lỗi dữ liệu thì dừng.
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync, cpSync, rmSync } from 'node:fs';
import { findCycle, photoName, actorKey } from './src/logic.js';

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
if (!errors.length) {
  const cycle = findCycle(titles);
  need(!cycle, `link tạo vòng: ${cycle?.join(' → ')}`);
}
if (errors.length) {
  console.error(errors.join('\n') + `\n${errors.length} lỗi dữ liệu`);
  process.exit(1);
}

db.images = JSON.parse(readFileSync('assets/images.json', 'utf8'));
// Ảnh đã tải về (node photos.mjs) thì dùng bản đi kèm trang; chưa tải thì bỏ, để trang không phụ thuộc web ngoài
let local = 0;
for (const m of Object.values(db.images)) for (const [k, v] of Object.entries(m)) {
  if (existsSync(`assets/img/${photoName(v.src)}`)) { v.src = `img/${photoName(v.src)}`; local++; } else delete m[k];
}
// shortcut: một bản artifact chứa tối đa 512 tệp, nên chỉ kèm poster, ảnh nhân vật và ảnh diễn viên đóng nhiều phim nhất; muốn đủ ảnh thì gộp ảnh thành ít tệp hơn
// Host không giới hạn số tệp (GitHub Pages) thì chạy MAX_IMG=Infinity node build.mjs
const MAX_IMG = Number(process.env.MAX_IMG ?? 500), credits = new Map();
for (const t of db.titles) for (const m of t.cast) { const k = actorKey(m.actor); credits.set(k, (credits.get(k) ?? 0) + 1); }
const room = MAX_IMG - Object.keys(db.images.titles).length - Object.keys(db.images.characters).length;
const keep = new Set(Object.keys(db.images.people).sort((a, b) => (credits.get(b) ?? 0) - (credits.get(a) ?? 0) || a.localeCompare(b)).slice(0, Math.max(room, 0)));
for (const k of Object.keys(db.images.people)) if (!keep.has(k)) delete db.images.people[k];
const files = new Set(Object.values(db.images).flatMap((m) => Object.values(m).map((v) => v.src)));
// Câu "why" hiện trên cả trang phim trước lẫn phim sau, nên phải gọi thẳng tên phim
const vague = /(phim|series|loạt|mùa|tập|phần) (phim )?(này|đó|kia|trước)(?![\p{L}])|ở đây|ở đó|từ đây/iu;

// Cảnh báo: không dừng build, để người biên tập xem lại
const today = new Date().toLocaleDateString('sv');
for (const t of db.titles) {
  const warn = (bad, msg) => bad && console.warn(`cảnh báo ${t.id}: ${msg}`);
  warn(t.status === 'released' && t.release > today, 'ghi đã chiếu nhưng ngày ở tương lai');
  warn(t.status === 'upcoming' && t.release && t.release <= today, 'ghi sắp chiếu nhưng ngày đã qua');
  warn(t.status === 'released' && !t.ending, 'đã chiếu nhưng thiếu kết cục');
  warn(t.status === 'upcoming' && t.ending, 'chưa chiếu nhưng có kết cục');
  for (const l of t.links) warn(vague.test(l.why), `câu liên kết mơ hồ với ${l.to}: ${l.why}`);
  for (const l of t.links) warn((titles.get(l.to).release ?? '9999') > (t.release ?? '9999'), `link tới phim ra sau: ${l.to}`);
}

// "<" thành < để dữ liệu không thể đóng thẻ script; replace dùng hàm để "$" không bị diễn giải
const html = readFileSync('src/index.html', 'utf8')
  .replace('/*CSS*/', () => readFileSync('src/style.css', 'utf8'))
  .replace('/*DATA*/', () => JSON.stringify(db).replace(/</g, '\\u003c'))
  .replace('/*JS*/', () => readFileSync('src/logic.js', 'utf8') + readFileSync('src/app.js', 'utf8'));
mkdirSync('dist', { recursive: true });
rmSync('dist/img', { recursive: true, force: true });
mkdirSync('dist/img');
for (const f of files) cpSync(`assets/${f}`, `dist/${f}`);
writeFileSync('dist/index.html', html);
console.log(`${db.titles.length} phim/series, ${db.characters.length} nhân vật, ${db.universes.length} vũ trụ, ${db.titles.reduce((n, t) => n + t.links.length, 0)} liên kết → dist/index.html ${(html.length / 1024).toFixed(0)} KB`);
