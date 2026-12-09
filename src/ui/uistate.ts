import { signal } from '@preact/signals';
import type { Filter } from '../model/activities';

export type Tab = 'plan' | 'acts' | 'check' | 'more';
export type View = { s: 'day'; n: number } | { s: 'act'; id: string } | { s: 'add' };
export type Sheet = { kind: 'addto'; actId: string } | { kind: 'versions'; n: number } | { kind: 'mymaps' };
export interface Toast {
  text: string;
  day?: number;
  undo?: () => void;
}

export const tab = signal<Tab>('plan');
export const stack = signal<View[]>([]);
export const area = signal('basel');
export const filter = signal<Filter>('all');
export const search = signal('');
export const expanded = signal<string | null>(null);
export const sheet = signal<Sheet | null>(null);
export const toast = signal<Toast | null>(null);

export const viewKey = (v: View | undefined, t: Tab): string =>
  !v ? t : v.s === 'day' ? `day-${v.n}` : v.s === 'act' ? `act-${v.id}` : 'add';

// One extra history entry stands for "there is something to go back to",
// so Android's back button closes a sheet or leaves a screen.
let trapped = false;
let swallow = false;
const deep = (): boolean => stack.value.length > 0 || sheet.value != null;

function settle(): void {
  if (typeof history === 'undefined') return;
  if (deep() && !trapped) {
    history.pushState({ alps: 1 }, '');
    trapped = true;
  } else if (!deep() && trapped) {
    trapped = false;
    swallow = true;
    history.back();
  }
}

function stepBack(): void {
  if (sheet.value) sheet.value = null;
  else if (stack.value.length) {
    stack.value = stack.value.slice(0, -1);
    expanded.value = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (swallow) {
      swallow = false;
      return;
    }
    trapped = false;
    stepBack();
    settle();
  });
}

export function back(): void {
  stepBack();
  settle();
}

export function push(v: View): void {
  stack.value = [...stack.value, v];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function replaceTop(v: View): void {
  stack.value = [...stack.value.slice(0, -1), v];
}

export function go(t: Tab): void {
  tab.value = t;
  stack.value = [];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function openDay(n: number): void {
  toast.value = null;
  tab.value = 'plan';
  stack.value = [{ s: 'day', n }];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function openActivities(areaId: string): void {
  area.value = areaId;
  search.value = '';
  filter.value = 'all';
  go('acts');
}

export function openSheet(s: Sheet): void {
  sheet.value = s;
  settle();
}

export function closeSheet(): void {
  sheet.value = null;
  settle();
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function showToast(text: string, day?: number, ms = 4000, undo?: () => void): void {
  clearTimeout(timer);
  toast.value = { text, day, undo };
  timer = setTimeout(() => {
    toast.value = null;
  }, ms);
}
