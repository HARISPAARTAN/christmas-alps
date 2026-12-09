import { describe, expect, it } from 'vitest';
import type { RawPanel } from './raw';
import { bestMatch, guessWalk, isNumbered, panelMeta, panelStops, score, type MapEntry } from './versions';

const panel: RawPanel = {
  id: 'd4-p-b2', oldDay: 4, key: 'b2', eyebrow: '', title: 'T', intro: '',
  stops: [
    { t: 435, kind: '~', name: '', text: 'Leave the farm.' },
    { t: 510, kind: '0', name: 'Park and buy the pass', text: '' },
    { t: 525, kind: '1', name: 'Männlichen and the Royal Walk', text: '' },
    { t: 780, kind: '~', name: '', text: 'Back at the Terminal. Drive 5 min up to the First gondola.' },
    { t: 795, kind: '2', name: 'Grindelwald First: Cliff Walk', text: '' },
    { t: 990, kind: '3', name: 'Lunch stop', text: '' },
    { t: 1020, kind: '~', name: '', text: 'Interlaken to Basel: 165 km.' },
    { t: 1170, kind: 'B', name: 'Basel EuroAirport area', text: '' },
  ],
};
const acts = [
  { id: 'mannlichen-and-the-royal-walk', name: 'Männlichen and the Royal Walk' },
  { id: 'grindelwald-first-and-the-cliff-walk', name: 'Grindelwald First and the Cliff Walk' },
];

describe('matching names', () => {
  it('scores shared words', () => {
    expect(score('Männlichen and the Royal Walk', 'Männlichen and the Royal Walk')).toBe(1);
    expect(score('Lunch stop', 'Männlichen and the Royal Walk')).toBe(0);
  });
  it('finds the best activity', () => {
    expect(bestMatch('Grindelwald First: Cliff Walk', acts)?.id).toBe('grindelwald-first-and-the-cliff-walk');
    expect(bestMatch('anything', [])).toBeUndefined();
  });
});

describe('panel helpers', () => {
  it('knows which steps are numbered stops', () => {
    expect(panel.stops.filter((s) => isNumbered(s.kind)).map((s) => s.kind)).toEqual(['1', '2', '3']);
  });
  it('turns old day 4 option b2 into Day 5 Option 2 after Version 2', () => {
    expect(panelMeta(panel)).toEqual({ day: 5, id: 'b2', label: 'Option 2', after: 'v2' });
    expect(panelMeta({ ...panel, oldDay: 1, key: 'v3' })).toEqual({ day: 2, id: 'v3', label: 'Version 3' });
  });
  it('guesses walking from the step before a stop', () => {
    expect(guessWalk(panel.stops[1])).toBe(1);
    expect(guessWalk(panel.stops[3])).toBe(0);
    expect(guessWalk({ t: 0, kind: '~', name: '', text: 'Train back down to Chamonix.' })).toBe(1);
    expect(guessWalk(undefined)).toBe(0);
  });
});

describe('panelStops', () => {
  const entry: MapEntry = {
    day: 5, id: 'b2', label: 'Option 2', after: 'v2', title: 'T', desc: 'D',
    stops: [['mannlichen-and-the-royal-walk', 0], ['grindelwald-first-and-the-cliff-walk', 0], ['-', 0]],
  };
  it('takes times from the page and lengths from the next step, skipping "-" stops', () => {
    expect(panelStops(panel, entry, () => 60)).toEqual({
      stops: [['mannlichen-and-the-royal-walk', 525, 255, 0], ['grindelwald-first-and-the-cliff-walk', 795, 195, 0]],
      basel: 1170,
    });
  });
  it('refuses a map that does not match the page', () => {
    expect(() => panelStops(panel, { ...entry, stops: entry.stops.slice(0, 2) }, () => 60)).toThrow('d4-p-b2: 3 stops on the page but 2 in the map');
  });
});
