import { describe, expect, it } from 'vitest';
import { clampDay, dtx, endOf, fmt, parseClock, roundDown, roundUp, suggestStart } from './time';

describe('fmt', () => {
  it('formats minutes as 24-hour time', () => {
    expect(fmt(0)).toBe('00:00');
    expect(fmt(570)).toBe('09:30');
    expect(fmt(1439)).toBe('23:59');
  });
  it('wraps around midnight', () => {
    expect(fmt(1455)).toBe('00:15');
    expect(fmt(-30)).toBe('23:30');
  });
  it('shows a dash when there is no time', () => {
    expect(fmt(null)).toBe('—');
    expect(fmt(undefined)).toBe('—');
  });
});

describe('dtx', () => {
  it('writes durations the way the mock does', () => {
    expect(dtx(45)).toBe('45 min');
    expect(dtx(60)).toBe('1 h');
    expect(dtx(90)).toBe('1 h 30');
    expect(dtx(125)).toBe('2 h 05');
  });
});

describe('parseClock', () => {
  it('reads hh:mm and h:mm', () => {
    expect(parseClock('09:30')).toBe(570);
    expect(parseClock('9:05')).toBe(545);
  });
  it('refuses anything else', () => {
    expect(() => parseClock('25:00')).toThrow('Bad time');
    expect(() => parseClock('noon')).toThrow('Bad time');
  });
});

describe('rounding and limits', () => {
  it('rounds to a step', () => {
    expect(roundUp(1151, 5)).toBe(1155);
    expect(roundUp(1150, 5)).toBe(1150);
    expect(roundDown(489, 5)).toBe(485);
  });
  it('keeps times inside the day', () => {
    expect(clampDay(-5)).toBe(0);
    expect(clampDay(1500)).toBe(1425);
  });
  it('computes where a stop ends', () => {
    expect(endOf({ t: 600, dur: 45 })).toBe(645);
  });
});

describe('suggestStart', () => {
  it('starts an empty day at 10:00', () => {
    expect(suggestStart([])).toBe(600);
  });
  it('starts 15 minutes after the last stop ends, on the next quarter hour', () => {
    expect(suggestStart([{ t: 600, dur: 70 }])).toBe(690);
    expect(suggestStart([{ t: 600, dur: 60 }, { t: 540, dur: 30 }])).toBe(675);
  });
});

describe('suggestStart late in the day', () => {
  it('never goes past the last allowed start', () => {
    expect(suggestStart([{ t: 1380, dur: 60 }])).toBe(1425);
  });
});
