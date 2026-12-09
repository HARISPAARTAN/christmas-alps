import { ACT_TYPES } from './types';
import type { AppState } from './types';

export const SCHEMA = 1;
const APP = 'christmas-alps';

export type ParseResult = { ok: true; state: AppState } | { ok: false; error: string };

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string';
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const isNumOrNull = (x: unknown) => x === null || isNum(x);
const isFull = (x: unknown): x is string => isStr(x) && x !== '';

function goodStop(st: unknown): boolean {
  return isObj(st) && isFull(st.uid) && isFull(st.act) && isNum(st.t) && st.t >= 0 && st.t <= 1439
    && isNum(st.dur) && st.dur >= 0 && typeof st.walk === 'boolean';
}

function goodOwn(a: unknown): boolean {
  return isObj(a) && ['id', 'area', 'name', 'desc', 'price', 'durText', 'hours', 'q'].every((k) => isStr(a[k]))
    && isStr(a.type) && (ACT_TYPES as string[]).includes(a.type) && a.own === true
    && isNum(a.amt) && a.amt >= 0 && (a.cur === 'CHF' || a.cur === 'EUR')
    && isNum(a.dur) && a.dur > 0 && (a.status === 'open' || a.status === 'closed' || a.status === 'unconfirmed')
    && (a.link === undefined || isStr(a.link));
}

export function toBackup(state: AppState, now: Date = new Date()): string {
  return JSON.stringify({ app: APP, schema: SCHEMA, saved: now.toISOString(), state }, null, 1);
}

export function validateState(s: unknown): string | null {
  if (!isObj(s)) return 'The backup has no trip data in it.';
  if (!isObj(s.plans)) return 'The backup has no day plans.';
  for (const n of [1, 2, 3, 4, 5]) {
    const p = s.plans[n];
    if (!isObj(p) || !Array.isArray(p.stops)) return `The backup is missing Day ${n}.`;
    if (!(p.tpl === null || isStr(p.tpl)) || typeof p.edited !== 'boolean'
      || !isNumOrNull(p.leave) || !isNumOrNull(p.back) || !isNumOrNull(p.start) || !isNumOrNull(p.end)) {
      return `The backup is missing Day ${n}.`;
    }
    if (!p.stops.every(goodStop) || new Set(p.stops.map((st: { uid: string }) => st.uid)).size !== p.stops.length) {
      return `Day ${n} has a broken stop.`;
    }
  }
  if (!isObj(s.notes) || ![1, 2, 3, 4, 5].every((n) => isStr((s.notes as Record<number, unknown>)[n]))) return 'The backup’s day notes are broken.';
  if (!Array.isArray(s.checks) || !s.checks.every((c) => isObj(c) && isStr(c.id) && isStr(c.text) && isStr(c.when) && typeof c.done === 'boolean')) {
    return 'The backup’s checklist is broken.';
  }
  if (!Array.isArray(s.custom) || !s.custom.every(goodOwn)) {
    return 'The backup’s own activities are broken.';
  }
  if (!isNum(s.eur) || s.eur < 0.5 || s.eur > 1.5) return 'The backup’s euro rate is broken.';
  const d = s.details;
  if (!isObj(d) || !isStr(d.farmAddress) || !isStr(d.noPassName) || !isStr(d.bookingNotes)) return 'The backup’s trip details are broken.';
  return null;
}

function merge(raw: Record<string, unknown>, defaults: AppState): Record<string, unknown> {
  return {
    ...defaults,
    ...raw,
    schema: 1,
    details: { ...defaults.details, ...(isObj(raw.details) ? raw.details : {}) },
  };
}

export function migrate(raw: unknown, defaults: AppState): AppState | null {
  if (!isObj(raw)) return null;
  const m = merge(raw, defaults);
  return validateState(m) ? null : (m as unknown as AppState);
}

export function parseBackup(text: string, defaults: AppState): ParseResult {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file couldn’t be read as a backup.' };
  }
  if (!isObj(file) || file.app !== APP) return { ok: false, error: 'This file isn’t a Christmas Alps backup.' };
  if (!isNum(file.schema) || !Number.isInteger(file.schema) || file.schema < 1) return { ok: false, error: 'This file isn’t a Christmas Alps backup.' };
  if (file.schema > SCHEMA) return { ok: false, error: 'This backup is from a newer version of the app.' };
  if (!isObj(file.state)) return { ok: false, error: 'The backup has no trip data in it.' };
  const m = merge(file.state, defaults);
  const error = validateState(m);
  return error ? { ok: false, error } : { ok: true, state: m as unknown as AppState };
}
