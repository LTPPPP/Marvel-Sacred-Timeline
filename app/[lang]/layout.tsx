import '../globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import MusicPlayer from '@/components/MusicPlayer';
import Footer from '@/components/Footer';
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
        <Footer lang={lang} />
        <MusicPlayer lang={lang} />
      </body>
    </html>
  );
}
