import { describe, expect, it } from 'vitest';
import raw from './trip.json';
import type { TripData } from '../model/types';
import { checkTrip, STALE_WORDS, wordHits } from '../model/checks';

const trip = raw as unknown as TripData;

describe('src/data/trip.json', () => {
  it('passes every data check', () => {
    expect(checkTrip(trip)).toEqual([]);
  });
  it('has 166 activities and 21 versions', () => {
    expect(trip.acts).toHaveLength(166);
    expect(trip.versions).toHaveLength(21);
  });
  it('has no words from the old plan', () => {
    expect(wordHits(trip, STALE_WORDS)).toEqual([]);
  });
});
