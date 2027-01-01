import type { Metadata } from 'next';
import Listing, { type ListItem } from '@/components/Listing';
import { asLang } from '@/lib/db';
import { site } from '@/lib/site';
import { t } from '@/lib/strings';

export async function generateMetadata({ params }: PageProps<'/[lang]/list'>): Promise<Metadata> { return { title: t((await params).lang).asList }; }

export default async function Page({ params }: PageProps<'/[lang]/list'>) {
  const lang = asLang((await params).lang), s = t(lang), { db, groups, color } = site(lang);
  const items: ListItem[] = db.titles.map((x) => ({
    id: x.id, title: x.title, type: x.type, group: x.group, color: color(x.group), order: x.order, release: x.release, status: x.status,
    phase: x.phase ?? null, setIn: x.setIn ?? null, scenes: x.credits?.filter((c) => c.when !== 'note').length ?? 0, poster: db.images.titles[x.id]?.src ?? null,
  }));
  return <div className="wrap"><h1>{s.listTitle(db.titles.length)}</h1><Listing lang={lang} items={items} groups={groups} /></div>;
}
