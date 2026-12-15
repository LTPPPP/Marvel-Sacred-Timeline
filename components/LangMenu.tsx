'use client';
// Language picker: a flag button that opens a small menu. Each language is its own root layout, so links load a full page.
import { useEffect, useRef } from 'react';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
// Flags as inline SVG: emoji flags show as plain letters on Windows
const FLAGS = {
  vi: <svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#da251d" /><path d="M15 4.2l1.5 4.6h4.9l-3.9 2.9 1.5 4.6-4-2.9-4 2.9 1.5-4.6-3.9-2.9h4.9z" fill="#ff0" /></svg>,
  en: <svg viewBox="0 0 60 30" aria-hidden="true"><clipPath id="uk"><path d="M30 15h30v15zv15H0zH0V0zV0h30z" /></clipPath><path d="M0 0v30h60V0z" fill="#012169" /><path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" /><path d="M0 0l60 30m0-30L0 30" clipPath="url(#uk)" stroke="#C8102E" strokeWidth="4" /><path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" /><path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" /></svg>,
};
// Each language is named in its own language
const NAMES = { vi: 'Tiếng Việt', en: 'English' };
type Lang = keyof typeof NAMES;

export default function LangMenu({ lang, path, label }: { lang: string; path: string; label: string }) {
  const menu = useRef<HTMLDetailsElement>(null), cur = (lang in NAMES ? lang : 'vi') as Lang;
  useEffect(() => {
    const close = (e: Event) => {
      const d = menu.current;
      if (d?.open && (e.type === 'keydown' ? (e as KeyboardEvent).key === 'Escape' : !d.contains(e.target as Node))) d.open = false;
    };
    document.addEventListener('click', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, []);
  return (
    <details className="lang" ref={menu}>
      <summary aria-label={label}>{FLAGS[cur]}<span>{NAMES[cur]}</span></summary>
      <ul>
        {(Object.keys(NAMES) as Lang[]).map((l) => (
          <li key={l}><a href={`${BASE}${path.replace(/^\/(vi|en)\//, `/${l}/`)}`} hrefLang={l} lang={l} aria-current={l === cur ? 'true' : undefined}>{FLAGS[l]}{NAMES[l]}</a></li>
        ))}
      </ul>
    </details>
  );
}
