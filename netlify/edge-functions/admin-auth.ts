// Password gate for the content manager at /admin.
// The password is NOT stored in the code: set it in Netlify →
// Site configuration → Environment variables → ADMIN_PASSWORD (and optionally ADMIN_USER).
// If ADMIN_PASSWORD is not set, the admin panel stays locked for everyone.
import type { Config, Context } from '@netlify/edge-functions';

const encoder = new TextEncoder();

// compares two strings in constant time so the password can't be guessed by timing
async function same(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', encoder.encode(a)), crypto.subtle.digest('SHA-256', encoder.encode(b))]);
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

const deny = (msg = 'Password required') =>
  new Response(msg, {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="MCM3D admin", charset="UTF-8"', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });

export default async (request: Request, context: Context) => {
  const password = Netlify.env.get('ADMIN_PASSWORD');
  const user = Netlify.env.get('ADMIN_USER') ?? 'mcm3d';
  if (!password) return new Response('Admin panel is locked. Set ADMIN_PASSWORD in Netlify to open it.', { status: 403 });

  const header = request.headers.get('authorization') ?? '';
  if (!header.startsWith('Basic ')) return deny();
  let decoded = '';
  try { decoded = atob(header.slice(6)); } catch { return deny(); }
  const i = decoded.indexOf(':');
  const okUser = await same(decoded.slice(0, i), user);
  const okPass = await same(decoded.slice(i + 1), password);
  if (!(okUser && okPass)) return deny('Incorrect username or password');

  const res = await context.next();
  res.headers.set('Cache-Control', 'no-store');
  res.headers.set('X-Robots-Tag', 'noindex');
  return res;
};

export const config: Config = { path: ['/admin', '/admin/*'] };
