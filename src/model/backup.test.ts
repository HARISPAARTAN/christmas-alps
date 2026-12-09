import { describe, expect, it } from 'vitest';
import type { AppState } from './types';
import { addStop, emptyPlan, fromVersion } from './plan';
import { makeOwnActivity } from './activities';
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

type Loose = { plans: Record<number, Record<string, unknown>>; notes: Record<number, unknown>; custom: Record<string, unknown>[] };
const bad = (mut: (s: Loose) => void) => {
  const s = full() as unknown as Loose;
  mut(s);
  return parseBackup(file(s), defaults());
};
const stop = (s: Loose) => (s.plans[2].stops as Record<string, unknown>[])[0];

describe('deep validation', () => {
  it.each([
    ['tpl', 5], ['edited', 'yes'], ['leave', '8:00'], ['back', true], ['start', {}], ['end', 'x'],
  ])('rejects a day plan with a bad %s', (k, v) => {
    expect(bad((s) => { s.plans[4][k] = v; }).ok).toBe(false);
  });
  it('rejects a day plan with infinite time', () => {
    const s = full() as unknown as Loose;
    s.plans[1].leave = 1e999;
    expect(parseBackup(file(s).replace('"leave":null', '"leave":1e999'), defaults()).ok).toBe(false);
  });
  it.each([
    ['uid', ''], ['uid', 7], ['act', ''], ['act', null], ['t', -1], ['t', 1440], ['dur', -5], ['dur', '30'], ['walk', 1],
  ])('rejects a stop with bad %s', (k, v) => {
    expect(bad((s) => { stop(s)[k] = v; }).ok).toBe(false);
  });
  it('rejects duplicate stop uids in a day', () => {
    expect(bad((s) => { (s.plans[2].stops as unknown[]).push({ ...stop(s) }); }).ok).toBe(false);
  });
  it('rejects a non-string note', () => {
    expect(bad((s) => { s.notes[3] = 5; }).ok).toBe(false);
  });
  it.each([
    ['area', 1], ['name', 5], ['desc', null], ['price', 1], ['durText', 1], ['hours', 1], ['q', 1],
    ['type', 'spaceship'], ['own', false], ['amt', -1], ['amt', '0'], ['cur', 'USD'], ['dur', 0], ['dur', '60'],
    ['status', 'maybe'], ['link', 5], ['id', 3],
  ])('rejects a custom activity with bad %s', (k, v) => {
    expect(bad((s) => { s.custom[0][k] = v; }).ok).toBe(false);
  });
  it.each([undefined, 0, 1.5, '1', -1])('rejects schema %s', (schema) => {
    expect(parseBackup(file(full(), { schema }), defaults()).ok).toBe(false);
  });
  it('accepts what the app itself builds', () => {
    const s = full();
    let n = 0;
    const uid = () => `u${++n}`;
    const v = { id: 'v1', day: 2, label: 'A', title: 'T', desc: 'D', leave: 485, back: 1155, stops: [['lion-monument', 570, 60, 1]] } as never;
    s.plans[2] = addStop(fromVersion(v, uid), 'x', 700, 30, uid);
    const own = makeOwnActivity({ name: 'Fondue', area: 'luz', price: '12.5', dur: '90', link: 'https://x.ch', note: '' }, 'own-2');
    expect(typeof own).toBe('object');
    s.custom = [own as never, ...s.custom];
    expect(parseBackup(file(s), defaults())).toEqual({ ok: true, state: s });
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
