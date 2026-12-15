// Runs before `next build` and `next dev`: checks the data, copies images to public/img,
// writes the search indexes and the redirect page at the site root.
import { writeFileSync, mkdirSync, cpSync, rmSync, existsSync } from 'node:fs';
import { getDb, LANGS, BASE } from '../lib/db.ts';
import { site } from '../lib/site.ts';
import { t as T } from '../lib/strings.ts';
import { year } from '../lib/view.ts';
import { imageMaps } from '../lib/types.ts';

const db = getDb('vi'); // throws, and so stops the build, if the data breaks a rule

// Warnings do not stop the build; they are for whoever edits the data
const titles = new Map(db.titles.map((t) => [t.id, t])), today = new Date().toLocaleDateString('sv');
// A "why" sentence shows on both titles' pages, so it must name the title instead of saying "this film"
const vague = /(phim|series|loạt|mùa|tập|phần) (phim )?(này|đó|kia|trước)(?![\p{L}])|ở đây|ở đó|từ đây/iu;
for (const t of db.titles) {
  const warn = (bad: unknown, msg: string) => bad && console.warn(`warning ${t.id}: ${msg}`);
  warn(t.status === 'released' && t.release! > today, 'marked released but the date is in the future');
  warn(t.status === 'upcoming' && t.release && t.release <= today, 'marked upcoming but the date has passed');
  warn(t.status === 'released' && !t.ending, 'released but has no ending');
  warn(t.status === 'upcoming' && t.ending, 'upcoming but has an ending');
  for (const l of t.links) warn(vague.test(l.why), `vague link sentence to ${l.to}: ${l.why}`);
  for (const l of t.links) warn((titles.get(l.to)!.release ?? '9999') > (t.release ?? '9999'), `links to a later title: ${l.to}`);
}

rmSync('public/img', { recursive: true, force: true });
mkdirSync('public/img', { recursive: true });
const files = new Set(imageMaps(db.images).flatMap((m) => Object.values(m).map((v) => v.src.slice(v.src.indexOf('/img/')))));
for (const f of files) cpSync(`assets${f}`, `public${f}`);

// Vietnamese names people type that cannot be derived from the English names
const ALIAS: Record<string, string> = { 'iron-man': 'Người Sắt', 'captain-america': 'Đội trưởng Mỹ', 'spider-man': 'Người Nhện', 'spider-man-raimi': 'Người Nhện', 'spider-man-webb': 'Người Nhện', 'black-panther': 'Báo Đen', 'black-widow': 'Góa Phụ Đen', 'ant-man': 'Người Kiến', hulk: 'Người Khổng Lồ Xanh', 'scarlet-witch': 'Phù Thủy Đỏ', thor: 'Thần Sấm', 'wolverine-fox': 'Người Sói', 'winter-soldier': 'Chiến Binh Mùa Đông' };
mkdirSync('public/data', { recursive: true });
for (const lang of LANGS) {
  const s = T(lang), { db: d, chars, unis, people, seen } = site(lang);
  const docs = [
    ...[...d.titles].sort((a, b) => Number(b.group === 'MCU') - Number(a.group === 'MCU')).map((t) => [{ href: `film/${t.id}`, text: t.title, sub: `${s.type[t.type]}, ${year(t, s.noDate)}` },
      [[t.title, 4], [`${t.group} ${year(t, s.noDate)}`, 1], [t.cast.map((m) => `${chars.get(m.c)!.name} ${m.actor}`).join(' '), 1]]]),
    ...people.map((c) => [{ href: `character/${c.id}`, text: c.name, sub: `${s.character}, ${unis.get(c.universe)!.name}` },
      [[c.name, 3], [lang === 'vi' ? ALIAS[c.id] ?? '' : '', 3], [[...new Set(seen.get(c.id)!.map((x) => x.m.actor))].join(' '), 2]]]),
  ];
  writeFileSync(`public/data/search-${lang}.json`, JSON.stringify(docs));
}

// "/" goes to /vi/ (or /en/ for English browsers). Links from the old single-page site (#phim-x, #nv-x, #vt-x) still land on the right page.
const OLD = { phim: 'film/', nv: 'character/', vt: 'multiverse/#u-' }, TABS = { 'nhan-vat': 'characters/', 'da-vu-tru': 'multiverse/', 'danh-sach': 'list/' };
// Theme previews for the music player (scripts/music.ts); the player works without them
if (existsSync('assets/music.json')) cpSync('assets/music.json', 'public/data/music.json');

writeFileSync('public/index.html', `<!DOCTYPE html><meta charset="utf-8"><link rel="icon" href="${BASE}/icon.svg"><title>Marvel Timeline</title><script>
var h=location.hash.slice(1),m=h.match(/^(phim|nv|vt)-(.+)$/),l=/^en\\b/.test(navigator.language)?'en':'vi',o=${JSON.stringify(OLD)},t=${JSON.stringify(TABS)};
location.replace('${BASE}/'+l+'/'+(m?o[m[1]]+m[2]+(m[1]==='vt'?'':'/'):t[h]||''));
</script><noscript><a href="${BASE}/vi/">Tiếng Việt</a> · <a href="${BASE}/en/">English</a></noscript>`);
console.log(`${db.titles.length} titles, ${db.characters.length} characters, ${db.universes.length} universes; ${files.size} images in public/img; search indexes: ${LANGS.join(', ')}`);
