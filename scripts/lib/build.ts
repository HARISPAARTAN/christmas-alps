import type { Activity, DayInfo, Photo, TripData, Version, VersionStop } from '../../src/model/types';
import { parseClock } from '../../src/model/time';
import { versionBack, versionLeave, winterDrive } from '../../src/model/plan';
import { pairKey, type GeoCache, type LatLon } from './geo';
import { mergeActivities } from './merge';
import type { Day1Version, Overrides } from './overrides';
import type { RawPanel } from './raw';
import type { Sources } from './sources';
import { panelStops, type VersionMap } from './versions';

export const PHOTOS_PATH = 'data-src/cache/photos.json';
export type PhotoCredits = Record<string, Photo>;

export function withGeo(acts: Activity[], cache: GeoCache): Activity[] {
  return acts.map((a) => {
    if (a.lat != null && a.lon != null) return a;
    const hit = cache[a.q];
    return hit ? { ...a, lat: hit.lat, lon: hit.lon } : a;
  });
}

export const withPhoto = (acts: Activity[], credits: PhotoCredits): Activity[] =>
  acts.map((a) => (credits[a.id] ? { ...a, photo: credits[a.id] } : a));

export interface VersionInput {
  ov: Pick<Overrides, 'days' | 'franceAreas' | 'day1Versions' | 'extraVersions' | 'known'>;
  panels: RawPanel[];
  vm: VersionMap;
  acts: Map<string, Activity>;
  place: (q: string) => LatLon | null;
  driveMin: (from: LatLon, to: LatLon) => number;
}

export function buildVersions(x: VersionInput): Version[] {
  const france = new Set(x.ov.franceAreas);
  const stopAt = (name: string, id: string): { p: LatLon; fr: boolean } => {
    const a = x.acts.get(id);
    if (!a) throw new Error(`${name}: unknown activity ${id}`);
    if (a.lat == null || a.lon == null) throw new Error(`${name}: no coordinates for ${id}`);
    return { p: { lat: a.lat, lon: a.lon }, fr: france.has(a.area) };
  };
  const placeAt = (name: string, q: string): LatLon => {
    const p = x.place(q);
    if (!p) throw new Error(`${name}: no coordinates for "${q}"`);
    return p;
  };
  const make = (
    day: number, id: string, label: string, title: string, desc: string, stops: VersionStop[],
    fixed: { leave?: number; back?: number; after?: string },
  ): Version => {
    const name = `Version ${day}/${id}`;
    if (!stops.length) throw new Error(`${name}: no stops`);
    const info = x.ov.days[day - 1];
    const first = stops[0];
    const last = stops.reduce((m, s) => (s[1] + s[2] > m[1] + m[2] ? s : m));
    let leave = fixed.leave;
    if (leave == null) {
      const f = stopAt(name, first[0]);
      leave = versionLeave(first[1], x.driveMin(placeAt(name, info.fromQ), f.p), f.fr);
    }
    let back = fixed.back;
    if (back == null) {
      const l = stopAt(name, last[0]);
      back = versionBack(last[1] + last[2], x.driveMin(l.p, placeAt(name, info.toQ)), l.fr);
    }
    for (const [act] of stops) stopAt(name, act);
    const known = x.ov.known[`${day}/${id}`];
    return { id, day, label, title, desc, leave, back, ...(fixed.after ? { after: fixed.after } : {}), stops, ...(known ? { known } : {}) };
  };

  const ownStops = (v: Day1Version): VersionStop[] => v.stops.map(([a, t, d, w]) => [a, parseClock(t), d, w]);
  const out: Version[] = x.ov.day1Versions.map((v) => make(1, v.id, v.label, v.title, v.desc, ownStops(v), { leave: 660 }));
  for (const v of x.ov.extraVersions ?? []) out.push(make(v.day, v.id, v.label, v.title, v.desc, ownStops(v), { after: v.after }));
  for (const p of x.panels) {
    const e = x.vm[p.id];
    if (!e) throw new Error(`${p.id}: missing from data-src/version-map.json`);
    const { stops, basel } = panelStops(p, e, (id) => x.acts.get(id)?.dur ?? 60);
    if (e.day === 5 && basel == null) throw new Error(`${p.id}: no Basel arrival time on the page`);
    out.push(make(e.day, e.id, e.label, e.title, e.desc, stops, { back: e.day === 5 ? basel : undefined, after: e.after }));
  }
  return out.sort((a, b) => a.day - b.day || a.id.localeCompare(b.id));
}

export function buildTrip(src: Sources, geo: GeoCache, drive: Record<string, number>, credits: PhotoCredits): TripData {
  const acts = withPhoto(withGeo(mergeActivities(src.ex, src.ov, src.en), geo), credits);
  const driveMin = (a: LatLon, b: LatLon): number => {
    const s = drive[pairKey(a, b)];
    if (s == null) throw new Error('A drive time is missing: run npm run data:drive');
    return winterDrive(s);
  };
  const versions = buildVersions({
    ov: src.ov, panels: src.ex.panels, vm: src.vm, acts: new Map(acts.map((a) => [a.id, a])),
    place: (q) => geo[q] ?? null, driveMin,
  });
  const days: DayInfo[] = src.ov.days.map((d) => ({ ...d, sunset: parseClock(d.sunset) }));
  return { areas: src.ov.areas, acts, days, versions, checks: src.ov.checks, checkedOn: src.ov.checkedOn };
}
