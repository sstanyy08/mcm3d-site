// Gallery order: renders with the new cube logo first, then the red 3D logo, then the original MCM logo.
import logos from '../data/newlogo.json';
const NEW = new Set([...logos.exterior, ...logos.interior]);
const RED = new Set([...logos.exteriorRed, ...logos.interiorRed]);
const DETAIL = new Set(logos.detailShots ?? []); // close-ups go last so full rooms lead
const slug = (src: string) => src.split('/').pop()!.replace(/-(lg|sm)\.webp$/, '');
export const rank = (src: string) => (NEW.has(slug(src)) ? 0 : RED.has(slug(src)) ? 1 : 2);
const order = (src: string) => rank(src) * 2 + (DETAIL.has(slug(src)) ? 1 : 0);
export const byRank = <T extends { src: string }>(a: T[]) => a.map((x, i) => ({ x, i })).sort((p, q) => order(p.x.src) - order(q.x.src) || p.i - q.i).map((p) => p.x);
