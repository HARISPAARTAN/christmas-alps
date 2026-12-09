import type { DayPlan, Min, Stop, Version } from './types';
import { clampDay, endOf, roundDown, roundUp } from './time';

let counter = 0;
export const newUid = (): string => `s${Date.now().toString(36)}${(counter++).toString(36)}`;

export const emptyPlan = (): DayPlan => ({
  tpl: null, edited: false, leave: null, back: null, start: null, end: null, stops: [],
});

export function fromVersion(v: Version, uid: () => string = newUid): DayPlan {
  const stops: Stop[] = v.stops.map(([act, t, dur, walk]) => ({ uid: uid(), act, t, dur, walk: walk === 1 }));
  return {
    tpl: v.id, edited: false, leave: v.leave, back: v.back,
    start: Math.min(...stops.map((s) => s.t)),
    end: Math.max(...stops.map(endOf)),
    stops,
  };
}

function withStops(p: DayPlan, stops: Stop[]): DayPlan {
  if (!stops.length) return emptyPlan();
  return { ...p, edited: p.tpl != null, stops };
}

export function addStop(p: DayPlan, act: string, t: Min, dur: number, uid: () => string = newUid): DayPlan {
  return withStops(p, [...p.stops, { uid: uid(), act, t, dur, walk: false }]);
}

export type StopEdit = 'earlier' | 'later' | 'shorter' | 'longer' | 'walk';

export function editStop(p: DayPlan, uid: string, edit: StopEdit): DayPlan {
  return withStops(p, p.stops.map((s): Stop => {
    if (s.uid !== uid) return s;
    switch (edit) {
      case 'earlier': return { ...s, t: clampDay(s.t - 15) };
      case 'later': return { ...s, t: clampDay(s.t + 15) };
      case 'shorter': return { ...s, dur: Math.max(15, s.dur - 15) };
      case 'longer': return { ...s, dur: Math.min(720, s.dur + 15) };
      case 'walk': return { ...s, walk: !s.walk };
    }
  }));
}

export function moveStop(p: DayPlan, index: number, dir: -1 | 1): DayPlan {
  const j = index + dir;
  if (index < 0 || index >= p.stops.length || j < 0 || j >= p.stops.length) return p;
  const lo = Math.min(index, j);
  const hi = Math.max(index, j);
  const st = p.stops.slice();
  const a = { ...st[lo] };
  const b = { ...st[hi] };
  const gap = Math.max(15, b.t - endOf(a));
  b.t = a.t;
  a.t = clampDay(endOf(b) + gap);
  st[lo] = b;
  st[hi] = a;
  return withStops(p, st);
}

export function removeStop(p: DayPlan, uid: string): DayPlan {
  return withStops(p, p.stops.filter((s) => s.uid !== uid));
}

export function leaveBack(p: DayPlan): { leave: Min | null; back: Min | null } {
  if (!p.stops.length) return { leave: null, back: null };
  const first = Math.min(...p.stops.map((s) => s.t));
  const last = Math.max(...p.stops.map(endOf));
  const leave = p.leave != null && p.start != null ? p.leave - Math.max(0, p.start - first) : first - 60;
  const back = p.back != null && p.end != null ? p.back + Math.max(0, last - p.end) : last + 60;
  return { leave, back };
}

export function versionsFor(n: number, versions: Version[], plans: Record<number, DayPlan>): Version[] {
  const list = versions.filter((v) => v.day === n);
  if (n !== 5) return list;
  const after = plans[4]?.tpl ?? 'v1';
  const match = list.filter((v) => v.after === after);
  return match.length ? match : list.filter((v) => v.after === 'v1');
}

export const findVersion = (versions: Version[], n: number, id: string | null): Version | undefined =>
  id == null ? undefined : versions.find((v) => v.day === n && v.id === id);

export const winterDrive = (seconds: number): number => Math.ceil((seconds * 11) / 600 - 1e-9);

export const versionLeave = (firstStart: Min, drive: number, france: boolean): Min =>
  roundDown(firstStart - drive - 15 - (france ? 15 : 0), 5);

export const versionBack = (lastEnd: Min, drive: number, france: boolean): Min =>
  roundUp(lastEnd + drive + 10 + (france ? 15 : 0), 5);
