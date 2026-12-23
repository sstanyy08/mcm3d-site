// Interior renders and floor plans shown on the Portfolio, Home and service pages.
// Edited in the admin panel under "Portfolio gallery" (saved in gallery.json).
import data from './gallery.json';
import { img } from '../scripts/img';

type Raw = { cat: string; label?: string; src: string; thumb?: string; width?: number; height?: number; alt?: string };
export type GalleryImage = { cat: 'interior' | 'plans'; label: string; src: string; thumb: string; width: number; height: number; alt: string };

// Images uploaded through the admin panel have no saved size, so read it from the file at build time.
async function size(src: string): Promise<{ width: number; height: number }> {
  try {
    const { default: sharp } = await import('sharp');
    const m = await sharp(`public${decodeURI(src)}`).metadata();
    if (m.width && m.height) return { width: m.width, height: m.height };
  } catch {}
  return { width: 1600, height: 1200 };
}

const raw = ((data as { images?: Raw[] }).images ?? []).filter((g) => g && g.src);
const gallery: GalleryImage[] = await Promise.all(
  raw.map(async (g) => {
    const dims = g.width && g.height ? { width: g.width, height: g.height } : await size(g.src);
    const cat = String(g.cat).toLowerCase().startsWith('plan') ? 'plans' : 'interior';
    const label = g.label || (cat === 'plans' ? 'Floor plan' : 'Interior');
    return {
      cat,
      label,
      src: img(g.src, 2000),
      thumb: g.thumb || img(g.src, 900),
      ...dims,
      alt: g.alt || `${label} ${cat === 'plans' ? '3D floor plan' : '3D interior render'} by MCM3D`,
    };
  }),
);
export default gallery;
