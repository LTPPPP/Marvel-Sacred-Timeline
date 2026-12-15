// Dữ liệu đã tính sẵn cho các trang (chỉ chạy lúc build)
import { getDb } from './db.mjs';
import { crossings, actorKey } from './logic.js';
import { groupsOf, colorOf, sortTitles } from './view.js';

const cache = {};
export function site(lang) {
  if (cache[lang]) return cache[lang];
  const db = getDb(lang), by = (l) => new Map(l.map((x) => [x.id, x]));
  const titles = by(db.titles), chars = by(db.characters), unis = by(db.universes);
  const groups = groupsOf(db.titles), color = colorOf(groups);
  const after = new Map(db.titles.map((t) => [t.id, []]));
  for (const t of db.titles) for (const l of t.links) after.get(l.to).push({ ...l, to: t.id });
  const seen = new Map(db.characters.map((c) => [c.id, []]));
  for (const t of db.titles) for (const m of t.cast) seen.get(m.c).push({ t, m });
  const people = [...db.characters].sort((a, b) => seen.get(b.id).length - seen.get(a.id).length || a.name.localeCompare(b.name));
  const today = new Date().toLocaleDateString('sv');
  // Ảnh nhân vật trong phim nếu có; chưa có thì poster phim đầu tiên (đã chiếu) có nhân vật, không dùng ảnh đời thường của diễn viên
  const face = (c) => {
    if (db.images.characters[c.id]) return { ...db.images.characters[c.id], film: true };
    const t = sortTitles(seen.get(c.id).map((x) => x.t), 'release').filter((t) => db.images.titles[t.id])
      .sort((a, b) => (b.release && b.release <= today) - (a.release && a.release <= today))[0];
    return t && { ...db.images.titles[t.id], poster: t };
  };
  const actorImg = (actor) => db.images.people[actorKey(actor)];
  return (cache[lang] = { db, titles, chars, unis, groups, color, after, seen, people, face, actorImg, jumps: crossings(db.titles, chars) });
}
