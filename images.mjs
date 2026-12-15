// node images.mjs : tra URL ảnh trên Wikipedia, ghi assets/images.json. Chỉ lưu địa chỉ và ghi công, không tải ảnh về.
// Poster lấy từ trang Wikipedia nằm trong "sources" của phim; ảnh người lấy từ trang của diễn viên.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { actorKey } from './lib/logic.js';

const parts = readdirSync('data').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`data/${f}`, 'utf8')));
const titles = parts.flatMap((p) => p.titles), characters = parts.flatMap((p) => p.characters);
const WIKI = 'https://en.wikipedia.org/wiki/';

async function api(names, params) {
  const out = new Map();
  for (let i = 0; i < names.length; i += 50) {
    const batch = names.slice(i, i + 50);
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: batch.join('|'), ...params });
    let res;
    for (let tries = 0; tries < 5; tries++) { // gọi chậm và chờ theo Retry-After để không làm phiền Wikipedia
      await new Promise((r) => setTimeout(r, tries ? 1000 * Math.max(Number(res?.headers.get('retry-after')) || 0, 10 * tries) : 2000));
      const long = String(q).length > 1800; // URL quá dài thì gửi POST
      res = await fetch(`https://en.wikipedia.org/w/api.php${long ? '' : `?${q}`}`, { ...(long && { method: 'POST', body: q }), signal: AbortSignal.timeout(60000), headers: { 'user-agent': 'marvel-timeline-build/1.0' } }).catch((e) => console.error('lỗi gọi:', e.message) ?? null); // mất kết nối: thử lại
      if (res?.status === 429) console.error('429, chờ', res.headers.get('retry-after'));
      if (res && res.status !== 429) break;
    }
    if (!res?.ok) throw new Error(`Wikipedia trả ${res?.status ?? 'lỗi kết nối'}`);
    const { query } = await res.json();
    const hop = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]));
    const pages = new Map(query.pages.map((p) => [p.title, p]));
    for (const n of batch) {
      let t = n;
      for (let k = 0; k < 3 && hop.has(t); k++) t = hop.get(t);
      if (pages.has(t)) out.set(n, pages.get(t));
    }
  }
  return out;
}
const clean = (u) => u.split('?')[0];
const thumbs = { prop: 'pageimages|description', piprop: 'thumbnail|name', pilimit: '50', pithumbsize: '330' };

// Trang chung (dòng thời gian, danh sách) không phải trang của phim
const pagesOf = (t) => t.sources.filter((s) => s.startsWith(WIKI)).map((s) => decodeURIComponent(s.slice(WIKI.length).split('#')[0]).replace(/_/g, ' '))
  .filter((p) => !/timeline|Infinity Stones|^List of|Cinematic Universe|Phase|One-Shots|Marvel Animated Features/i.test(p));
const posterPages = await api([...new Set(titles.flatMap(pagesOf))], { ...thumbs, pilicense: 'any' });
const result = { titles: {}, characters: {}, people: {} };
const missing = [], used = new Set();
for (const t of titles) {
  const hits = pagesOf(t).map((p) => posterPages.get(p)).filter((p) => p?.thumbnail);
  // poster/bìa trước; ảnh người hay ảnh hiện trường thì bỏ
  const p = hits.find((p) => /poster|cover|logo|title|card|\bdvd/i.test(p.pageimage)) ?? hits.find((p) => p.thumbnail.source.includes('/wikipedia/en/'));
  // Trang dùng chung cho nhiều phim: ảnh chỉ đúng với phim đầu tiên
  if (p && !used.has(p.title) && used.add(p.title)) result.titles[t.id] = { src: clean(p.thumbnail.source), page: WIKI + encodeURIComponent(p.title.replace(/ /g, '_')) };
  else missing.push(t.id);
}

const people = [...new Set(titles.flatMap((t) => t.cast.map((m) => actorKey(m.actor))).filter(Boolean))];
const isPerson = (p) => /act(or|ress)|comedian|singer|musician|model|performer|rapper|filmmaker|director|wrestler|writer|entertainer|artist|personality|host|animator|producer/i.test(p?.description ?? '');
const found = await api(people, { ...thumbs, pilicense: 'free' });
const isActor = (p) => /act(or|ress)|performer/i.test(p?.description ?? '');
const again = people.filter((n) => !isActor(found.get(n))); // "Graham Greene" là nhà văn, "Graham Greene (actor)" mới đúng
const retry = await api(again.map((n) => `${n} (actor)`).concat(again.map((n) => `${n} (actress)`)), { ...thumbs, pilicense: 'free' });
const pick = new Map();
for (const n of people) {
  const all = [found.get(n), retry.get(`${n} (actor)`), retry.get(`${n} (actress)`)];
  const p = all.find(isActor) ?? all.find(isPerson);
  if (p?.thumbnail) pick.set(n, p);
}
console.log('cần soát:', [...pick].filter(([, p]) => !isActor(p)).map(([n, p]) => `${n}: ${p.description}`).join(' | '));
const info = await api([...new Set([...pick.values()].map((p) => `File:${p.pageimage.replace(/_/g, ' ')}`))], { prop: 'imageinfo', iiprop: 'extmetadata', iiextmetadatafilter: 'Artist|LicenseShortName' });
const text = (h) => (h ?? '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();
for (const [n, p] of pick) {
  const file = p.pageimage.replace(/_/g, ' '), meta = info.get(`File:${file}`)?.imageinfo?.[0]?.extmetadata;
  if (!meta?.LicenseShortName) continue; // không rõ giấy phép thì không dùng
  result.people[n] = { src: clean(p.thumbnail.source), page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.pageimage)}`, by: text(meta.Artist?.value).slice(0, 80) || 'không rõ tác giả', license: meta.LicenseShortName.value };
}
// Ảnh trong phim: chỉ có ở trang "<tên> (Marvel Cinematic Universe)" của nhân vật MCU gốc
const mcu = characters.filter((c) => c.universe === 'earth-616' && !c.variantOf);
const names = (c) => c.name.split(' / ').map((n) => `${n.replace(/ \(.*/, '').trim()} (Marvel Cinematic Universe)`);
const charPages = await api([...new Set(mcu.flatMap(names))], { ...thumbs, pilicense: 'any' });
for (const c of mcu) {
  // Trang có thể bị chuyển hướng sang người khác, phim hoặc truyện tranh: tên trang phải trùng tên nhân vật và là bản MCU
  const p = names(c).map((n) => [n, charPages.get(n)]).find(([n, p]) => p?.thumbnail?.source.includes('/wikipedia/en/') && !/_and_.*_as_/.test(p.pageimage) // ảnh ghép nhiều diễn viên: dùng ảnh từng người
    && (p.title === n || n.startsWith(`${p.title.replace(/ \(Marvel.*/, '')} `) || (p.title.includes(n.replace(/ \(Marvel.*/, '').split(' ').pop()) && /_as_/.test(p.pageimage))))?.[1];
  if (p) result.characters[c.id] = { src: clean(p.thumbnail.source), page: WIKI + encodeURIComponent(p.title.replace(/ /g, '_')) };
}
console.log('nhân vật:', Object.entries(result.characters).map(([k, v]) => `${k}=${v.src.split('/').pop()}`).join(' '));
mkdirSync('assets', { recursive: true });
writeFileSync('assets/images.json', JSON.stringify(result, null, 1));
console.log(`poster ${Object.keys(result.titles).length}/${titles.length}; ảnh người ${Object.keys(result.people).length}/${people.length}`);
if (missing.length) console.log('thiếu poster:', missing.join(', '));
