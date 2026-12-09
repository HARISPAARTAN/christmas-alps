import { describe, expect, it } from 'vitest';
import type { RawAct } from './raw';
import type { EnrichEntry } from './enrich';
import { mergeActivities, type MergeInput } from './merge';

const raw = (id: string, group: number, o: Partial<RawAct> = {}): RawAct => ({
  id, group, name: id.toUpperCase(), desc: 'D', price: 'CHF 10', est: false, time: '1–2 h', hours: '10:00–17:00',
  extras: [], status: 'open', statusText: '', bookText: '', inPlans: [], ...o,
});
const entry: EnrichEntry = { type: 'museum', amt: 10, cur: 'CHF', dur: 90, q: 'Q', open: '10:00', close: '17:00' };
const ov: MergeInput = {
  remove: ['gone'],
  groupArea: ['basel', 'luz'],
  areaFix: { moved: 'far' },
  text: { fixed: { desc: 'New text', note: '' } },
  add: [{
    id: 'new', area: 'emme', type: 'shop', name: 'Shop', desc: '', price: '', amt: 0, cur: 'CHF',
    dur: 40, durText: '40 min', hours: '', status: 'open', q: 'Shop', open: '08:00', close: '19:00',
  }],
};
const ex = { acts: [raw('a', 0, { note: 'Kept' }), raw('gone', 0), raw('moved', 1), raw('fixed', 1, { note: 'Old note' })] };
const en = { a: entry, moved: entry, fixed: { ...entry, lat: 46.1, lon: 7.2, useCoords: true } };

describe('mergeActivities', () => {
  const acts = mergeActivities(ex, ov, en);
  it('drops removed activities and adds the new ones at the end', () => {
    expect(acts.map((a) => a.id)).toEqual(['a', 'moved', 'fixed', 'new']);
  });
  it('combines the trip-page text with the reviewed fields', () => {
    expect(acts[0]).toEqual({
      id: 'a', area: 'basel', type: 'museum', name: 'A', desc: 'D', price: 'CHF 10', amt: 10, cur: 'CHF', dur: 90,
      durText: '1–2 h', hours: '10:00–17:00', open: 600, close: 1020, status: 'open', note: 'Kept', q: 'Q',
    });
  });
  it('applies area moves and text fixes; an empty note removes the note', () => {
    expect(acts[1].area).toBe('far');
    expect(acts[2]).toMatchObject({ area: 'luz', desc: 'New text', lat: 46.1, lon: 7.2, useCoords: true });
    expect(acts[2].note).toBeUndefined();
  });
  it('turns the times of added activities into minutes', () => {
    expect(acts[3]).toMatchObject({ open: 480, close: 1140 });
  });
  it('stops when an activity has no reviewed entry', () => {
    expect(() => mergeActivities({ acts: [raw('lost', 0)] }, ov, en)).toThrow('lost: no entry in data-src/enrich.json');
  });
});
