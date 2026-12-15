// Site footer: brand and tagline, page links, contact, then a bar with copyright, licence and credits
import Link from 'next/link';
import { t } from '@/lib/strings';
import { href } from '@/lib/view';

const GITHUB = 'https://github.com/LTPPPP';

export default function Footer({ lang }: { lang: string }) {
  const s = t(lang);
  return (
    <footer className="site-foot">
      <div className="foot-top">
        <div className="foot-brand">
          <Link className="brand" href={href(lang)}>{s.site}</Link>
          <p>{s.footTag}</p>
          <small>{s.footData}</small>
        </div>
        <nav aria-label={s.footExplore}>
          <h2>{s.footExplore}</h2>
          <Link href={href(lang)}>{s.navTime}</Link>
          <Link href={href(lang, 'characters')}>{s.navChars}</Link>
          <Link href={href(lang, 'multiverse')}>{s.navMulti}</Link>
          <Link href={href(lang, 'list')}>{s.asList}</Link>
        </nav>
        <div>
          <h2>{s.footContact}</h2>
          <a className="gh" href={GITHUB} rel="noopener" target="_blank">
            <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" /></svg>
            <span><b>@LTPPPP</b><small>{s.footGithub}</small></span>
          </a>
        </div>
      </div>
      <div className="foot-bar">
        <p>© 2026 LTPPPP · {s.footLicense}</p>
        <p>{s.footNotice}</p>
        <p>{s.footCredits}</p>
      </div>
    </footer>
  );
}
