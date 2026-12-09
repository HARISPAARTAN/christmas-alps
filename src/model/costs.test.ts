import { describe, expect, it } from 'vitest';
import type { Activity, Stop } from './types';
import { dayCosts, money, noPassText, num, priceTag, toChf } from './costs';

const base: Activity = {
  id: '', area: 'a', type: 'town', name: '', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: '',
};
const acts: Record<string, Activity> = {
  chf30: { ...base, id: 'chf30', amt: 30 },
  eur10: { ...base, id: 'eur10', amt: 10, cur: 'EUR' },
  free: { ...base, id: 'free' },
  closed: { ...base, id: 'closed', status: 'closed', amt: 15 },
  pass1: { ...base, id: 'pass1', inPass: true, amt: 60, cur: 'EUR' },
  pass2: { ...base, id: 'pass2', inPass: true, amt: 51.3, cur: 'EUR' },
  jp1: { ...base, id: 'jp1', pass: 'jp', amt: 64 },
  jp2: { ...base, id: 'jp2', pass: 'jp', amt: 64 },
  pickup: { ...base, id: 'pickup', fixed: true },
  shop: { ...base, id: 'shop', noCost: true },
};
const lookup = (id: string): Activity | undefined => acts[id];
const stops = (...ids: string[]): Stop[] => ids.map((act, i) => ({ uid: `u${i}`, act, t: 600 + i * 60, dur: 45, walk: false }));

describe('price text', () => {
  it('writes amounts in their currency', () => {
    expect(priceTag({ amt: 30, cur: 'CHF' })).toBe('CHF 30');
    expect(priceTag({ amt: 51.3, cur: 'EUR' })).toBe('€51.30');
    expect(num(7)).toBe('7');
    expect(money(1234.5)).toBe('1,235');
  });
  it('converts euros to francs at the given rate', () => {
    expect(toChf(10, 'EUR', 0.94)).toBeCloseTo(9.4);
    expect(toChf(10, 'CHF', 0.94)).toBe(10);
  });
});

describe('dayCosts', () => {
  it('adds up per-person prices in CHF', () => {
    const c = dayCosts(stops('chf30', 'eur10', 'free'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['CHF 30', '€10', 'Free']);
    expect(c.total).toBeCloseTo(39.4);
  });
  it('shows closed places and costs them nothing', () => {
    expect(dayCosts(stops('closed'), lookup, 0.94).items[0]).toEqual({ cost: 0, text: 'Closed' });
  });
  it('puts Mont Blanc pass stops at 0 and adds up what the one without a pass pays', () => {
    const c = dayCosts(stops('pass1', 'pass2'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['In your pass', 'In your pass']);
    expect(c.total).toBe(0);
    expect(c.noPass).toBe(111.3);
  });
  it('counts a shared pass once per day', () => {
    const c = dayCosts(stops('jp1', 'jp2'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['CHF 64', 'In the pass']);
    expect(c.total).toBe(64);
  });
  it('shows no price for fixed-time stops, grocery stops and unknown places', () => {
    expect(dayCosts(stops('pickup', 'shop', 'gone'), lookup, 0.94).items.map((i) => i.text)).toEqual(['', '', '']);
  });
});

describe('noPassText', () => {
  it('uses the name from Trip details when there is one', () => {
    expect(noPassText(60, 'Sam')).toBe('Sam, without the Mont Blanc pass, pays €60 more today.');
  });
  it('says "the one without the pass" until a name is set', () => {
    expect(noPassText(111.3, ' ')).toBe('The one without the pass pays €111.30 more today.');
  });
});
