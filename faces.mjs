// NODE_USE_ENV_PROXY=1 node faces.mjs : tìm ảnh nhân vật TRONG PHIM (ảnh tĩnh từ phim trên trang Wikipedia của nhân vật bản điện ảnh),
// thêm vào assets/images.json mục characters. Chạy sau images.mjs, rồi chạy photos.mjs để tải ảnh về.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { actorKey } from './lib/logic.js';

const parts = readdirSync('data').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`data/${f}`, 'utf8')));
const titles = parts.flatMap((p) => p.titles), characters = parts.flatMap((p) => p.characters);
const images = JSON.parse(readFileSync('assets/images.json', 'utf8'));
const WIKI = 'https://en.wikipedia.org/wiki/';

async function get(params) {
  const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params });
  let res;
  for (let tries = 0; tries < 5; tries++) { // gọi chậm, chờ theo Retry-After để không làm phiền Wikipedia
    await new Promise((r) => setTimeout(r, tries ? 1000 * Math.max(Number(res?.headers.get('retry-after')) || 0, 10 * tries) : 1500));
    res = await fetch(`https://en.wikipedia.org/w/api.php?${q}`, { signal: AbortSignal.timeout(60000), headers: { 'user-agent': 'marvel-timeline-build/1.0' } }).catch(() => null);
    if (res?.ok) return (await res.json()).query?.pages ?? [];
  }
  throw new Error(`Wikipedia trả ${res?.status ?? 'lỗi kết nối'}`);
}

// Diễn viên đóng nhân vật nhiều lần nhất: trang được nhận chỉ khi phần mở đầu nhắc tới người này
const actors = new Map();
for (const t of titles) for (const m of t.cast) {
  const k = actorKey(m.actor);
  if (!k) continue;
  const n = actors.get(m.c) ?? new Map();
  n.set(k, (n.get(k) ?? 0) + 1);
  actors.set(m.c, n);
}
const actorOf = (id) => [...(actors.get(id) ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0];
const count = (id) => [...(actors.get(id)?.values() ?? [])].reduce((a, b) => a + b, 0);
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const todo = characters.filter((c) => count(c.id) >= 2 && !images.characters[c.id] && actorOf(c.id));
console.log(`tìm ảnh cho ${todo.length} nhân vật`);
let added = 0;
for (const c of todo) {
  const names = c.name.split(' / ').map((n) => n.replace(/ \(.*/, '').trim());
  const actor = actorOf(c.id), surname = norm(actor.split(' ').pop());
  const pages = await get({
    generator: 'search', gsrsearch: `${names[0]} ${actor} film character`, gsrlimit: '6', gsrnamespace: '0',
    prop: 'pageimages|extracts', piprop: 'thumbnail|name', pithumbsize: '330', pilicense: 'any', exintro: '1', explaintext: '1', exlimit: '6',
  }).catch((e) => (console.error(c.id, e.message), []));
  const p = pages.sort((a, b) => a.index - b.index).find((p) =>
    /\((.*character.*|Marvel Cinematic Universe)\)$/.test(p.title) // trang nhân vật bản điện ảnh; bỏ trang phim, series và trang truyện tranh
    && names.some((n) => norm(p.title).includes(norm(n.split(' ').pop())))
    && norm(p.extract ?? '').includes(surname) // đúng người đóng: tránh ảnh Tom Holland cho Spider-Man của Raimi
    && p.thumbnail?.source.includes('/wikipedia/en/') // ảnh tĩnh từ phim nằm ở en.wikipedia; ảnh Commons thường là cosplay hay ảnh đời thường
    && !/_and_.*_as_/.test(p.pageimage ?? '')); // ảnh ghép nhiều diễn viên
  const page = p && WIKI + encodeURIComponent(p.title.replace(/ /g, '_'));
  // Trang đã thuộc nhân vật khác (thường là bản gốc của một biến thể hoạt hình): không dùng lại
  if (!p || Object.values(images.characters).some((v) => v.page === page)) continue;
  images.characters[c.id] = { src: p.thumbnail.source.split('?')[0], page };
  added++;
  if (added % 10 === 0) writeFileSync('assets/images.json', JSON.stringify(images, null, 1)); // lưu dần: Wikipedia chậm, dừng giữa chừng không mất kết quả
  console.log(`${c.id} ← ${p.title}`);
}
writeFileSync('assets/images.json', JSON.stringify(images, null, 1));
console.log(`thêm ${added}, tổng ảnh nhân vật trong phim ${Object.keys(images.characters).length}`);
