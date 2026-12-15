'use client';
// Danh sách vũ trụ có ô tìm (không cần gõ dấu) và bộ lọc theo nhóm phim, loại vũ trụ
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { norm } from '../lib/logic.js';
import { ui } from '../lib/view.js';
import { t as T } from '../lib/i18n.js';

export default function Multiverse({ lang, items, groups, groupNames }) {
  const s = T(lang);
  const router = useRouter();
  const [f, setF] = useState(ui.uni ?? { q: '', group: 'all', kind: 'all' });
  const set = (k, v) => { const n = { ...f, [k]: v }; ui.uni = n; setF(n); };
  const words = norm(f.q).split(' ').filter(Boolean);
  const hit = items.filter((u) => words.every((w) => u.text.includes(w)) && (f.group === 'all' || u.group === f.group)
    && ({ all: true, films: u.films > 0, visit: !u.films, official: u.official, cross: u.cross })[f.kind]);
  const big = hit.filter((u) => u.films), small = hit.filter((u) => !u.films);
  return (
    <>
      <div className="bar filters">
        <input type="search" placeholder={s.multiSearch} aria-label={s.multiSearchLabel} value={f.q} onChange={(e) => set('q', e.target.value)} />
        <select aria-label={s.groupLabel} value={f.group} onChange={(e) => set('group', e.target.value)}>
          <option value="all">{s.allGroups}</option>{groups.map((g) => <option key={g} value={g}>{groupNames[g]}</option>)}
        </select>
        <select aria-label={s.kindLabel} value={f.kind} onChange={(e) => set('kind', e.target.value)}>
          {Object.entries(s.uniKinds).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
        <button className="more" onClick={() => { ui.lane = 'all'; router.push(`/${lang}/`); }}>{s.parallel}</button>
      </div>
      <p id="un" role="status">{hit.length === items.length ? s.uniCount(items.length) : s.uniMatch(hit.length, items.length)}</p>
      {hit.length ? <>{big.map((u) => u.node)}{small.length ? <><h2>{s.visits}</h2>{small.map((u) => u.node)}</> : null}</> : <p>{s.uniNone}</p>}
    </>
  );
}
