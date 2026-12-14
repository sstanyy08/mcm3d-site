// Runs once a day on Netlify (6:00 AM IST). It reads the MCM3D YouTube channel feed and
// rebuilds the site ONLY when a new public video (not a Short) has appeared,
// so no Netlify credits are spent on days with nothing new.
// Setup: Netlify → Project configuration → Build & deploy → Build hooks → "Add build hook",
// then save its URL as the environment variable BUILD_HOOK_URL.
const CHANNEL_ID = 'UC06GsMw4Gf7D7y7AgJzdmOw';

export default async () => {
  const hook = process.env.BUILD_HOOK_URL;
  if (!hook) return log('BUILD_HOOK_URL is not set; skipping.');
  const site = process.env.URL || 'https://www.mcm3d.co.in';
  try {
    const [feedRes, knownRes] = await Promise.all([
      fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`),
      fetch(`${site}/video-ids.json`),
    ]);
    if (!feedRes.ok || !knownRes.ok) return log(`Check skipped (feed ${feedRes.status}, site ${knownRes.status}).`);
    const known = new Set((await knownRes.json()).ids || []);
    const entries = (await feedRes.text()).split('<entry>').slice(1);
    const fresh = entries
      .filter((e) => !/\/shorts\//.test(e))
      .map((e) => e.match(/<yt:videoId>([^<]+)/)?.[1])
      .filter((id) => id && !known.has(id));
    if (!fresh.length) return log('No new videos today; no rebuild.');
    const res = await fetch(hook, { method: 'POST' });
    return log(`New video(s) ${fresh.join(', ')} found; rebuild triggered (${res.status}).`);
  } catch (err) {
    return log(`Check failed: ${err.message}`);
  }
};

function log(msg) {
  console.log(msg);
  return new Response(msg, { status: 200 });
}

export const config = { schedule: '30 0 * * *' };
