import { ACT_TYPES, type ActType, type Cur } from '../../src/model/types';
import { parseClock } from '../../src/model/time';

export interface EnrichEntry {
  type: ActType;
  amt: number;
  cur: Cur;
  dur: number;
  q: string;
  open?: string;
  close?: string;
  last?: string;
  lastLabel?: string;
  daylight?: boolean;
  inPass?: boolean;
  pass?: string;
  est?: boolean;
  student?: string;
  useCoords?: boolean;
  lat?: number;
  lon?: number;
  draft?: boolean;
}

export type EnrichFile = Record<string, EnrichEntry>;
export const ENRICH_PATH = 'data-src/enrich.json';

function clock(s: string | undefined): number | undefined {
  if (s == null) return undefined;
  if (!/^\d{2}:\d{2}$/.test(s)) return Number.NaN;
  try {
    return parseClock(s);
  } catch {
    return Number.NaN;
  }
}

const ok = (x: number | undefined): x is number => x != null && !Number.isNaN(x);

export function validateEntry(id: string, e: EnrichEntry): string[] {
  const p: string[] = [];
  if (!ACT_TYPES.includes(e.type)) p.push(`${id}: type "${e.type}" is not one of ${ACT_TYPES.join(', ')}`);
  if (typeof e.amt !== 'number' || !(e.amt >= 0)) p.push(`${id}: amt must be a number of 0 or more`);
  if (e.cur !== 'CHF' && e.cur !== 'EUR') p.push(`${id}: cur must be CHF or EUR`);
  if (!Number.isInteger(e.dur) || e.dur % 5 !== 0 || e.dur < 15 || e.dur > 600) p.push(`${id}: dur must be 15–600 minutes in steps of 5`);
  if (!e.q?.trim()) p.push(`${id}: q (the Maps search text) is empty`);
  const t = { open: clock(e.open), close: clock(e.close), last: clock(e.last) };
  for (const k of ['open', 'close', 'last'] as const) if (Number.isNaN(t[k])) p.push(`${id}: ${k} must be hh:mm`);
  if (ok(t.open) && ok(t.close) && t.open >= t.close) p.push(`${id}: open must be before close`);
  if (ok(t.last) && ok(t.open) && t.last < t.open) p.push(`${id}: last is before open`);
  if (ok(t.last) && ok(t.close) && t.last > t.close) p.push(`${id}: last is after close`);
  if ((e.last != null) !== (e.lastLabel != null)) p.push(`${id}: last and lastLabel go together`);
  if (e.pass && !(e.amt > 0)) p.push(`${id}: a shared pass needs its price in amt`);
  if (e.inPass && !(e.amt > 0)) p.push(`${id}: inPass needs the no-pass price in amt`);
  if ((e.lat == null) !== (e.lon == null)) p.push(`${id}: lat and lon go together`);
  if (e.draft) p.push(`${id}: still a draft, review it and remove "draft"`);
  return p;
}

export const validateEnrich = (file: EnrichFile): string[] => Object.entries(file).flatMap(([id, e]) => validateEntry(id, e));
