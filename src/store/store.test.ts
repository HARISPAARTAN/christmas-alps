import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = vi.hoisted(() => ({ stored: undefined as unknown, saved: [] as unknown[], fail: false }));
vi.mock('./db', () => ({
  loadRaw: async () => mem.stored,
  saveRaw: async (v: unknown) => {
    if (mem.fail) throw new Error('full');
    mem.saved.push(v);
  },
  askPersist: async () => true,
}));

import { boot, flushed, initialState, lookup, state, storageProblem } from './store';
import { addCheck, addToDay, applyVersion, changeEur, changeStop, removeStopUid, saveOwn, setDetails, toggleCheck } from './actions';
import { trip } from '../data';
import { blankForm } from '../model/activities';

beforeEach(() => {
  state.value = initialState();
  mem.saved.length = 0;
  mem.fail = false;
  storageProblem.value = null;
});

describe('store', () => {
  it('starts with empty days, the checklist and the default euro rate', () => {
    const s = initialState();
    expect(Object.values(s.plans).every((p) => p.stops.length === 0)).toBe(true);
    expect(s.checks).toHaveLength(trip.checks.length);
    expect(s.eur).toBe(0.94);
  });
  it('saves after every change, in order', async () => {
    applyVersion(2, trip.versions.find((x) => x.day === 2 && x.id === 'v1')!);
    changeStop(2, state.value.plans[2].stops[0].uid, 'later');
    await flushed();
    expect(mem.saved).toHaveLength(2);
    expect(mem.saved[1]).toBe(state.value);
    expect(state.value.plans[2]).toMatchObject({ tpl: 'v1', edited: true });
  });
  it('adds a stop at the suggested start, using the activity’s usual time', () => {
    const a = trip.acts[0];
    expect(addToDay(3, a.id)).toBe(600);
    expect(state.value.plans[3].stops[0]).toMatchObject({ act: a.id, t: 600, dur: a.dur });
    removeStopUid(3, state.value.plans[3].stops[0].uid);
    expect(state.value.plans[3].stops).toEqual([]);
  });
  it('keeps the euro rate between 0.50 and 1.50', () => {
    for (let i = 0; i < 80; i++) changeEur(0.01);
    expect(state.value.eur).toBe(1.5);
  });
  it('ticks and adds checklist items, refusing empty ones', () => {
    toggleCheck(state.value.checks[0].id);
    expect(state.value.checks[0].done).toBe(true);
    expect(addCheck('  ')).toBe(false);
    expect(addCheck('Buy snow chains')).toBe(true);
    expect(state.value.checks.at(-1)).toMatchObject({ text: 'Buy snow chains', when: 'Added by you', done: false });
  });
  it('saves own activities and finds them by id', () => {
    const a = saveOwn({ ...blankForm('grw'), name: 'Fondue' });
    expect(typeof a).toBe('object');
    expect(lookup((a as { id: string }).id)?.name).toBe('Fondue');
    expect(saveOwn(blankForm('grw'))).toBe('Give it a name first.');
  });
  it('says so when saving fails', async () => {
    mem.fail = true;
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(storageProblem.value).toMatch(/couldn’t be saved/);
  });
  it('loads saved data on start, and starts fresh from data it can’t read', async () => {
    mem.stored = { ...initialState(), eur: 1.1 };
    await boot();
    expect(state.value.eur).toBe(1.1);
    mem.stored = 'garbage';
    state.value = initialState();
    await boot();
    expect(state.value.eur).toBe(0.94);
    expect(storageProblem.value).toMatch(/started fresh/);
  });
});
