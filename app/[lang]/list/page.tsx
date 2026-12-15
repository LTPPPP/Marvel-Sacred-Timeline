import type { Metadata } from 'next';
import Link from 'next/link';
import Listing from '@/components/Listing';
import { asLang } from '@/lib/db';
import { site } from '@/lib/site';
import { t, fmtDate } from '@/lib/strings';
import { href } from '@/lib/view';

export async function generateMetadata({ params }: PageProps<'/[lang]/list'>): Promise<Metadata> { return { title: t((await params).lang).asList }; }

export default async function Page({ params }: PageProps<'/[lang]/list'>) {
  const lang = asLang((await params).lang), s = t(lang), { db } = site(lang);
  const items = db.titles.map((x) => ({
    id: x.id, order: x.order, release: x.release,
    node: <>{db.images.titles[x.id] ? <img className="poster" src={db.images.titles[x.id].src} alt="" loading="lazy" decoding="async" /> : <i />}
      <div><Link href={href(lang, 'film', x.id)}>{x.title}</Link><br /><small>{s.listMeta(s.type[x.type], fmtDate(lang, x.release), x.setIn ?? s.unclear)}</small></div></>,
  }));
  return <div className="wrap read"><h1>{s.listTitle(db.titles.length)}</h1><Listing lang={lang} items={items} /></div>;
}
