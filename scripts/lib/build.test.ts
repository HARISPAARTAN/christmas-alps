import { describe, expect, it } from 'vitest';
import type { Activity } from '../../src/model/types';
import type { OvDay } from './overrides';
import type { RawPanel } from './raw';
import { buildVersions, withGeo, withPhoto, type VersionInput } from './build';

const act = (id: string, area: string, lat?: number, lon?: number): Activity => ({
  id, area, type: 'town', name: id, desc: '', price: '', amt: 0, cur: 'CHF', dur: 60, durText: '1 h',
  hours: '', status: 'open', q: `${id} q`, lat, lon,
});
const acts = new Map([act('x', 'basel', 1, 1), act('y', 'basel', 2, 2), act('m', 'chp', 3, 3), act('g', 'grw', 4, 4), act('nowhere', 'grw')].map((a) => [a.id, a]));
const day = (n: number, fromQ: string, toQ: string) => ({ n, fromQ, toQ }) as unknown as OvDay;
const panels: RawPanel[] = [
  {
    id: 'd1-p-v1', oldDay: 1, key: 'v1', eyebrow: '', title: '', intro: '',
    stops: [
      { t: 480, kind: 'S', name: '', text: '' }, { t: 600, kind: '1', name: 'M', text: '' },
      { t: 840, kind: '~', name: '', text: '' }, { t: 900, kind: 'H', name: '', text: '' },
    ],
  },
  {
    id: 'd4-p-a1', oldDay: 4, key: 'a1', eyebrow: '', title: '', intro: '',
    stops: [{ t: 540, kind: '1', name: 'G', text: '' }, { t: 700, kind: '~', name: '', text: '' }, { t: 1170, kind: 'B', name: '', text: '' }],
  },
];
const input = (): VersionInput => ({
  ov: {
    days: [day(1, 'AIRPORT', 'FARM'), day(2, 'FARM', 'FARM'), day(3, 'FARM', 'FARM'), day(4, 'FARM', 'FARM'), day(5, 'FARM', 'AIRPORT')],
    franceAreas: ['chp'],
    known: { '2/v1': ['Opens at 10:00'] },
    day1Versions: [{ id: 'v1', label: 'Version 1', title: 'T1', desc: 'D1', stops: [['x', '11:30', 75, 0], ['y', '13:00', 15, 1]] }],
  },
  panels,
  vm: {
    'd1-p-v1': { day: 2, id: 'v1', label: 'Version 1', title: 'T2', desc: 'D2', stops: [['m', 0]] },
    'd4-p-a1': { day: 5, id: 'a1', label: 'Option 1', after: 'v1', title: 'T5', desc: 'D5', stops: [['g', 0]] },
  },
  acts,
  place: (q) => (q === 'FARM' || q === 'AIRPORT' ? { lat: 0, lon: 0 } : null),
  driveMin: () => 100,
});

describe('buildVersions', () => {
  it('works out Leave and Back, with the fixed Day 1 Leave and Day 5 Back', () => {
    expect(buildVersions(input()).map((v) => [v.day, v.id, v.leave, v.back])).toEqual([
      [1, 'v1', 660, 905],
      [2, 'v1', 470, 965],
      [5, 'a1', 425, 1170],
    ]);
  });
  it('keeps titles, stops, the Day 5 link and known warnings', () => {
    const [d1, d2, d5] = buildVersions(input());
    expect(d1.stops).toEqual([['x', 690, 75, 0], ['y', 780, 15, 1]]);
    expect(d1.known).toBeUndefined();
    expect(d2).toMatchObject({ label: 'Version 1', title: 'T2', desc: 'D2', known: ['Opens at 10:00'], stops: [['m', 600, 240, 0]] });
    expect(d5.after).toBe('v1');
  });
  it('adds our own extra versions, with Leave and Back worked out from the drives', () => {
    const x = input();
    x.ov.extraVersions = [
      { day: 4, id: 'v4', label: 'Version 4', title: 'T4', desc: 'D4', stops: [['g', '09:30', 180, 0], ['g', '17:35', 60, 0]] },
      { day: 5, id: 'a4', label: 'Option 4', after: 'v1', title: 'T5b', desc: 'D5b', stops: [['g', '09:00', 180, 0]] },
    ];
    const out = buildVersions(x);
    expect(out.map((v) => `${v.day}/${v.id}`)).toEqual(['1/v1', '2/v1', '4/v4', '5/a1', '5/a4']);
    expect(out[2]).toEqual({ id: 'v4', day: 4, label: 'Version 4', title: 'T4', desc: 'D4', leave: 455, back: 1225, stops: [['g', 570, 180, 0], ['g', 1055, 60, 0]] });
    expect(out[4]).toMatchObject({ after: 'v1', leave: 425, back: 830 });
  });
  it('stops on a place without coordinates or a page version without a map entry', () => {
    const a = input();
    a.vm['d1-p-v1'].stops = [['nowhere', 0]];
    expect(() => buildVersions(a)).toThrow('Version 2/v1: no coordinates for nowhere');
    const b = input();
    delete b.vm['d4-p-a1'];
    expect(() => buildVersions(b)).toThrow('d4-p-a1: missing from data-src/version-map.json');
  });
});

describe('withGeo and withPhoto', () => {
  it('fills coordinates from the cache but keeps ones checked by hand', () => {
    const out = withGeo([act('a', 'x'), act('b', 'x', 9, 9)], { 'a q': { lat: 1, lon: 2, label: 'A' }, 'b q': { lat: 5, lon: 5, label: 'B' } });
    expect(out.map((a) => [a.lat, a.lon])).toEqual([[1, 2], [9, 9]]);
    expect(out[0]).not.toHaveProperty('label');
  });
  it('attaches photo credits', () => {
    const photo = { file: 'photos/a.jpg', author: 'Someone', licence: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:A.jpg' };
    expect(withPhoto([act('a', 'x'), act('b', 'x')], { a: photo }).map((a) => a.photo)).toEqual([photo, undefined]);
  });
});
