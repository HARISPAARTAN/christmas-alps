import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = vi.hoisted(() => ({
  stored: undefined as unknown,
  saved: [] as unknown[],
  aside: [] as unknown[],
  fail: false,
  delays: [] as number[],
  loadThrows: 0,
  loadCalls: 0,
  saveAsideFails: false,
  loadDelay: 0,
  migrateThrows: false,
}));
vi.mock('../model/backup', async (orig) => {
  const real = await orig<typeof import('../model/backup')>();
  return {
    ...real,
    migrate: (...a: Parameters<typeof real.migrate>) => {
      if (mem.migrateThrows) throw new Error('boom');
      return real.migrate(...a);
    },
  };
});
vi.mock('./db', () => ({
  loadRaw: async () => {
    mem.loadCalls++;
    if (mem.loadDelay) await new Promise((r) => setTimeout(r, mem.loadDelay));
    if (mem.loadThrows > 0) {
      mem.loadThrows--;
      throw new Error('locked');
    }
    return mem.stored;
  },
  saveRaw: async (v: unknown) => {
    const d = mem.delays.shift();
    if (d) await new Promise((r) => setTimeout(r, d));
    if (mem.fail) throw new Error('full');
    mem.saved.push(v);
    mem.stored = v;
  },
  saveAside: async (v: unknown) => {
    if (mem.saveAsideFails) throw new Error('full');
    mem.aside.push(v);
  },
  askPersist: async () => true,
}));

import { boot, flushed, initialState, lookup, state, storageProblem } from './store';
import { addCheck, addToDay, applyVersion, changeEur, changeStop, removeStopUid, replaceAll, saveOwn, setDetails, toggleCheck } from './actions';
import { trip } from '../data';
import { blankForm } from '../model/activities';

beforeEach(async () => {
  mem.stored = undefined;
  mem.saved.length = 0;
  mem.aside.length = 0;
  mem.fail = false;
  mem.delays.length = 0;
  mem.loadThrows = 0;
  mem.loadCalls = 0;
  mem.saveAsideFails = false;
  mem.loadDelay = 0;
  mem.migrateThrows = false;
  await boot();
  state.value = initialState();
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

  it('writes saves in call order even when the first is slow', async () => {
    mem.delays.push(30, 0);
    changeEur(0.01);
    const first = state.value;
    changeEur(0.01);
    const second = state.value;
    await flushed();
    expect(mem.saved).toEqual([first, second]);
    expect(mem.stored).toBe(second);
  });
  it('recovers after a failed save: the next good save writes and clears the message', async () => {
    mem.fail = true;
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(storageProblem.value).toMatch(/couldn’t be saved/);
    mem.fail = false;
    setDetails({ farmAddress: 'y' });
    await flushed();
    expect(mem.saved.at(-1)).toBe(state.value);
    expect(storageProblem.value).toBeNull();
  });
  it('saves a restored backup with replaceAll', async () => {
    const restored = { ...initialState(), eur: 1.2 };
    replaceAll(restored);
    await flushed();
    expect(state.value).toBe(restored);
    expect(mem.saved.at(-1)).toBe(restored);
  });
  it('keeps an unreadable stored value aside, starts fresh, and keeps the warning after saving', async () => {
    mem.stored = 'garbage';
    await boot();
    expect(mem.aside).toEqual(['garbage']);
    expect(storageProblem.value).toMatch(/started fresh/);
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(1);
    expect(storageProblem.value).toMatch(/started fresh/);
  });
  it('blocks saves when an unreadable value could not be kept aside', async () => {
    mem.stored = 'garbage';
    mem.saveAsideFails = true;
    await boot();
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(0);
    expect(storageProblem.value).toMatch(/started fresh/);
  });
  it('never overwrites the stored plan when loading fails twice', async () => {
    mem.loadThrows = 2;
    mem.loadCalls = 0;
    await boot();
    expect(mem.loadCalls).toBe(2);
    expect(storageProblem.value).toMatch(/couldn’t be loaded/);
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(state.value.details.farmAddress).toBe('x');
    expect(mem.saved).toHaveLength(0);
    expect(storageProblem.value).toMatch(/couldn’t be loaded/);
  });
  it('retries a failed load once and then loads normally', async () => {
    mem.stored = { ...initialState(), eur: 1.1 };
    mem.loadThrows = 1;
    mem.loadCalls = 0;
    await boot();
    expect(mem.loadCalls).toBe(2);
    expect(state.value.eur).toBe(1.1);
    expect(storageProblem.value).toBeNull();
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(1);
  });
  it('shows the load warning again after a failed save is followed by a good one', async () => {
    mem.stored = 'garbage';
    await boot();
    mem.fail = true;
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(storageProblem.value).toMatch(/couldn’t be saved/);
    mem.fail = false;
    setDetails({ farmAddress: 'y' });
    await flushed();
    expect(storageProblem.value).toMatch(/started fresh/);
  });
  it('does not save while boot is still loading', async () => {
    mem.stored = { ...initialState(), eur: 1.1 };
    mem.loadDelay = 30;
    const booting = boot();
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(0);
    await booting;
    mem.loadDelay = 0;
    setDetails({ farmAddress: 'y' });
    await flushed();
    expect(mem.saved).toHaveLength(1);
  });
  it('treats a throw from migrate like an unreadable value', async () => {
    mem.stored = { ...initialState() };
    mem.migrateThrows = true;
    await boot();
    expect(mem.aside).toEqual([mem.stored]);
    expect(storageProblem.value).toMatch(/started fresh/);
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(1);
  });
  it('blocks saves when migrate throws and the value could not be kept aside', async () => {
    mem.stored = { ...initialState() };
    mem.migrateThrows = true;
    mem.saveAsideFails = true;
    await boot();
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(mem.saved).toHaveLength(0);
    expect(storageProblem.value).toMatch(/started fresh/);
  });
});
