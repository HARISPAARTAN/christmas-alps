import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo } from './types';
import { emptyPlan } from './plan';
import { buildKml, kmlColor, kmlDays, type KmlDay } from './kml';

const days: KmlDay[] = [
  { n: 1, date: 'Tue 22 Dec', title: 'Basel → the farm', pins: [{ name: 'Bars & Café <1>', time: '11:30', lat: 47.5, lon: 7.6, address: 'x' }] },
  { n: 2, date: 'Wed 23 Dec', title: 'Lucerne', pins: [{ name: 'No coordinates', time: '09:30', address: 'Zytglogge, Bern' }] },
];

describe('buildKml', () => {
  const kml = buildKml('Christmas in the Alps', days);
  it('is a KML document with one folder per day', () => {
    expect(kml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(kml).toContain('<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Christmas in the Alps</name>');
    expect(kml.match(/<Folder>/g)).toHaveLength(2);
    expect(kml).toContain('<Folder><name>Day 1 · Tue 22 Dec · Basel → the farm</name>');
  });
  it('escapes names and writes coordinates as lon,lat', () => {
    expect(kml).toContain('<name>11:30 Bars &amp; Café &lt;1&gt;</name>');
    expect(kml).toContain('<coordinates>7.6,47.5,0</coordinates>');
  });
  it('falls back to an address when there are no coordinates', () => {
    expect(kml).toContain('<address>Zytglogge, Bern</address>');
    expect(kml.match(/<Point>/g)).toHaveLength(1);
  });
  it('gives each day its own colour', () => {
    expect(kmlColor('#B4232C')).toBe('ff2c23b4');
    expect(kml).toContain('<Style id="day1"><IconStyle><color>ff2c23b4</color>');
    expect(kml).toContain('<styleUrl>#day2</styleUrl>');
  });
});

describe('kmlDays', () => {
  it('turns plans into pins with times, skipping unknown places', () => {
    const a: Activity = {
      id: 'lion', area: 'luz', type: 'town', name: 'Lion Monument', desc: '', price: '', amt: 0, cur: 'CHF',
      dur: 30, durText: '30 min', hours: '', status: 'open', q: 'Löwendenkmal, Luzern', lat: 47.0585, lon: 8.3105,
    };
    const own: Activity = { ...a, id: 'own-1', name: 'Fondue', own: true, lat: undefined, lon: undefined, link: 'https://www.google.com/maps/place/X/@46.1,7.2,15z' };
    const byId: Record<string, Activity> = { lion: a, 'own-1': own };
    const info = [{ n: 2, date: 'Wed 23 Dec', title: 'Lucerne' }] as DayInfo[];
    const plan = {
      ...emptyPlan(),
      stops: [
        { uid: 'a', act: 'lion', t: 795, dur: 30, walk: false },
        { uid: 'b', act: 'own-1', t: 900, dur: 60, walk: false },
        { uid: 'c', act: 'gone', t: 1000, dur: 60, walk: false },
      ],
    };
    expect(kmlDays(info, { 2: plan }, (id) => byId[id])).toEqual([{
      n: 2, date: 'Wed 23 Dec', title: 'Lucerne',
      pins: [
        { name: 'Lion Monument', time: '13:15', lat: 47.0585, lon: 8.3105, address: 'Löwendenkmal, Luzern' },
        { name: 'Fondue', time: '15:00', lat: 46.1, lon: 7.2, address: '46.1,7.2' },
      ],
    }]);
  });
});

describe('buildKml control characters', () => {
  it('drops characters XML does not allow but keeps tab, LF and CR', () => {
    const kml = buildKml('Doc', [{ n: 1, date: 'd', title: 't', pins: [{ name: 'A\u0000B\u0008C\u000BD\u000CE\u001FF\tG\nH\rI', time: '09:00', lat: 1, lon: 2, address: 'x' }] }]);
    expect(kml).toContain('09:00 ABCDEF\tG\nH\rI');
    expect(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(kml)).toBe(false);
  });
});
