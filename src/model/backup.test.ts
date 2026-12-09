import { describe, expect, it } from 'vitest';
import type { AppState } from './types';
import { emptyPlan } from './plan';
import { migrate, parseBackup, toBackup } from './backup';

const defaults = (): AppState => ({
  schema: 1,
  plans: { 1: emptyPlan(), 2: emptyPlan(), 3: emptyPlan(), 4: emptyPlan(), 5: emptyPlan() },
  notes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
  checks: [{ id: 'c01', text: 'Pack', when: 'Before 22 Dec', done: false }],
  custom: [],
  eur: 0.94,
  details: { farmAddress: '', noPassName: '', bookingNotes: '' },
});
const full = (): AppState => {
  const s = defaults();
  s.plans[2] = { tpl: 'v1', edited: true, leave: 485, back: 1155, start: 570, end: 902, stops: [{ uid: 'u1', act: 'lion-monument', t: 795, dur: 30, walk: true }] };
  s.notes[2] = 'Park at P2';
  s.checks[0].done = true;
  s.custom = [{
    id: 'own-1', area: 'luz', type: 'town', own: true, name: 'Fondue', desc: 'Added by you.', price: 'Free', amt: 0,
    cur: 'CHF', dur: 60, durText: '1 h', hours: 'Not checked yet', status: 'unconfirmed', q: 'Fondue',
  }];
  s.eur = 0.97;
  s.details = { farmAddress: 'Farm road 1', noPassName: 'Sam', bookingNotes: 'Car at 10:00' };
  return s;
};
const file = (state: unknown, extra: object = {}) => JSON.stringify({ app: 'christmas-alps', schema: 1, saved: '', state, ...extra });

describe('backup round trip', () => {
  it('restores exactly what was saved', () => {
    const text = toBackup(full(), new Date('2026-12-20T08:00:00Z'));
    expect(JSON.parse(text)).toMatchObject({ app: 'christmas-alps', schema: 1, saved: '2026-12-20T08:00:00.000Z' });
    expect(parseBackup(text, defaults())).toEqual({ ok: true, state: full() });
  });
});

describe('refusing bad files', () => {
  it('refuses something that is not JSON', () => {
    expect(parseBackup('PK\u0003\u0004', defaults())).toEqual({ ok: false, error: 'This file couldn’t be read as a backup.' });
  });
  it("refuses another app's file", () => {
    expect(parseBackup(JSON.stringify({ app: 'other' }), defaults())).toEqual({ ok: false, error: 'This file isn’t a Christmas Alps backup.' });
  });
  it('refuses a backup from a newer app', () => {
    expect(parseBackup(file(full(), { schema: 2 }), defaults())).toEqual({ ok: false, error: 'This backup is from a newer version of the app.' });
  });
  it('names a missing day', () => {
    const s = full() as unknown as { plans: Record<string, unknown> };
    delete s.plans[3];
    expect(parseBackup(file(s), defaults())).toEqual({ ok: false, error: 'The backup is missing Day 3.' });
  });
  it('names a day with a broken stop', () => {
    const s = full();
    (s.plans[2].stops[0] as unknown as { t: string }).t = 'noon';
    expect(parseBackup(file(s), defaults())).toEqual({ ok: false, error: 'Day 2 has a broken stop.' });
  });
  it('refuses a broken euro rate', () => {
    expect(parseBackup(file({ ...full(), eur: 9 }), defaults())).toEqual({ ok: false, error: 'The backup’s euro rate is broken.' });
  });
});

describe('migrate', () => {
  it('fills in parts an older save does not have', () => {
    const old: Partial<AppState> = { ...full() };
    delete old.details;
    delete old.custom;
    expect(migrate(old, defaults())).toEqual({ ...full(), details: defaults().details, custom: [] });
  });
  it('gives up on something that is not saved app data', () => {
    expect(migrate('hello', defaults())).toBeNull();
    expect(migrate({ plans: 'x' }, defaults())).toBeNull();
  });
});
