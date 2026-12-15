'use client';
// Thanh trên: menu, đổi ngôn ngữ, ô tìm phim và nhân vật (chỉ mục tải khi người xem bắt đầu tìm)
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { indexDoc, search } from '../lib/logic.js';
import { t as T } from '../lib/i18n.js';

export default function Header({ lang }) {
  const s = T(lang), path = usePathname() ?? `/${lang}/`, router = useRouter();
  const [q, setQ] = useState(''), [index, setIndex] = useState(null), [open, setOpen] = useState(false);
  const box = useRef(null);
  const tab = /\/(nhan-vat|nv)\//.test(path) ? 'nhan-vat' : /\/da-vu-tru\//.test(path) ? 'da-vu-tru' : /\/(phim|danh-sach)\//.test(path) || path === `/${lang}/` ? 'time' : '';
  const other = lang === 'vi' ? 'en' : 'vi';
  const load = () => index || fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/data/search-${lang}.json`).then((r) => r.json()).then((docs) => setIndex(docs.map(([doc, fields]) => indexDoc(doc, fields))));
  useEffect(() => { const close = (e) => { if (!box.current?.contains(e.target)) setOpen(false); }; document.addEventListener('click', close); return () => document.removeEventListener('click', close); }, []);
  useEffect(() => { setOpen(false); setQ(''); }, [path]);
  const hits = open && q.trim() && index ? search(index, q) : [];
  const keys = (e) => {
    const links = [...box.current.querySelectorAll('#hits a')], i = links.indexOf(document.activeElement);
    if (e.key === 'Escape') { setOpen(false); box.current.querySelector('input').focus(); }
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && hits[0]) router.push(`/${lang}/${hits[0].href}/`);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); (links[i + (e.key === 'ArrowDown' ? 1 : -1)] ?? box.current.querySelector('input')).focus(); }
  };
  return (
    <header>
      <Link className="brand" href={`/${lang}/`}>{s.site}</Link>
      <nav aria-label="Menu">
        <Link href={`/${lang}/`} aria-current={tab === 'time' ? 'page' : undefined}>{s.navTime}</Link>
        <Link href={`/${lang}/nhan-vat/`} aria-current={tab === 'nhan-vat' ? 'page' : undefined}>{s.navChars}</Link>
        <Link href={`/${lang}/da-vu-tru/`} aria-current={tab === 'da-vu-tru' ? 'page' : undefined}>{s.navMulti}</Link>
      </nav>
      <a className="lang" href={`${process.env.NEXT_PUBLIC_BASE_PATH}${path.replace(/^\/(vi|en)\//, `/${other}/`)}`} hrefLang={other} aria-label={s.switchLabel}>{s.switchLang}</a>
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
