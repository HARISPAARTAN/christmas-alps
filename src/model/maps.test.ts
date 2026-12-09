import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, Stop, TripDetails, Version } from './types';
import { actMapsUrl, dayPoints, FARM_Q, parseMapsLink, PLACE_LL, placeUrl, routeLinks, waypoint } from './maps';
import { fromVersion } from './plan';
import trip from '../data/trip.json';

const base: Activity = {
  id: 'a', area: 'x', type: 'town', name: 'A', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: 'A, Town',
};
const acts: Record<string, Activity> = {
  a: base,
  b: { ...base, id: 'b', q: 'Grossmünster, Zürich' },
  c: { ...base, id: 'c', q: 'C, Town' },
  coords: { ...base, id: 'coords', useCoords: true, lat: 46.62, lon: 8.03, q: 'Somewhere' },
  builtin: { ...base, id: 'builtin', lat: 47.05, lon: 8.31, q: 'Löwendenkmal, Luzern' },
};
const lookup = (id: string): Activity | undefined => acts[id];
const day: DayInfo = {
  n: 2, wd: 'Wed', dd: '23', date: 'Wed 23 Dec', title: 'T', from: 'Farm', fromQ: FARM_Q, to: 'Farm', toQ: FARM_Q,
  startsAtFarm: true, endsAtFarm: true, sunset: 1001, area: 'luz', checks: [],
};
const noDetails: TripDetails = { farmAddress: '', noPassName: '', bookingNotes: '' };
const st = (act: string, walk = false): Stop => ({ uid: act, act, t: 600, dur: 60, walk });

describe('placeUrl', () => {
  it('builds a Maps search link', () => {
    expect(placeUrl('Zytglogge, Bern')).toBe('https://www.google.com/maps/search/?api=1&query=Zytglogge%2C%20Bern');
  });
});

describe('parseMapsLink', () => {
  it('reads coordinates from a full Maps link', () => {
    expect(parseMapsLink('https://www.google.com/maps/place/Chalet+du+Lac/@46.6863,7.8632,17z')).toBe('46.6863,7.8632');
  });
  it('reads a query or a place name', () => {
    expect(parseMapsLink('https://www.google.com/maps/search/?api=1&query=Chalet+du+Lac')).toBe('Chalet du Lac');
    expect(parseMapsLink('https://www.google.com/maps/place/Chalet+du+Lac/data=x')).toBe('Chalet du Lac');
  });
  it('gives up on short links', () => {
    expect(parseMapsLink('https://maps.app.goo.gl/AbC123')).toBeNull();
  });
  it('returns null for a malformed escape instead of throwing', () => {
    expect(parseMapsLink('https://www.google.com/maps/search/?api=1&query=100%')).toBeNull();
    expect(parseMapsLink('https://www.google.com/maps/place/Bad%ZZ/data=x')).toBeNull();
  });
});

