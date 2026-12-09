import type { Activity } from '../../src/model/types';
import { dtx, parseClock } from '../../src/model/time';
import type { EnrichFile } from './enrich';
import type { AddAct, Overrides } from './overrides';
import type { Extracted } from './raw';

export type MergeInput = Pick<Overrides, 'remove' | 'groupArea' | 'areaFix' | 'text' | 'add'>;

const clock = (s?: string) => (s == null ? undefined : parseClock(s));

function drop<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export const fromAdd = (a: AddAct): Activity => drop({ ...a, open: clock(a.open), close: clock(a.close), last: clock(a.last) });

export function mergeActivities(ex: Pick<Extracted, 'acts'>, ov: MergeInput, en: EnrichFile): Activity[] {
  const removed = new Set(ov.remove);
  const merged = ex.acts.filter((r) => !removed.has(r.id)).map((r): Activity => {
    const e = en[r.id];
    if (!e) throw new Error(`${r.id}: no entry in data-src/enrich.json`);
    const fix = ov.text[r.id] ?? {};
    const note = fix.note ?? r.note;
    return drop({
      id: r.id,
      area: ov.areaFix[r.id] ?? ov.groupArea[r.group],
      type: e.type,
      name: fix.name ?? r.name,
      desc: fix.desc ?? r.desc,
      price: fix.price ?? r.price,
      amt: e.amt,
      cur: e.cur,
      est: e.est,
      student: e.student,
      dur: e.dur,
      durText: r.time || dtx(e.dur),
      hours: fix.hours ?? r.hours,
      open: clock(e.open),
      close: clock(e.close),
      last: clock(e.last),
      lastLabel: e.lastLabel,
      daylight: e.daylight,
      status: r.status,
      inPass: e.inPass,
      pass: e.pass,
      book: r.book,
      src: r.src,
      note: note || undefined,
      q: e.q,
      lat: e.lat,
      lon: e.lon,
      useCoords: e.useCoords,
    });
  });
  return [...merged, ...ov.add.map(fromAdd)];
}
