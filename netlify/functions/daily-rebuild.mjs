// Runs once a day on Netlify. It triggers a fresh build of the site, and the build
// reads the MCM3D YouTube channel feed, so newly published public videos appear automatically.
// Setup: Netlify → Site configuration → Build & deploy → Build hooks → "Add build hook",
// then save its URL as the environment variable BUILD_HOOK_URL.
export default async () => {
  const hook = process.env.BUILD_HOOK_URL;
  if (!hook) {
    console.log('BUILD_HOOK_URL is not set; skipping daily rebuild.');
    return new Response('missing BUILD_HOOK_URL', { status: 200 });
  }
  const res = await fetch(hook, { method: 'POST' });
  console.log('Daily rebuild triggered:', res.status);
  return new Response('ok');
};

export const config = { schedule: '30 0 * * *' }; // 00:30 UTC = 6:00 AM IST
