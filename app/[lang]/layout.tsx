import '../globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import MusicPlayer from '@/components/MusicPlayer';
import { asLang, getDb, LANGS } from '@/lib/db';
import { t } from '@/lib/strings';
import { href } from '@/lib/view';

// Posters that flicker by in the page transition, like the comic pages of the Marvel Studios intro
const REEL = ['iron-man', 'captain-america-the-first-avenger', 'thor', 'the-avengers', 'guardians-of-the-galaxy', 'doctor-strange', 'black-panther', 'avengers-endgame'];

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params, s = t(lang);
  return { title: { default: s.site, template: `%s | ${s.site}` }, description: s.description, alternates: { languages: { vi: '/vi/', en: '/en/' } } };
}

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params, s = t(lang), posters = getDb(asLang(lang)).images.titles;
  const reel = REEL.map((id, i) => posters[id] ? `--r${i + 1}:url("${posters[id].src}")` : '').join(';');
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <style>{`:root{${reel}}`}</style>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&family=Big+Shoulders+Display:wght@800&display=swap" />
      </head>
      <body>
        <Link className="skip" href={href(lang, 'list')}>{s.skip}</Link>
        <Header lang={lang} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer>
          <p>{s.footer}</p>
          <p>© 2026 LTPPPP · {s.copyright}: MIT. {s.rights}</p>
          <p><a href="https://github.com/LTPPPP" rel="noopener" target="_blank"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.34c-2.23.48-2.7-1.07-2.7-1.07-.36-.93-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.8.06 1.23.83 1.23.83.71 1.23 1.87.87 2.33.66.07-.52.28-.87.5-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.28.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.2c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" /></svg> {s.contact}: @LTPPPP</a></p>
        </footer>
        <MusicPlayer lang={lang} />
      </body>
    </html>
  );
}
