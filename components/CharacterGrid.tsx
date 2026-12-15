'use client';
// Character grid with a filter by name or actor
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { indexDoc, search } from '@/lib/logic';
import { t as T } from '@/lib/strings';
import { href } from '@/lib/view';

export interface Person { id: string; name: string; uni: string; img: string | null; actors: string }
const PAGE = 60;

export default function CharacterGrid({ lang, people }: { lang: string; people: Person[] }) {
  const s = T(lang), [q, setQ] = useState(''), [n, setN] = useState(PAGE);
  const index = useMemo(() => people.map((c) => indexDoc(c, [[c.name, 3], [c.actors, 2]])), [people]);
  const found = q.trim() ? search(index, q, 60) : people;
  return (
    <>
      <input type="search" placeholder={s.charsFilter(people.length)} aria-label={s.charsLabel} value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} />
      <ul className="grid">
        {found.length ? found.slice(0, n).map((c) => (
          <li key={c.id}><Link href={href(lang, 'character', c.id)}>{c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" /> : <i />}<span><b>{c.name}</b><br /><small>{c.uni}</small></span></Link></li>
        )) : <li>{s.charsNone}</li>}
      </ul>
      {n < found.length ? <button className="more" onClick={() => setN(n + PAGE)}>{s.showMore}</button> : null}
    </>
  );
}
