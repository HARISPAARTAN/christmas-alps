import type { Activity, DayInfo, Lookup, Stop, TripDetails } from './types';

export const FARM_Q = 'Waltrigen, 3463 Häusernmoos im Emmental, Switzerland';
export const PLACE_LL: Record<string, string> = {
  [FARM_Q]: '47.08314,7.75149',
  'EuroAirport Basel-Mulhouse-Freiburg': '47.60324,7.52435',
};
const enc = encodeURIComponent;

export interface RouteLink {
  label: string;
  url: string;
}

export const placeUrl = (q: string): string => `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;

function decodeOrNull(s: string): string | null {
  try {
    return decodeURIComponent(s.replace(/\+/g, ' '));
  } catch {
    return null;
  }
}

export function parseMapsLink(link: string): string | null {
  const at = /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(link);
  if (at) return `${at[1]},${at[2]}`;
  const q = /[?&](?:q|query)=([^&#]+)/.exec(link);
  if (q) return decodeOrNull(q[1]);
  const place = /\/place\/([^/@?#]+)/.exec(link);
  if (place) return decodeOrNull(place[1]);
  return null;
}

export function waypoint(a: Activity): string {
  if (a.own) return (a.link && parseMapsLink(a.link)) || a.name;
  if (a.lat != null && a.lon != null) return `${a.lat},${a.lon}`;
  return a.q;
}

export const actMapsUrl = (a: Activity): string =>
  !a.own ? placeUrl(a.q) : a.link && /^https?:\/\//i.test(a.link) ? a.link : placeUrl(waypoint(a));

export function endpoints(day: DayInfo, details: TripDetails): { from: string; to: string } {
  const farm = details.farmAddress.trim();
  return {
    from: day.startsAtFarm && farm ? farm : (PLACE_LL[day.fromQ] ?? day.fromQ),
    to: day.endsAtFarm && farm ? farm : (PLACE_LL[day.toQ] ?? day.toQ),
  };
}

export function dayPoints(day: DayInfo, stops: Stop[], lookup: Lookup, details: TripDetails): string[] {
  const { from, to } = endpoints(day, details);
  const mids = stops
    .filter((s, i) => i === 0 || !s.walk)
    .map((s) => lookup(s.act))
    .filter((a): a is Activity => !!a)
    .map(waypoint);
  const pts = [from, ...mids, to];
  return pts.filter((p, i) => i === 0 || p !== pts[i - 1]);
}

export function routeLinks(points: string[]): RouteLink[] {
  if (points.length < 2) return [];
  const segs: string[][] = [];
  let i = 0;
  while (i < points.length - 1) {
    const seg = points.slice(i, i + 11);
    segs.push(seg);
    i += seg.length - 1;
  }
  return segs.map((seg, k) => ({
    label: segs.length > 1 ? `Route part ${k + 1} of ${segs.length}` : 'Open route in Google Maps',
    url:
      `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${enc(seg[0])}&destination=${enc(seg[seg.length - 1])}` +
      (seg.length > 2 ? `&waypoints=${seg.slice(1, -1).map(enc).join('%7C')}` : ''),
  }));
}
