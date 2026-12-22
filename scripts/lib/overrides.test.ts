import { describe, expect, it } from 'vitest';
import { ACT_TYPES } from '../../src/model/types';
import { parseClock } from '../../src/model/time';
import { loadOverrides } from './overrides';

const ov = loadOverrides();
const areaIds = new Set(ov.areas.map((a) => a.id));

describe('data-src/overrides.json', () => {
  it('maps every trip-page group and day to a known area', () => {
    expect(ov.groupArea).toHaveLength(15);
    const used = [...ov.groupArea, ...Object.values(ov.areaFix), ...ov.days.map((d) => d.area), ...ov.add.map((a) => a.area), ...ov.franceAreas];
    for (const a of used) expect(areaIds.has(a), a).toBe(true);
  });
  it('removes the 14 activities that were only on the old route', () => {
    expect(new Set(ov.remove).size).toBe(14);
  });
  it('adds seven complete activities', () => {
    expect(ov.add.map((a) => a.id)).toEqual(['friend-pickup-basel-bad', 'emmental-show-dairy-affoltern', 'grocery-shop-huttwil',
      'sulwald-cable-car-and-sledge-run', 'sigriswil-panorama-bridge', 'basel-christmas-village-theaterplatz',
      'brunnen-lakefront']);
    for (const a of ov.add) {
      expect(ACT_TYPES).toContain(a.type);
      for (const t of [a.open, a.close, a.last]) if (t != null) expect(() => parseClock(t)).not.toThrow();
    }
  });
  it('describes the five days', () => {
    expect(ov.days.map((d) => d.n)).toEqual([1, 2, 3, 4, 5]);
    for (const d of ov.days) expect(() => parseClock(d.sunset)).not.toThrow();
  });
  it('has readable times in our own versions', () => {
    expect(ov.day1Versions.map((v) => v.id)).toEqual(['v1', 'v2', 'v3', 'v4', 'v5', 'v6', 'v7']);
    for (const v of [...ov.day1Versions, ...(ov.extraVersions ?? [])]) for (const [, t] of v.stops) expect(() => parseClock(t)).not.toThrow();
  });
  it('has 17 checklist items with unique ids', () => {
    expect(new Set(ov.checks.map((c) => c.id)).size).toBe(17);
  });
});
