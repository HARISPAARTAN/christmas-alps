import { describe, expect, it } from 'vitest';
import { guessType, parseDuration, parseHours, parsePrice } from './parse';

describe('parsePrice', () => {
  it('reads francs and euros', () => {
    expect(parsePrice('CHF 30')).toEqual({ amt: 30, cur: 'CHF', inPass: false });
    expect(parsePrice('about CHF 22–28')).toEqual({ amt: 22, cur: 'CHF', inPass: false });
    expect(parsePrice('€10 a run')).toEqual({ amt: 10, cur: 'EUR', inPass: false });
    expect(parsePrice('€51,30')).toEqual({ amt: 51.3, cur: 'EUR', inPass: false });
  });
  it('treats free, closed and pass prices as 0 for the draft', () => {
    expect(parsePrice('Free')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('Free · rink €8')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('Closed')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('In your pass')).toEqual({ amt: 0, cur: 'EUR', inPass: true });
  });
});

describe('parseDuration', () => {
  it('takes the middle of a range, rounded up to 5 minutes', () => {
    expect(parseDuration('55 min')).toBe(55);
    expect(parseDuration('1 h 30–2 h 30')).toBe(120);
    expect(parseDuration('30–45 min')).toBe(40);
    expect(parseDuration('About 3–4 h')).toBe(210);
    expect(parseDuration('1 h – 1 h 30')).toBe(75);
    expect(parseDuration('4–5 h with Mürren')).toBe(270);
  });
  it('gives up on text it cannot read', () => {
    expect(parseDuration('')).toBeNull();
    expect(parseDuration('Half a day')).toBeNull();
  });
});

describe('parseHours', () => {
  it('reads the first opening range and the first "last" time', () => {
    expect(parseHours('10:00–18:00')).toEqual({ open: '10:00', close: '18:00' });
    expect(parseHours('10:00–17:00, last entry 16:00')).toEqual({ open: '10:00', close: '17:00', last: '16:00', lastLabel: 'Last entry' });
    expect(parseHours('First 08:10, last up 15:00, last down 16:30')).toEqual({ last: '15:00', lastLabel: 'Last up' });
    expect(parseHours('Any time')).toEqual({});
  });
});

describe('guessType', () => {
  it('guesses an icon type from the name', () => {
    expect(guessType('Grindelwald Terminal parking', '')).toBe('travel');
    expect(guessType('Rudolfs Christmas market, Inseli-Park', '')).toBe('market');
    expect(guessType('Swiss Museum of Transport', '')).toBe('museum');
    expect(guessType('Château de Chillon', '')).toBe('castle');
    expect(guessType('Iseltwald jetty on Lake Brienz', '')).toBe('water');
    expect(guessType('Pilatus by gondola and Dragon Ride', '')).toBe('mountain');
    expect(guessType('Les Planards alpine coaster', '')).toBe('fun');
    expect(guessType('Lion Monument', '')).toBe('town');
  });
});
