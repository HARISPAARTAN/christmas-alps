import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extract } from './extract';

const out = extract(readFileSync('tests/fixtures/mini-artifact.html', 'utf8'));

describe('extract', () => {
  it('reads the activity groups', () => {
    expect(out.groups).toEqual([{ index: 0, title: 'Lake town', date: 'Wed 23 Dec · day 1' }]);
  });
  it('reads every field of an activity', () => {
    expect(out.acts[0]).toEqual({
      id: 'chateau-by-the-lake', group: 0, name: 'Château by the lake', desc: 'Medieval castle.',
      price: 'CHF 15', est: true, time: '1 h – 1 h 30', hours: '10:00–17:00, last entry 16:00',
      extras: ['Students CHF 12.50'], status: 'open', statusText: 'Open on your date', bookText: 'Book online',
      book: 'https://example.org/book', src: 'https://example.org/src', note: 'Winter hours. · Price checked.',
      inPlans: ['d1-v1'],
    });
  });
  it('reads a closed activity with missing parts', () => {
    expect(out.acts[1]).toEqual({
      id: 'summer-gorge', group: 0, name: 'Summer gorge', desc: '', price: 'Closed', est: false, time: '',
      hours: 'May–Oct', extras: [], status: 'closed', statusText: 'Closed on your date', bookText: 'No ticket needed', inPlans: [],
    });
  });
  it('reads version panels and skips the ranking panel', () => {
    expect(out.panels.map((p) => p.id)).toEqual(['d1-p-v1']);
    const p = out.panels[0];
    expect([p.oldDay, p.key, p.eyebrow, p.title, p.intro]).toEqual([1, 'v1', 'Version 1 · test', 'Lake, then town', 'Intro text.']);
    expect(p.stops.map((s) => [s.t, s.kind, s.name])).toEqual([
      [420, 'S', 'Leave home'], [525, '~', ''], [540, '0', 'Buy the pass'], [555, '1', 'Château by the lake'],
      [645, '2', 'Old town walk'], [720, '~', ''], [780, 'H', 'Back home'],
    ]);
    expect(p.stops[3].text).toBe('Towers & halls.');
    expect(p.stops[1].text).toBe('Arrive and park.');
  });
});
