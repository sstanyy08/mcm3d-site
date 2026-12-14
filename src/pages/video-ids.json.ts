// Lists every YouTube video id the live site already knows about (including hidden ones).
// The daily check compares the channel feed against this list and rebuilds only when something is new.
import type { APIRoute } from 'astro';
import data from '../data/videos.json';
import { getVideos } from '../scripts/videos';

export const GET: APIRoute = async () => {
  const ids = new Set<string>((data.videos as { id: string }[]).map((v) => v.id));
  for (const v of await getVideos()) ids.add(v.id);
  return new Response(JSON.stringify({ ids: [...ids] }), { headers: { 'Content-Type': 'application/json' } });
};
