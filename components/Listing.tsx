'use client';
// Every title as a compact poster grid with a filter box, franchise and type filters; the order choice is shared with the timeline
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { norm } from '@/lib/logic';
import { sortTitles, store, href, type Sort } from '@/lib/view';
import { t as T, groupName, fmtDate } from '@/lib/strings';

export interface ListItem { id: string; title: string; type: string; group: string; color: string; order: number | null; release: string | null; status: string; phase: number | null; setIn: string | null; scenes: number; poster: string | null }

export default function Listing({ lang, items, groups }: { lang: string; items: ListItem[]; groups: string[] }) {
  const s = T(lang), [sort, setSort] = useState<Sort>('release');
  const [q, setQ] = useState(''), [group, setGroup] = useState('all'), [type, setType] = useState('all');
  useEffect(() => setSort(store.get('sort', 'release') as Sort), []);
  const keyed = useMemo(() => items.map((x) => ({ x, key: norm(x.title) })), [items]);
  const words = norm(q).split(' ').filter(Boolean);
  const shown = sortTitles(keyed.filter(({ x, key }) => words.every((w) => key.includes(w)) && (group === 'all' || x.group === group) && (type === 'all' || x.type === type)).map(({ x }) => x), sort);
  return (
    <>
      <div className="bar filters list-bar">
        <input type="search" placeholder={s.listSearch} aria-label={s.listSearch} value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label={s.sortLabel} value={sort} onChange={(e) => { setSort(e.target.value as Sort); store.set('sort', e.target.value); }}>
          <option value="release">{s.sortReleasePlain}</option><option value="story">{s.sortStory}</option>
        </select>
        <select aria-label={s.groupLabel} value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="all">{s.allGroups}</option>{groups.map((g) => <option key={g} value={g}>{groupName(lang, g)}</option>)}
        </select>
        <select aria-label={s.allTypes} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">{s.allTypes}</option>{Object.entries(s.type).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
      </div>
      <p role="status"><small>{s.listCount(shown.length, items.length)}</small></p>
      <ul className="tiles">
        {shown.map((x) => (
          <li key={x.id}>
            <Link href={href(lang, 'film', x.id)} title={x.setIn ? `${s.setInLabel}: ${x.setIn}` : undefined} style={{ '--c': x.color } as CSSProperties}>
              {x.poster ? <img src={x.poster} alt="" loading="lazy" decoding="async" /> : <i>{x.title}</i>}
              {x.phase ? <em>P{x.phase}</em> : null}
              <b>{x.title}</b>
              <small>{s.type[x.type as keyof typeof s.type]} · {fmtDate(lang, x.release)}</small>
              {x.scenes ? <small>{s.sceneShort(x.scenes)}</small> : null}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
