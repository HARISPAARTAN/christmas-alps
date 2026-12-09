import type { Activity, Area, DayPlan } from './types';
import { dtx } from './time';
import { num } from './costs';

export type Filter = 'all' | 'free' | 'open' | 'notplanned';

export function plannedDays(plans: Record<number, DayPlan>): Map<string, number[]> {
  const m = new Map<string, number[]>();
  for (const n of [1, 2, 3, 4, 5]) {
    for (const s of plans[n]?.stops ?? []) {
      const l = m.get(s.act) ?? [];
      if (!l.includes(n)) l.push(n);
      m.set(s.act, l);
    }
  }
  return m;
}

export const plannedText = (days: number[] | undefined): string => (days?.length ? `In Day ${days.join(' & ')}` : '');

export function filterActs(
  all: Activity[],
  o: { area: string; filter: Filter; search: string },
  planned: Map<string, number[]>,
): Activity[] {
  const q = o.search.trim().toLowerCase();
  let list = q ? all.filter((a) => `${a.name} ${a.desc}`.toLowerCase().includes(q)) : all.filter((a) => a.area === o.area);
  if (o.filter === 'free') list = list.filter((a) => !a.amt && a.status !== 'closed' && !a.fixed && !a.noCost);
  if (o.filter === 'open') list = list.filter((a) => a.status === 'open');
  if (o.filter === 'notplanned') list = list.filter((a) => !planned.has(a.id) && a.status !== 'closed');
  return list;
}

export function statusText(a: Activity, area: Area | undefined): string {
  if (a.own) return 'Added by you';
  if (a.fixed) return 'Fixed time';
  const on = area?.on ?? 'your date';
  if (a.status === 'open') return `Open on ${on}`;
  if (a.status === 'closed') return `Closed on ${on}`;
  return 'Not confirmed on your date';
}

export interface OwnForm {
  name: string;
  area: string;
  price: string;
  dur: string;
  link: string;
  note: string;
}

export const blankForm = (area: string): OwnForm => ({ name: '', area, price: '', dur: '60', link: '', note: '' });

export function makeOwnActivity(f: OwnForm, id: string): Activity | string {
  const name = f.name.trim();
  if (!name) return 'Give it a name first.';
  const typed = f.price.trim();
  const amt = Number.parseFloat(typed.replace(',', '.'));
  if (typed && (!Number.isFinite(amt) || amt < 0)) return 'The price should be a number, like 12.50.';
  const price = typed && amt > 0 ? amt : 0;
  const durIn = Number.parseInt(f.dur, 10);
  const dur = Number.isFinite(durIn) ? Math.min(600, Math.max(15, Math.round(durIn / 5) * 5)) : 60;
  const link = f.link.trim();
  return {
    id, area: f.area, type: 'town', own: true, name,
    desc: f.note.trim() || 'Added by you.',
    price: price ? `CHF ${num(price)}` : 'Free', amt: price, cur: 'CHF',
    dur, durText: dtx(dur), hours: 'Not checked yet', status: 'unconfirmed', q: name,
    ...(link ? { link } : {}),
  };
}
