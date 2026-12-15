// Chạy trước next build/dev: kiểm dữ liệu, chép ảnh vào public/img, ghi chỉ mục tìm kiếm và trang chuyển hướng ở gốc
import { writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { getDb, LANGS } from '../lib/db.mjs';
import { site } from '../lib/site.mjs';
import { t as T } from '../lib/i18n.js';
import { year } from '../lib/view.js';

const db = getDb('vi'); // ném lỗi và dừng build nếu dữ liệu sai

// Cảnh báo: không dừng build, để người biên tập xem lại
const titles = new Map(db.titles.map((t) => [t.id, t])), today = new Date().toLocaleDateString('sv');
const vague = /(phim|series|loạt|mùa|tập|phần) (phim )?(này|đó|kia|trước)(?![\p{L}])|ở đây|ở đó|từ đây/iu; // câu "why" hiện ở cả hai phim nên phải gọi thẳng tên
for (const t of db.titles) {
  const warn = (bad, msg) => bad && console.warn(`cảnh báo ${t.id}: ${msg}`);
  warn(t.status === 'released' && t.release > today, 'ghi đã chiếu nhưng ngày ở tương lai');
  warn(t.status === 'upcoming' && t.release && t.release <= today, 'ghi sắp chiếu nhưng ngày đã qua');
  warn(t.status === 'released' && !t.ending, 'đã chiếu nhưng thiếu kết cục');
  warn(t.status === 'upcoming' && t.ending, 'chưa chiếu nhưng có kết cục');
  for (const l of t.links) warn(vague.test(l.why), `câu liên kết mơ hồ với ${l.to}: ${l.why}`);
  for (const l of t.links) warn((titles.get(l.to).release ?? '9999') > (t.release ?? '9999'), `link tới phim ra sau: ${l.to}`);
}

rmSync('public/img', { recursive: true, force: true });
mkdirSync('public/img', { recursive: true });
const files = new Set(Object.values(db.images).flatMap((m) => Object.values(m).map((v) => v.src)));
for (const f of files) { const p = f.slice(f.indexOf('/img/')); cpSync(`assets${p}`, `public${p}`); }

// Tên tiếng Việt người xem hay gõ; không suy ra được từ tên tiếng Anh
const ALIAS = { 'iron-man': 'Người Sắt', 'captain-america': 'Đội trưởng Mỹ', 'spider-man': 'Người Nhện', 'spider-man-raimi': 'Người Nhện', 'spider-man-webb': 'Người Nhện', 'black-panther': 'Báo Đen', 'black-widow': 'Góa Phụ Đen', 'ant-man': 'Người Kiến', hulk: 'Người Khổng Lồ Xanh', 'scarlet-witch': 'Phù Thủy Đỏ', thor: 'Thần Sấm', 'wolverine-fox': 'Người Sói', 'winter-soldier': 'Chiến Binh Mùa Đông' };
mkdirSync('public/data', { recursive: true });
for (const lang of LANGS) {
  const s = T(lang), { db: d, chars, unis, people, seen } = site(lang);
  const docs = [
    ...[...d.titles].sort((a, b) => (b.group === 'MCU') - (a.group === 'MCU')).map((t) => [{ href: `phim/${t.id}`, text: t.title, sub: `${s.type[t.type]}, ${year(t, s)}` },
      [[t.title, 4], [`${t.group} ${year(t, s)}`, 1], [t.cast.map((m) => `${chars.get(m.c).name} ${m.actor}`).join(' '), 1]]]),
    ...people.map((c) => [{ href: `nv/${c.id}`, text: c.name, sub: `${s.character}, ${unis.get(c.universe).name}` },
      [[c.name, 3], [ALIAS[c.id] ?? '', 3], [[...new Set(seen.get(c.id).map((x) => x.m.actor))].join(' '), 2]]]),
  ];
  writeFileSync(`public/data/search-${lang}.json`, JSON.stringify(docs));
}

// Gốc "/" chuyển sang /vi/; link cũ dạng #phim-x, #nv-x, #vt-x vẫn mở đúng trang
const base = process.env.BASE_PATH ?? '';
writeFileSync('public/index.html', `<!DOCTYPE html><meta charset="utf-8"><title>Marvel</title><script>
var h=location.hash.slice(1),m=h.match(/^(phim|nv|vt)-(.+)$/),l=/^en\\b/.test(navigator.language)?'en':'vi';
location.replace('${base}/'+l+'/'+(m?(m[1]==='vt'?'da-vu-tru/#u-'+m[2]:m[1]+'/'+m[2]+'/'):({'nhan-vat':'nhan-vat/','da-vu-tru':'da-vu-tru/','danh-sach':'danh-sach/'}[h]||'')));
</script><noscript><a href="${base}/vi/">Tiếng Việt</a> · <a href="${base}/en/">English</a></noscript>`);
console.log(`${db.titles.length} phim, ${db.characters.length} nhân vật, ${db.universes.length} vũ trụ; ${files.size} ảnh vào public/img; chỉ mục tìm kiếm ${LANGS.join(', ')}`);
