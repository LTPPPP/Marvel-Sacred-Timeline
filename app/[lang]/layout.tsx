import '../globals.css';
import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import { LANGS } from '@/lib/db';
import { t } from '@/lib/strings';
import { href } from '@/lib/view';

export const dynamicParams = false;
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params, s = t(lang);
  return { title: { default: s.site, template: `%s | ${s.site}` }, description: s.description, alternates: { languages: { vi: '/vi/', en: '/en/' } } };
}

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params, s = t(lang);
  return (
    <html lang={lang}>
      <head>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&family=Big+Shoulders+Display:wght@800&display=swap" />
      </head>
      <body>
        <Link className="skip" href={href(lang, 'list')}>{s.skip}</Link>
        <Header lang={lang} />
        <main id="main" tabIndex={-1}>{children}</main>
        <footer>{s.footer}</footer>
      </body>
    </html>
  );
}