describe('waypoint and actMapsUrl', () => {
  it('uses coordinates whenever a built-in activity has them, else its search name', () => {
    expect(waypoint(acts.a)).toBe('A, Town');
    expect(waypoint(acts.coords)).toBe('46.62,8.03');
    expect(waypoint(acts.builtin)).toBe('47.05,8.31');
  });
  it("uses what it can read from an own activity's link, else its name", () => {
    const own: Activity = { ...base, own: true, name: 'Fondue', link: 'https://maps.app.goo.gl/AbC123' };
    expect(waypoint(own)).toBe('Fondue');
    expect(waypoint({ ...own, link: 'https://www.google.com/maps/place/X/@46.1,7.2,15z' })).toBe('46.1,7.2');
    expect(actMapsUrl(own)).toBe('https://maps.app.goo.gl/AbC123');
  });
  it('keeps the single-place search by name for a built-in activity that has coordinates', () => {
    expect(actMapsUrl(acts.builtin)).toBe(placeUrl('Löwendenkmal, Luzern'));
    expect(actMapsUrl(acts.coords)).toBe(placeUrl('Somewhere'));
  });
  it('falls back to a search link for an own activity with a non-http link', () => {
    const own: Activity = { ...base, own: true, name: 'Fondue', link: 'javascript:alert(1)' };
    const url = actMapsUrl(own);
    expect(url).not.toBe('javascript:alert(1)');
    expect(url).toMatch(/^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    expect(url).toBe(placeUrl('Fondue'));
  });
  it('keeps an https short link of an own activity', () => {
    const own: Activity = { ...base, own: true, name: 'Fondue', link: 'https://maps.app.goo.gl/AbC123' };
    expect(actMapsUrl(own)).toBe('https://maps.app.goo.gl/AbC123');
  });
});

describe('dayPoints', () => {
  const FARM_LL = '47.08314,7.75149';
  it('uses coordinates for the farm ends and a stop that has them', () => {
    expect(dayPoints(day, [st('builtin')], lookup, noDetails)).toEqual([FARM_LL, '47.05,8.31', FARM_LL]);
  });
  it('runs from the day start through driven stops to the day end', () => {
    expect(dayPoints(day, [st('a'), st('b'), st('c', true)], lookup, noDetails))
      .toEqual(['47.08314,7.75149', 'A, Town', 'Grossmünster, Zürich', '47.08314,7.75149']);
  });
  it('keeps the first stop even when it is marked as walking', () => {
    expect(dayPoints(day, [st('a', true)], lookup, noDetails)).toEqual(['47.08314,7.75149', 'A, Town', '47.08314,7.75149']);
  });
  it('keeps the airport as coordinates on day 1 and uses the typed farm address as the end', () => {
    const d1: DayInfo = { ...day, n: 1, fromQ: 'EuroAirport Basel-Mulhouse-Freiburg', startsAtFarm: false };
    const d = { ...noDetails, farmAddress: 'Farm road 1, 3463 Häusernmoos' };
    expect(dayPoints(d1, [st('a')], lookup, d)).toEqual(['47.60324,7.52435', 'A, Town', 'Farm road 1, 3463 Häusernmoos']);
  });
  it('uses the farm address from Trip details once it is set', () => {
    const d = { ...noDetails, farmAddress: 'Farm road 1, 3463 Häusernmoos' };
    expect(dayPoints(day, [st('a')], lookup, d)).toEqual(['Farm road 1, 3463 Häusernmoos', 'A, Town', 'Farm road 1, 3463 Häusernmoos']);
  });
  it('drops a place repeated straight after itself, and unknown places', () => {
    expect(dayPoints(day, [st('a'), st('a'), st('gone')], lookup, noDetails)).toEqual(['47.08314,7.75149', 'A, Town', '47.08314,7.75149']);
  });
});

describe('routeLinks', () => {
  it('makes one link for a short day, without waypoints when there are none', () => {
    expect(routeLinks(['A', 'B'])).toEqual([{
      label: 'Open route in Google Maps',
      url: 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=A&destination=B',
    }]);
  });
  it('encodes names and joins waypoints with %7C', () => {
    const [l] = routeLinks(['Start', 'Zürich', 'Lac Léman', 'End']);
    expect(l.url).toContain('&waypoints=Z%C3%BCrich%7CLac%20L%C3%A9man');
  });
  it('fits 9 waypoints in one link', () => {
    expect(routeLinks(Array.from({ length: 11 }, (_, i) => `P${i}`))).toHaveLength(1);
  });
  it('splits longer days into parts that join up', () => {
    const links = routeLinks(Array.from({ length: 12 }, (_, i) => `P${i}`));
    expect(links.map((l) => l.label)).toEqual(['Route part 1 of 2', 'Route part 2 of 2']);
    expect(links[0].url).toContain('origin=P0&destination=P10');
    expect(links[1].url).toBe('https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=P10&destination=P11');
  });
  it('makes no link from a single point', () => {
    expect(routeLinks(['A'])).toEqual([]);
  });
});

describe('trip data routes', () => {
  const LL = /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/;
  const t = trip as unknown as { days: DayInfo[]; acts: Record<string, Activity>; versions: Version[] };
  it('has coordinates for every day endpoint', () => {
    for (const d of t.days) {
      expect(PLACE_LL[d.fromQ], d.fromQ).toBeTruthy();
      expect(PLACE_LL[d.toQ], d.toQ).toBeTruthy();
    }
  });
  it('builds every version route from coordinates only', () => {
    const look = (id: string): Activity | undefined => t.acts[id];
    for (const v of t.versions) {
      const d = t.days.find((x) => x.n === v.day)!;
      const plan = fromVersion(v);
      for (const p of dayPoints(d, plan.stops, look, noDetails)) expect(p, `${v.id}: ${p}`).toMatch(LL);
    }
  });
});
