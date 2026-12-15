// Logic thuần, dùng chung cho trình duyệt, build.mjs và test.mjs.

export const norm = (s) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Khoảng cách sửa nhỏ nhất giữa q và một TIỀN TỐ bất kỳ của w (gõ dở vẫn khớp); đảo 2 chữ liền nhau tính 1 lỗi.
export function prefixDistance(q, w) {
  let prev2 = [], prev = Array.from({ length: w.length + 1 }, (_, j) => j);
  for (let i = 1; i <= q.length; i++) {
    const cur = [i];
    for (let j = 1; j <= w.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (q[i - 1] !== w[j - 1]));
      if (i > 1 && j > 1 && q[i - 1] === w[j - 2] && q[i - 2] === w[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
    }
    [prev2, prev] = [prev, cur];
  }
  return Math.min(...prev);
}

// fields: [[text, trọng số], ...]
export const indexDoc = (doc, fields) => ({
  doc,
  name: norm(fields[0][0]),
  fields: fields.map(([text, weight]) => {
    const w = norm(text).split(' ').filter(Boolean);
    return [[...w, ...w.slice(1).map((x, i) => w[i] + x)], weight]; // ghép cặp để "ironman" ra "Iron Man"
  }),
});

// shortcut: quét tuyến tính toàn bộ, chuyển sang inverted index khi vượt khoảng 10.000 mục
export function search(index, query, limit = 12) {
  const q = norm(query), tokens = q.split(' ').filter(Boolean);
  if (!tokens.length) return [];
  const hits = [], flat = (s) => s.replaceAll(' ', ''); // "ironman" khớp đúng "Iron Man"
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
      if (!best) { total = 0; break; } // mọi từ đều phải khớp
      total += best;
    }
    if (total) hits.push({ doc, score: total + (flat(name) === flat(q) ? 5 : flat(name).startsWith(flat(q)) ? 2 : 0) });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, limit).map((h) => h.doc);
}

// Mọi phim cần biết trước, đi theo link "must" qua nhiều đời.
export function prerequisites(byId, id) {
  const seen = new Set(), stack = [id];
  while (stack.length)
    for (const l of byId.get(stack.pop()).links)
      if (l.strength === 'must' && !seen.has(l.to)) { seen.add(l.to); stack.push(l.to); }
  return [...seen].map((x) => byId.get(x)).sort((a, b) => (a.release ?? '9').localeCompare(b.release ?? '9'));
}

export function findCycle(byId) {
  const state = new Map();
  const visit = (id, path) => {
    if (state.get(id) === 2) return null;
    if (state.get(id) === 1) return [...path.slice(path.indexOf(id)), id];
    state.set(id, 1);
    for (const l of byId.get(id).links) {
      const c = visit(l.to, [...path, id]);
      if (c) return c;
    }
    state.set(id, 2);
    return null;
  };
  for (const id of byId.keys()) { const c = visit(id, []); if (c) return c; }
  return null;
}

// "Akira Akbar (nhỏ) / Teyonah Parris" -> "Akira Akbar": khoá tra ảnh
export const actorKey = (actor) => (actor ?? '').split(/[(/,;]| và /)[0].trim();

// Nhân vật xuất hiện ngoài vũ trụ gốc của mình.
export const crossings = (titles, chars) =>
  titles.filter((t) => t.universe).flatMap((t) => t.cast.filter((m) => chars.get(m.c).universe !== t.universe)
    .map((m) => ({ char: chars.get(m.c), from: chars.get(m.c).universe, to: t.universe, title: t, role: m.role })));

// Tên file ảnh tải về: cố định theo URL, khác URL thì khác tên
export const photoName = (url) => {
  let h = 5381;
  for (const c of url) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return `${h.toString(36)}${url.length.toString(36)}.${url.split('.').pop().toLowerCase()}`; // giữ đuôi gốc: jpg, png, webp
};
