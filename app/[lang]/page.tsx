import Timeline, { type TimelineTitle } from '@/components/Timeline';
import { asLang } from '@/lib/db';
import { site } from '@/lib/site';

export default async function Page({ params }: PageProps<'/[lang]'>) {
  const lang = asLang((await params).lang), { db, groups } = site(lang);
  // Only the fields the timeline needs go to the browser
  const titles: TimelineTitle[] = db.titles.map(({ id, title, group, universe, status, release, order, setIn, phase, saga }) =>
    ({ id, title, group, universe, status, release, order, setIn: setIn ?? null, phase: phase ?? null, saga: saga ?? null, poster: db.images.titles[id]?.src ?? null }));
  const uniNames = Object.fromEntries(db.universes.map((u) => [u.id, u.name]));
  return <Timeline lang={lang} titles={titles} uniNames={uniNames} groups={groups} />;
}
