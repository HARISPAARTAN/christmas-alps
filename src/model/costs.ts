import type { Cur, Lookup, Stop } from './types';

export const num = (n: number): string => (n % 1 ? n.toFixed(2) : String(n));
export const money = (n: number): string => Math.round(n).toLocaleString('en-US');
export const priceTag = (a: { amt: number; cur: Cur }): string => (a.cur === 'EUR' ? '€' : 'CHF ') + num(a.amt);
export const toChf = (amt: number, cur: Cur, eur: number): number => (cur === 'EUR' ? amt * eur : amt);

export interface StopCost {
  cost: number;
  text: string;
}

export interface DayCosts {
  items: StopCost[];
  total: number;
  noPass: number;
}

export function dayCosts(stops: Stop[], lookup: Lookup, eur: number): DayCosts {
  const seen = new Set<string>();
  let total = 0;
  let noPass = 0;
  const items = stops.map((st): StopCost => {
    const a = lookup(st.act);
    if (!a || a.fixed || a.noCost) return { cost: 0, text: '' };
    if (a.status === 'closed') return { cost: 0, text: 'Closed' };
    if (a.inPass) {
      noPass += a.cur === 'EUR' ? a.amt : a.amt / eur;
      return { cost: 0, text: 'In your pass' };
    }
    if (!a.amt) return { cost: 0, text: 'Free' };
    if (a.pass && seen.has(a.pass)) return { cost: 0, text: 'In the pass' };
    if (a.pass) seen.add(a.pass);
    const cost = toChf(a.amt, a.cur, eur);
    total += cost;
    return { cost, text: priceTag(a) };
  });
  return { items, total, noPass: Math.round(noPass * 100) / 100 };
}

export function noPassText(noPass: number, name: string): string {
  const who = name.trim();
  return who
    ? `${who}, without the Mont Blanc pass, pays €${num(noPass)} more today.`
    : `The one without the pass pays €${num(noPass)} more today.`;
}
