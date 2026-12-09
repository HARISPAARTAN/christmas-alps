import { signal } from '@preact/signals';
import type { AppState, Lookup } from '../model/types';
import { emptyPlan } from '../model/plan';
import { migrate } from '../model/backup';
import { baseAct, trip } from '../data';
import { askPersist, loadRaw, saveAside, saveRaw } from './db';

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
// Saves are blocked until the stored plan is loaded (or kept aside), so it is never overwritten.
let saveBlocked = false;
// Only a message that came from a failed save is cleared by a later good save.
let problemFromSave = false;
// The message from loading stays until the next boot; a good save puts it back.
let loadProblem: string | null = null;

export function update(fn: (s: AppState) => AppState): AppState {
  const next = fn(state.value);
  state.value = next;
  if (saveBlocked) return next;
  saving = saving.then(() => saveRaw(next)).then(
    () => {
      if (problemFromSave) {
        problemFromSave = false;
        storageProblem.value = loadProblem;
      }
    },
    () => {
      problemFromSave = true;
      storageProblem.value = 'Your changes couldn’t be saved: the phone may be out of space. Make a backup in More.';
    },
  );
  return next;
}

export const flushed = (): Promise<void> => saving;

export async function boot(): Promise<void> {
  saveBlocked = true;
  problemFromSave = false;
  loadProblem = null;
  let raw: unknown;
  let loaded = false;
  for (let attempt = 0; attempt < 2 && !loaded; attempt++) {
    try {
      raw = await loadRaw();
      loaded = true;
    } catch {
      // retry once
    }
  }
  if (!loaded) {
    loadProblem = 'The saved plan couldn’t be loaded. Changes may not be kept.';
    storageProblem.value = loadProblem;
  } else if (raw == null) {
    saveBlocked = false;
  } else {
    let s: AppState | null = null;
    try {
      s = migrate(raw, initialState());
    } catch {
      s = null;
    }
    if (s) {
      state.value = s;
      saveBlocked = false;
    } else {
      try {
        await saveAside(raw);
        saveBlocked = false;
      } catch {
        // stay blocked
      }
      loadProblem = 'The saved plan couldn’t be read, so the app started fresh.';
      storageProblem.value = loadProblem;
    }
  }
  void askPersist();
}
