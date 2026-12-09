import { describe, expect, it } from 'vitest';
import { centre, km, median, pairKey } from './geo';

const bern = { lat: 46.948, lon: 7.4474 };
const zurich = { lat: 47.3769, lon: 8.5417 };

describe('geo helpers', () => {
  it('measures straight-line distance in km', () => {
    const d = km(bern, zurich);
    expect(d).toBeGreaterThan(94);
    expect(d).toBeLessThan(97);
    expect(km(bern, bern)).toBe(0);
  });
  it('finds medians and the middle of a group of points', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(centre([{ lat: 1, lon: 10 }, { lat: 2, lon: 20 }, { lat: 9, lon: 30 }])).toEqual({ lat: 2, lon: 20 });
  });
  it('keys a pair of points for the drive-time cache', () => {
    expect(pairKey(bern, zurich)).toBe('46.94800,7.44740;47.37690,8.54170');
  });
});
