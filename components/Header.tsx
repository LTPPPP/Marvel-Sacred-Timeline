'use client';
// Top bar: menu, language switch, and search over titles and characters (the index loads on first use)
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { indexDoc, search, type Field, type IndexDoc } from '@/lib/logic';
import { t as T } from '@/lib/strings';
import { href } from '@/lib/view';

export interface SearchDoc { href: string; text: string; sub: string }
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export default function Header({ lang }: { lang: string }) {
  const s = T(lang), path = usePathname() ?? href(lang), router = useRouter();
  const [q, setQ] = useState(''), [index, setIndex] = useState<IndexDoc<SearchDoc>[] | null>(null), [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const tab = /\/characters?\//.test(path) ? 'characters' : /\/multiverse\//.test(path) ? 'multiverse' : /\/(film|list)\//.test(path) || path === href(lang) ? 'time' : '';
  const other = lang === 'vi' ? 'en' : 'vi';
  const load = () => {
    if (!index) fetch(`${BASE}/data/search-${lang}.json`).then((r) => r.json() as Promise<[SearchDoc, Field[]][]>)
      .then((docs) => setIndex(docs.map(([doc, fields]) => indexDoc(doc, fields))));
  };
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);
  useEffect(() => { setOpen(false); setQ(''); }, [path]);
  const hits = open && q.trim() && index ? search(index, q) : [];
  const input = () => box.current!.querySelector('input')!;
  const keys = (e: KeyboardEvent) => {
    const links = [...box.current!.querySelectorAll<HTMLAnchorElement>('#hits a')], i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === 'Escape') { setOpen(false); input().focus(); }
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT' && hits[0]) router.push(`/${lang}/${hits[0].href}/`);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (links[i + (e.key === 'ArrowDown' ? 1 : -1)] ?? input()).focus(); }
  };
  const current = (name: string) => (tab === name ? 'page' : undefined);
  return (
    <header>
      <Link className="brand" href={href(lang)}>{s.site}</Link>
      <nav aria-label="Menu">
        <Link href={href(lang)} aria-current={current('time')}>{s.navTime}</Link>
        <Link href={href(lang, 'characters')} aria-current={current('characters')}>{s.navChars}</Link>
        <Link href={href(lang, 'multiverse')} aria-current={current('multiverse')}>{s.navMulti}</Link>
      </nav>
      {/* A full page load on purpose: each language is its own root layout */}
      <a className="lang" href={`${BASE}${path.replace(/^\/(vi|en)\//, `/${other}/`)}`} hrefLang={other} aria-label={s.switchLabel}>{s.switchLang}</a>
      <div className="find" ref={box} onKeyDown={keys}>
        <input type="search" placeholder={s.searchPh} aria-label={s.searchLabel} autoComplete="off" aria-controls="hits" value={q}
          onFocus={() => { load(); setOpen(true); }} onChange={(e) => { setQ(e.target.value); setOpen(true); load(); }} />
        <div id="hits" hidden={!open || !q.trim()}>
          {hits.length ? hits.map((d) => <Link key={d.href} href={`/${lang}/${d.href}/`}>{d.text}<br /><small>{d.sub}</small></Link>) : index ? <p>{s.searchNone}</p> : null}
        </div>
      </div>
    </header>
  );
}
