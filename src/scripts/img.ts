// Images uploaded through the admin panel land in /uploads at full size.
// On Netlify we resize them on the fly with the Netlify Image CDN; elsewhere we use the file as-is.
export function img(src: string, width = 1600): string {
  if (!src) return src;
  if (src.startsWith('/uploads/') && import.meta.env.PROD && process.env.NETLIFY) {
    return `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&q=78`;
  }
  return src;
}
