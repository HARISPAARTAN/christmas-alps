import type { DayInfo, DayPlan, Lookup } from './types';
import { fmt } from './time';
import { parseMapsLink, waypoint } from './maps';

export interface KmlPin {
  name: string;
  time: string;
  lat?: number;
  lon?: number;
  address: string;
}

export interface KmlDay {
  n: number;
  date: string;
  title: string;
  pins: KmlPin[];
}

export const DAY_COLORS = ['#B4232C', '#1F4E86', '#23663A', '#7A4A00', '#4D3B8C'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function kmlColor(hex: string): string {
  const h = hex.replace('#', '').toLowerCase();
  return `ff${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}`;
}

export function kmlDays(days: DayInfo[], plans: Record<number, DayPlan>, lookup: Lookup): KmlDay[] {
  return days.map((d) => ({
    n: d.n,
    date: d.date,
    title: d.title,
    pins: (plans[d.n]?.stops ?? []).flatMap((s): KmlPin[] => {
      const a = lookup(s.act);
      if (!a) return [];
      let lat = a.lat;
      let lon = a.lon;
      if ((lat == null || lon == null) && a.own && a.link) {
        const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(parseMapsLink(a.link) ?? '');
        if (m) {
          lat = Number(m[1]);
          lon = Number(m[2]);
        }
      }
      return [{ name: a.name, time: fmt(s.t), lat, lon, address: waypoint(a) }];
    }),
  }));
}

export function buildKml(docName: string, days: KmlDay[]): string {
  const styles = days
    .map((d) => {
      const color = kmlColor(DAY_COLORS[(d.n - 1) % DAY_COLORS.length]);
      return `<Style id="day${d.n}"><IconStyle><color>${color}</color><Icon><href>https://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon></IconStyle></Style>`;
    })
    .join('');
  const folders = days
    .map((d) => {
      const marks = d.pins
        .map((p) => {
          const where = p.lat != null && p.lon != null
            ? `<Point><coordinates>${p.lon},${p.lat},0</coordinates></Point>`
            : `<address>${esc(p.address)}</address>`;
          return `<Placemark><name>${esc(`${p.time} ${p.name}`)}</name><description>${esc(`Day ${d.n} · ${d.date} · ${p.time}`)}</description><styleUrl>#day${d.n}</styleUrl>${where}</Placemark>`;
        })
        .join('');
      return `<Folder><name>${esc(`Day ${d.n} · ${d.date} · ${d.title}`)}</name>${marks}</Folder>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(docName)}</name>${styles}${folders}</Document></kml>\n`;
}
