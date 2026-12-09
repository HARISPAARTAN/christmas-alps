import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, TripDetails, Version } from './types';
import { addStop, editStop, emptyPlan, fromVersion } from './plan';
import { summarizeDay } from './day';

const base: Activity = {
  id: '', area: 'luz', type: 'town', name: '', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: '',
};
const acts: Record<string, Activity> = {
  pilatus: { ...base, id: 'pilatus', name: 'Pilatus', amt: 60, close: 990, q: 'Pilatus, Kriens' },
  lion: { ...base, id: 'lion', name: 'Lion Monument', q: 'Löwendenkmal, Luzern' },
};
const lookup = (id: string): Activity | undefined => acts[id];
const day1: DayInfo = {
  n: 1, wd: 'Tue', dd: '22', date: 'Tue 22 Dec', title: 'Basel → the farm', from: 'Europcar', fromQ: 'EuroAirport',
  to: 'Farm', toQ: 'Farm Q', startsAtFarm: false, endsAtFarm: true, sunset: 998, area: 'basel', checks: [],
};
const v: Version = {
  id: 'v1', day: 1, label: 'Version 1', title: 'Pilatus + Lucerne', desc: '', leave: 660, back: 1260,
  stops: [['pilatus', 700, 240, 0], ['lion', 960, 30, 0]],
};
const details: TripDetails = { farmAddress: '', noPassName: '', bookingNotes: '' };
const ctx = { lookup, versions: [v], eur: 0.94, details };
let n = 0;
const uid = () => `u${n++}`;

describe('summarizeDay', () => {
  it('describes an empty day', () => {
    expect(summarizeDay(day1, emptyPlan(), ctx)).toMatchObject({
      version: 'Not planned yet', versionTitle: 'Nothing planned yet', leave: null, back: null, total: 0, warnCount: 0, routes: [],
    });
  });
  it('describes a day copied from a version', () => {
    const s = summarizeDay(day1, fromVersion(v, uid), ctx);
    expect(s.version).toBe('Version 1');
    expect(s.versionTitle).toBe('Pilatus + Lucerne');
    expect(s.stops.map((x) => [x.name, x.time, x.meta, x.cost])).toEqual([
      ['Pilatus', '11:40', '4 h · until 15:40', 'CHF 60'],
      ['Lion Monument', '16:00', '30 min · until 16:30', 'Free'],
    ]);
    expect([s.leave, s.back, s.total]).toEqual([660, 1260, 60]);
    expect(s.routes).toHaveLength(1);
    expect(s.routes[0].url).toContain('origin=EuroAirport');
  });
  it('counts stop warnings and day warnings together', () => {
    let p = fromVersion(v, uid);
    const [pilatus, lion] = p.stops.map((s) => s.uid);
    for (let i = 0; i < 4; i++) p = editStop(p, pilatus, 'longer');
    for (let i = 0; i < 3; i++) p = editStop(p, lion, 'later');
    const s = summarizeDay(day1, p, ctx);
    expect(s.version).toBe('Version 1, edited');
    expect(s.stops[0].warns).toEqual(['Closes at 16:30, you’d stay until 16:40']);
    expect(s.back).toBe(1305);
    expect(s.dayWarns).toEqual(['Arriving after 21:30: tell the host']);
    expect(s.warnCount).toBe(2);
  });
  it('shows unknown places without crashing', () => {
    const s = summarizeDay(day1, addStop(emptyPlan(), 'gone', 600, 60, uid), ctx);
    expect(s.stops[0]).toMatchObject({ name: 'Unknown place', known: false, cost: '' });
    expect([s.version, s.versionTitle]).toEqual(['Your own plan', 'Your own stops']);
  });
  it('notes walking only from the second stop on', () => {
    let p = addStop(emptyPlan(), 'pilatus', 600, 60, uid);
    p = addStop(p, 'lion', 700, 30, uid);
    p = editStop(p, p.stops[0].uid, 'walk');
    p = editStop(p, p.stops[1].uid, 'walk');
    expect(summarizeDay(day1, p, ctx).stops.map((x) => [x.walking, x.walkNote])).toEqual([[true, false], [true, true]]);
  });
});
