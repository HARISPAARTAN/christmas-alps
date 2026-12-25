import type { Activity, DayInfo, Lookup, Min, Stop, TripData, Version } from './types';
import { endOf } from './time';
import { dayWarnings, stopWarnings } from './warnings';

export const STALE_WORDS = ['Oberbalm', 'Bruchsal', 'Airbnb'];
export const VERSION_COUNTS = [7, 4, 3, 5, 12];

export function versionWarnings(v: Version, day: DayInfo, lookup: Lookup): string[] {
  const out: string[] = [];
  let prevEnd: Min | null = null;
  for (const [act, t, dur, walk] of v.stops) {
    const st: Stop = { uid: act, act, t, dur, walk: walk === 1 };
    out.push(...stopWarnings(lookup(act), st, day, prevEnd));
    prevEnd = endOf(st);
  }
  return [...out, ...dayWarnings(day.n, v.leave, v.back)];
}

export function checkTrip(trip: TripData, counts: number[] = VERSION_COUNTS): string[] {
  const p: string[] = [];
  const areas = new Set(trip.areas.map((a) => a.id));
  const seen = new Set<string>();
  for (const a of trip.acts) {
    if (seen.has(a.id)) p.push(`Activity ${a.id} appears twice`);
    seen.add(a.id);
    if (!areas.has(a.area)) p.push(`Activity ${a.id} is in unknown area ${a.area}`);
    if (!a.q.trim() && (a.lat == null || a.lon == null)) p.push(`Activity ${a.id} has no Maps search name or coordinates`);
    if (a.photo && !(a.photo.author.trim() && a.photo.licence.trim() && a.photo.page.trim())) {
      p.push(`Activity ${a.id} has a photo without a full credit`);
    }
  }
  if (trip.days.map((d) => d.n).join() !== '1,2,3,4,5') p.push('The days must be numbered 1 to 5');
  counts.forEach((want, i) => {
    const got = trip.versions.filter((v) => v.day === i + 1).length;
    if (got !== want) p.push(`Day ${i + 1} has ${got} versions, expected ${want}`);
  });
  const byId = new Map(trip.acts.map((a) => [a.id, a]));
  const lookup = (id: string): Activity | undefined => byId.get(id);
  for (const v of trip.versions) {
    const name = `Day ${v.day} ${v.id}`;
    const day = trip.days.find((d) => d.n === v.day);
    if (!day) {
      p.push(`${name}: no such day`);
      continue;
    }
    for (const [act] of v.stops) if (!byId.has(act)) p.push(`${name}: unknown activity ${act}`);
    if (v.day === 5 && !['v1', 'v2', 'v3'].includes(v.after ?? '')) p.push(`${name}: doesn’t say which Day 4 version it follows`);
    const known = new Set(v.known ?? []);
    for (const w of versionWarnings(v, day, lookup)) if (!known.has(w)) p.push(`${name}: unexpected warning "${w}"`);
  }
  return p;
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const wordRe = (w: string): RegExp => new RegExp(`(?<![\\p{L}\\p{N}])${escRe(w.trim())}(?![\\p{L}\\p{N}])`, 'iu');

export interface WordHit {
  index: number;
  path: string;
}

export function wordHits(value: unknown, words: string[]): WordHit[] {
  const res = words.map((w) => (w.trim() ? wordRe(w) : null));
  const out: WordHit[] = [];
  const walk = (v: unknown, path: string): void => {
    if (typeof v === 'string') res.forEach((re, index) => { if (re?.test(v)) out.push({ index, path }); });
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(value, '');
  return out;
}
