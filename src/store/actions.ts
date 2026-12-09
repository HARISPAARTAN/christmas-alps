import type { Activity, AppState, DayPlan, Min, Version } from '../model/types';
import { addStop, editStop, fromVersion, moveStop, newUid, removeStop, type StopEdit } from '../model/plan';
import { clampDay, suggestStart } from '../model/time';
import { makeOwnActivity, type OwnForm } from '../model/activities';
import { lookup, state, update } from './store';

const setPlan = (s: AppState, n: number, p: DayPlan): AppState => ({ ...s, plans: { ...s.plans, [n]: p } });

export function applyVersion(n: number, v: Version): void {
  update((s) => setPlan(s, n, fromVersion(v)));
}

export function restorePlan(n: number, plan: DayPlan): void {
  update((s) => setPlan(s, n, plan));
}

export function changeStop(n: number, uid: string, edit: StopEdit): void {
  update((s) => setPlan(s, n, editStop(s.plans[n], uid, edit)));
}

export function moveStopAt(n: number, index: number, dir: -1 | 1): void {
  update((s) => setPlan(s, n, moveStop(s.plans[n], index, dir)));
}

export function removeStopUid(n: number, uid: string): void {
  update((s) => setPlan(s, n, removeStop(s.plans[n], uid)));
}

export function addToDay(n: number, actId: string): Min {
  const t = clampDay(suggestStart(state.value.plans[n].stops));
  const dur = lookup(actId)?.dur ?? 60;
  update((s) => setPlan(s, n, addStop(s.plans[n], actId, t, dur)));
  return t;
}

export function setNote(n: number, text: string): void {
  update((s) => ({ ...s, notes: { ...s.notes, [n]: text } }));
}

export function toggleCheck(id: string): void {
  update((s) => ({ ...s, checks: s.checks.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) }));
}

export function addCheck(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  update((s) => ({ ...s, checks: [...s.checks, { id: `c-${newUid()}`, text: t, when: 'Added by you', done: false }] }));
  return true;
}

export function changeEur(delta: number): void {
  update((s) => ({ ...s, eur: Math.min(1.5, Math.max(0.5, Math.round((s.eur + delta) * 100) / 100)) }));
}

export function saveOwn(form: OwnForm): Activity | string {
  const a = makeOwnActivity(form, `own-${newUid()}`);
  if (typeof a === 'string') return a;
  update((s) => ({ ...s, custom: [...s.custom, a] }));
  return a;
}

export function setDetails(d: Partial<AppState['details']>): void {
  update((s) => ({ ...s, details: { ...s.details, ...d } }));
}

export function replaceAll(next: AppState): void {
  update(() => next);
}
