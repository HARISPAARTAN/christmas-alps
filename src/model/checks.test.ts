import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, TripData, Version } from './types';
import { checkTrip, versionWarnings, wordHits, wordRe } from './checks';

const a = (id: string, o: Partial<Activity> = {}): Activity => ({
  id, area: 'grw', type: 'town', name: id, desc: '', price: '', amt: 0, cur: 'CHF', dur: 60, durText: '1 h',
  hours: '', status: 'open', q: id, ...o,
});
const lift = a('lift', { open: 540, close: 990 });
const day = (n: number): DayInfo => ({
  n, wd: '', dd: '', date: '', title: '', from: '', fromQ: 'F', to: '', toQ: 'F',
  startsAtFarm: true, endsAtFarm: true, sunset: 1005, area: 'grw', checks: [],
});
const v = (d: number, id: string, o: Partial<Version> = {}): Version => ({
  id, day: d, label: '', title: '', desc: '', leave: 480, back: 1100, stops: [['lift', 600, 60, 0]], ...o,
});
const trip = (o: Partial<TripData> = {}): TripData => ({
  areas: [{ id: 'grw', name: 'Grindelwald', when: '', on: '' }],
  acts: [lift, a('view', { daylight: true })],
  days: [1, 2, 3, 4, 5].map(day),
  versions: [v(1, 'v1'), v(5, 'a1', { after: 'v1' })],
  checks: [],
  checkedOn: '',
  ...o,
});
const counts = [1, 0, 0, 0, 1];

describe('versionWarnings', () => {
  it('collects the stop and day warnings of a version', () => {
    const late = v(5, 'a1', { leave: 615, stops: [['lift', 500, 60, 0], ['view', 980, 60, 1]] });
    const acts = trip().acts;
    expect(versionWarnings(late, day(5), (id) => acts.find((x) => x.id === id))).toEqual([
      'Opens at 09:00', 'Ends after sunset (16:45)', 'Check-out is at 10:00',
    ]);
  });
});

describe('checkTrip', () => {
  it('passes good data', () => {
    expect(checkTrip(trip(), counts)).toEqual([]);
  });
  it('names each problem', () => {
    const bad = trip({
      acts: [lift, lift, a('lost', { area: 'nowhere', q: ' ' }), a('pic', { photo: { file: 'photos/pic.jpg', author: '', licence: 'CC0', page: 'x' } })],
      versions: [v(1, 'v1', { stops: [['gone', 600, 60, 0]] }), v(5, 'a1'), v(5, 'a2', { after: 'v1', stops: [['lift', 1000, 30, 0]] })],
    });
    expect(checkTrip(bad, counts)).toEqual([
      'Activity lift appears twice',
      'Activity lost is in unknown area nowhere',
      'Activity lost has no Maps search name or coordinates',
      'Activity pic has a photo without a full credit',
      'Day 5 has 2 versions, expected 1',
      'Day 1 v1: unknown activity gone',
      'Day 5 a1: doesn’t say which Day 4 version it follows',
      'Day 5 a2: unexpected warning "Closed by then: closes at 16:30"',
    ]);
  });
  it('accepts warnings listed as known', () => {
    const t = trip({ versions: [v(1, 'v1'), v(5, 'a1', { after: 'v1', stops: [['lift', 1000, 30, 0]], known: ['Closed by then: closes at 16:30'] })] });
    expect(checkTrip(t, counts)).toEqual([]);
  });
});

describe('finding words', () => {
  it('finds whole words in any field, ignoring case, and says where', () => {
    const data = { acts: [{ desc: 'Ask Xavo at the gate' }, { desc: 'Xavotta and friends' }], note: 'call XAVO' };
    expect(wordHits(data, ['xavo', '', 'Zürich'])).toEqual([{ index: 0, path: 'acts[0].desc' }, { index: 0, path: 'note' }]);
  });
  it('treats accented letters as part of a word', () => {
    expect(wordRe('Brimo').test('Brimó')).toBe(false);
    expect(wordRe('Brimó').test('Merci Brimó!')).toBe(true);
  });
});
