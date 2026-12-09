export interface LatLon {
  lat: number;
  lon: number;
}

export type GeoHit = LatLon & { label: string };
export type GeoCache = Record<string, GeoHit | null>;

export const GEO_PATH = 'data-src/cache/geo.json';
export const DRIVE_PATH = 'data-src/cache/drive.json';

const rad = (d: number) => (d * Math.PI) / 180;

export function km(a: LatLon, b: LatLon): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const centre = (ps: LatLon[]): LatLon => ({ lat: median(ps.map((p) => p.lat)), lon: median(ps.map((p) => p.lon)) });

const f5 = (n: number) => n.toFixed(5);
export const pairKey = (a: LatLon, b: LatLon): string => `${f5(a.lat)},${f5(a.lon)};${f5(b.lat)},${f5(b.lon)}`;
