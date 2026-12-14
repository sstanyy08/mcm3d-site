// Walkthrough videos = the saved list in src/data/videos.json
// + anything new on the YouTube channel (read from its public feed at build time).
// A daily check (netlify/functions/daily-rebuild.mjs) rebuilds the site when a new public video appears.
import data from '../data/videos.json';

export type Video = { id: string; title: string; date: string; seconds?: number; project?: string; hidden?: boolean; auto?: boolean };

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// "Raunaq Avinya - Visualized by MCM3D | 3D Architectural ..." → "Raunaq Avinya — 3D Walkthrough"
export function cleanTitle(t: string): string {
  let s = decode(t).split('|')[0];
  s = s.replace(/\s*[-–—]?\s*(visuali[sz]ed|by)\s+(by\s+)?mcm\s?3d.*$/i, '').replace(/\s+by\s+mcm\s?3d.*$/i, '').trim();
  if (!/walkthrough|showreel|teaser/i.test(s)) s += ' — 3D Walkthrough';
  return s;
}

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();

let cache: Video[] | null = null;

async function fromFeed(channelId: string): Promise<Video[]> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const xml = await res.text();
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, e]) => {
      const id = e.match(/<yt:videoId>([^<]+)/)?.[1];
      const title = e.match(/<title>([^<]+)/)?.[1] ?? '';
      const date = (e.match(/<published>([^<]+)/)?.[1] ?? '').slice(0, 10);
      const link = e.match(/<link[^>]+href="([^"]+)"/)?.[1] ?? '';
      if (!id || link.includes('/shorts/')) return []; // skip Shorts
      return [{ id, title: cleanTitle(title), date, auto: true }];
    });
  } catch (err) {
    console.warn('[videos] YouTube feed unavailable, using saved list only:', (err as Error).message);
    return [];
  }
}

export async function getVideos(projectTitles: { id: string; title: string }[] = []): Promise<Video[]> {
  if (cache) return cache;
  const saved = data.videos as Video[];
  const known = new Set(saved.map((v) => v.id));
  const fresh = (await fromFeed(data.channelId)).filter((v) => !known.has(v.id));
  // auto-link a new video to a project when the project name appears in its title
  const byLength = [...projectTitles].sort((a, b) => b.title.length - a.title.length);
  for (const v of fresh) {
    const t = norm(v.title);
    v.project = byLength.find((p) => t.includes(norm(p.title)))?.id ?? '';
  }
  cache = [...fresh, ...saved].filter((v) => !v.hidden).sort((a, b) => b.date.localeCompare(a.date));
  return cache;
}

export const iso = (sec?: number) => (sec ? `PT${Math.floor(sec / 60)}M${sec % 60}S` : undefined);

export function videoSchema(v: Video, description?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `${v.title} | MCM3D`,
    description: description || `${v.title}: 3D architectural walkthrough animation by MCM3D Archviz Studio, Chennai.`,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    uploadDate: v.date,
    ...(v.seconds ? { duration: iso(v.seconds) } : {}),
  };
}
