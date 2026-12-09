import { signal } from '@preact/signals';
import type { AppState, Lookup } from '../model/types';
import { emptyPlan } from '../model/plan';
import { migrate } from '../model/backup';
import { baseAct, trip } from '../data';
import { askPersist, loadRaw, saveRaw } from './db';

export function initialState(): AppState {
  return {
    schema: 1,
    plans: { 1: emptyPlan(), 2: emptyPlan(), 3: emptyPlan(), 4: emptyPlan(), 5: emptyPlan() },
    notes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
    checks: trip.checks.map((c) => ({ ...c, done: false })),
    custom: [],
    eur: 0.94,
    details: { farmAddress: '', noPassName: '', bookingNotes: '' },
  };
}

export const state = signal<AppState>(initialState());
export const storageProblem = signal<string | null>(null);

export const lookup: Lookup = (id) => baseAct(id) ?? state.value.custom.find((a) => a.id === id);

let saving: Promise<void> = Promise.resolve();

export function update(fn: (s: AppState) => AppState): AppState {
  const next = fn(state.value);
  state.value = next;
  saving = saving.then(() => saveRaw(next)).then(
    () => { storageProblem.value = null; },
    () => { storageProblem.value = 'Your changes couldn’t be saved: the phone may be out of space. Make a backup in More.'; },
  );
  return next;
}

export const flushed = (): Promise<void> => saving;

export async function boot(): Promise<void> {
  try {
    const raw = await loadRaw();
    if (raw != null) {
      const s = migrate(raw, initialState());
      if (s) state.value = s;
      else storageProblem.value = 'The saved plan couldn’t be read, so the app started fresh.';
    }
  } catch {
    storageProblem.value = 'The saved plan couldn’t be loaded. Changes may not be kept.';
  }
  void askPersist();
}
