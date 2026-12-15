// Polite Wikipedia API client shared by the image scripts: batches of 50 titles, waits on 429 and Retry-After.
export const WIKI = 'https://en.wikipedia.org/wiki/';
const UA = { 'user-agent': 'marvel-timeline-build/1.0' };

export interface WikiPage {
  title: string; index?: number; pageimage?: string; description?: string; extract?: string;
  thumbnail?: { source: string }; imageinfo?: { extmetadata?: Record<string, { value: string }> }[];
}

export async function fetchPolite(url: string, init: RequestInit = {}, gap = 2000): Promise<Response | null> {
  let res: Response | null = null;
  for (let tries = 0; tries < 5; tries++) {
    await new Promise((r) => setTimeout(r, tries ? 1000 * Math.max(Number(res?.headers.get('retry-after')) || 0, 10 * tries) : gap));
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(60000), headers: UA }).catch((e: Error) => (console.error('request failed:', e.message), null));
    if (res?.status === 429) console.error('429, waiting', res.headers.get('retry-after'));
    if (res && res.status !== 429) break;
  }
  return res;
}

// Query pages by title; follows redirects and returns a map from the name asked to the page found.
export async function api(names: string[], params: Record<string, string>): Promise<Map<string, WikiPage>> {
  const out = new Map<string, WikiPage>();
  for (let i = 0; i < names.length; i += 50) {
    const batch = names.slice(i, i + 50);
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: batch.join('|'), ...params });
    const long = String(q).length > 1800; // long URLs go as POST
    const res = await fetchPolite(`https://en.wikipedia.org/w/api.php${long ? '' : `?${q}`}`, long ? { method: 'POST', body: q } : {});
    if (!res?.ok) throw new Error(`Wikipedia returned ${res?.status ?? 'a connection error'}`);
    const { query } = (await res.json()) as { query: { pages: WikiPage[]; normalized?: { from: string; to: string }[]; redirects?: { from: string; to: string }[] } };
    const hop = new Map([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r) => [r.from, r.to]));
    const pages = new Map(query.pages.map((p) => [p.title, p]));
    for (const n of batch) {
      let t = n;
      for (let k = 0; k < 3 && hop.has(t); k++) t = hop.get(t)!;
      if (pages.has(t)) out.set(n, pages.get(t)!);
    }
  }
  return out;
}

// Free-form query (search generators and the like); returns the pages list.
export async function query(params: Record<string, string>): Promise<WikiPage[]> {
  const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params });
  const res = await fetchPolite(`https://en.wikipedia.org/w/api.php?${q}`, {}, 1500);
  if (!res?.ok) throw new Error(`Wikipedia returned ${res?.status ?? 'a connection error'}`);
  return ((await res.json()) as { query?: { pages?: WikiPage[] } }).query?.pages ?? [];
}

export const clean = (u: string) => u.split('?')[0];
export const pageUrl = (title: string) => WIKI + encodeURIComponent(title.replace(/ /g, '_'));
