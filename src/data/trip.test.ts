import { describe, expect, it } from 'vitest';
import raw from './trip.json';
import type { TripData } from '../model/types';
import { checkTrip, STALE_WORDS, wordHits } from '../model/checks';
import { dayCosts } from '../model/costs';
import { emptyPlan, fromVersion, versionsFor } from '../model/plan';

const trip = raw as unknown as TripData;

describe('src/data/trip.json', () => {
  it('passes every data check', () => {
    expect(checkTrip(trip)).toEqual([]);
  });
  it('has 169 activities and 26 versions', () => {
    expect(trip.acts).toHaveLength(169);
    expect(trip.versions).toHaveLength(26);
  });
  const BUDGET = ['a4', 'b4', 'c4'];
  const total = (day: number, id: string): number => {
    const v = trip.versions.find((x) => x.day === day && x.id === id)!;
    return dayCosts(fromVersion(v, () => 'u').stops, (a) => trip.acts.find((x) => x.id === a), 0.95).total;
  };
  it('has a budget version after Chamonix for every Day 4 choice, CHF 30 at most', () => {
    expect(total(4, 'v4')).toBe(25.5);
    expect([total(5, 'a4'), total(5, 'b4'), total(5, 'c4')]).toEqual([30, 22.5, 8]);
    for (const tpl of ['v1', 'v2', 'v3', 'v4']) {
      const opts = versionsFor(5, trip.versions, { 4: { ...emptyPlan(), tpl } });
      expect(opts).toHaveLength(4);
      expect(opts.filter((v) => BUDGET.includes(v.id))).toHaveLength(1);
    }
  });
  it('keeps the budget Day 5 in the mountains: no Bern or Basel sights', () => {
    const area = (id: string) => trip.acts.find((a) => a.id === id)!.area;
    for (const v of trip.versions.filter((x) => x.day === 5 && BUDGET.includes(x.id))) expect(v.stops.map(([a]) => area(a)).filter((a) => a === 'bern' || a === 'basel')).toEqual([]);
  });
  it('repeats no stop between a Day 4 version and its budget Day 5', () => {
    for (const d4 of trip.versions.filter((v) => v.day === 4)) {
      const d5 = versionsFor(5, trip.versions, { 4: { ...emptyPlan(), tpl: d4.id } }).find((v) => BUDGET.includes(v.id))!;
      const seen = new Set(d4.stops.map(([a]) => a));
      expect(d5.stops.map(([a]) => a).filter((a) => seen.has(a))).toEqual([]);
    }
  });
  it('charges the Stechelberg cable car when a version goes to Mürren only', () => {
    expect(total(5, 'b3')).toBe(24.8);
    expect(trip.acts.find((a) => a.id === 'cable-car-stechelberg-murren')!.pass).toBeUndefined();
  });
  it('has a free Bern version for Day 1 that reaches the farm in time', () => {
    const v = trip.versions.find((x) => x.day === 1 && x.id === 'v4')!;
    expect(total(1, 'v4')).toBe(0);
    expect(v.back).toBeLessThanOrEqual(21 * 60 + 30);
  });
  it('has no words from the old plan', () => {
    expect(wordHits(trip, STALE_WORDS)).toEqual([]);
  });
});
