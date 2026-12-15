import Timeline from '../../components/Timeline.jsx';
import { site } from '../../lib/site.mjs';

export default async function Page({ params }) {
  const { lang } = await params, { db, groups } = site(lang);
  // Chỉ gửi xuống trình duyệt những trường dòng thời gian cần
  const titles = db.titles.map(({ id, title, group, universe, status, release, order, setIn, phase, saga }) =>
    ({ id, title, group, universe, status, release, order, setIn: setIn ?? null, phase: phase ?? null, saga: saga ?? null, poster: db.images.titles[id]?.src ?? null }));
  const uniNames = Object.fromEntries(db.universes.map((u) => [u.id, u.name]));
  return <Timeline lang={lang} titles={titles} uniNames={uniNames} groups={groups} />;
}
