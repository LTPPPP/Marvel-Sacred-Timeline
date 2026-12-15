'use client';
// Lưới nhân vật có ô lọc theo tên hoặc diễn viên
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { indexDoc, search } from '../lib/logic.js';
import { t as T } from '../lib/i18n.js';

const PAGE = 60;
export default function CharacterGrid({ lang, people }) {
  const s = T(lang);
  const [q, setQ] = useState(''), [n, setN] = useState(PAGE);
  const index = useMemo(() => people.map((c) => indexDoc(c, [[c.name, 3], [c.actors, 2]])), [people]);
  const found = q.trim() ? search(index, q, 60) : people;
  return (
    <>
      <input type="search" placeholder={s.charsFilter(people.length)} aria-label={s.charsLabel} value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} />
      <ul className="grid">
        {found.length ? found.slice(0, n).map((c) => (
          <li key={c.id}><Link href={`/${lang}/nv/${c.id}/`}>{c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" /> : <i />}<span><b>{c.name}</b><br /><small>{c.uni}</small></span></Link></li>
        )) : <li>{s.charsNone}</li>}
      </ul>
      {n < found.length ? <button className="more" onClick={() => setN(n + PAGE)}>{s.showMore}</button> : null}
    </>
  );
}
