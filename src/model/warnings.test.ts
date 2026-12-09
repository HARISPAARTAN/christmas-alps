import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, Stop } from './types';
import { dayWarnings, stopWarnings } from './warnings';

const day: DayInfo = {
  n: 4, wd: 'Fri', dd: '25', date: 'Fri 25 Dec', title: 'T', from: 'F', fromQ: 'F', to: 'F', toQ: 'F',
  startsAtFarm: true, endsAtFarm: true, sunset: 1005, area: 'grw', checks: [],
};
const base: Activity = {
  id: 'x', area: 'grw', type: 'town', name: 'X', desc: '', price: 'Free', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: 'X',
};
const act = (o: Partial<Activity>): Activity => ({ ...base, ...o });
const st = (t: number, dur = 60): Stop => ({ uid: 's', act: 'x', t, dur, walk: false });

describe('stopWarnings', () => {
  it('has nothing to say about an open place at a good time', () => {
    expect(stopWarnings(act({ open: 600, close: 1020 }), st(600), day, null)).toEqual([]);
  });
  it('warns about places closed on the trip dates', () => {
    expect(stopWarnings(act({ status: 'closed' }), st(600), day, null)).toEqual(['Closed on your dates']);
  });
  it('warns when a stop starts before the previous one ends', () => {
    expect(stopWarnings(act({}), st(600), day, 615)).toEqual(['Starts before the previous stop ends (10:15)']);
    expect(stopWarnings(act({}), st(615), day, 615)).toEqual([]);
  });
  it('warns before opening time, but not exactly at it', () => {
    expect(stopWarnings(act({ open: 600 }), st(599), day, null)).toEqual(['Opens at 10:00']);
    expect(stopWarnings(act({ open: 600 }), st(600), day, null)).toEqual([]);
  });
  it('warns when arriving at or after closing time', () => {
    expect(stopWarnings(act({ close: 1020 }), st(1020), day, null)).toEqual(['Closed by then: closes at 17:00']);
  });
  it('warns when staying past closing time, but not when leaving exactly at it', () => {
    expect(stopWarnings(act({ close: 1020 }), st(1000, 30), day, null)).toEqual(['Closes at 17:00, you’d stay until 17:10']);
    expect(stopWarnings(act({ close: 1020 }), st(960, 60), day, null)).toEqual([]);
  });
  it('warns after the last trip up, using its label', () => {
    const a = act({ last: 960, lastLabel: 'Last trip up', close: 990 });
    expect(stopWarnings(a, st(960, 30), day, null)).toEqual([]);
    expect(stopWarnings(a, st(961, 20), day, null)).toEqual(['Last trip up 16:00, you arrive 16:01']);
  });
  it('calls it the last entry when there is no label', () => {
    expect(stopWarnings(act({ last: 960 }), st(975), day, null)).toEqual(['Last entry 16:00, you arrive 16:15']);
  });
  it('warns when a daylight-only stop ends after sunset', () => {
    expect(stopWarnings(act({ daylight: true }), st(945, 60), day, null)).toEqual([]);
    expect(stopWarnings(act({ daylight: true }), st(946, 60), day, null)).toEqual(['Ends after sunset (16:45)']);
  });
  it('says nothing about an unknown place', () => {
    expect(stopWarnings(undefined, st(600), day, null)).toEqual([]);
  });
});

describe('dayWarnings', () => {
  it('warns when Day 1 gets to the farm after 21:30', () => {
    expect(dayWarnings(1, 660, 1290)).toEqual([]);
    expect(dayWarnings(1, 660, 1295)).toEqual(['Arriving after 21:30: tell the host']);
  });
  it('warns when Day 5 leaves after check-out', () => {
    expect(dayWarnings(5, 600, 1200)).toEqual([]);
    expect(dayWarnings(5, 605, 1200)).toEqual(['Check-out is at 10:00']);
  });
  it('has no day warnings on other days or on empty days', () => {
    expect(dayWarnings(3, 900, 1400)).toEqual([]);
    expect(dayWarnings(1, null, null)).toEqual([]);
  });
});
