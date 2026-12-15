import Link from 'next/link';
import Listing from '../../../components/Listing.jsx';
import { site } from '../../../lib/site.mjs';
import { t, fmtDate } from '../../../lib/i18n.js';

export async function generateMetadata({ params }) { return { title: t((await params).lang).asList }; }
export default async function Page({ params }) {
  const { lang } = await params, s = t(lang), { db } = site(lang);
  const items = db.titles.map((x) => ({
    id: x.id, order: x.order, release: x.release,
    node: <>{db.images.titles[x.id] ? <img className="poster" src={db.images.titles[x.id].src} alt="" loading="lazy" decoding="async" /> : <i />}
      <div><Link href={`/${lang}/phim/${x.id}/`}>{x.title}</Link><br /><small>{s.listMeta(s.type[x.type], fmtDate(lang, x.release), x.setIn ?? s.unclear)}</small></div></>,
  }));
  return <div className="wrap read"><h1>{s.listTitle(db.titles.length)}</h1><Listing items={items} s={{ sortLabel: s.sortLabel, sortStory: s.sortStory, sortReleasePlain: s.sortReleasePlain }} /></div>;
}
