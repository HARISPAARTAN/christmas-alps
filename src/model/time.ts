import type { Min } from './types';

const pad = (n: number) => String(n).padStart(2, '0');

export function fmt(m: Min | null | undefined): string {
  if (m == null) return '—';
  const x = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(x / 60))}:${pad(x % 60)}`;
}

export function dtx(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${pad(r)}` : `${h} h`;
}

export function parseClock(s: string): Min {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) throw new Error(`Bad time: ${s}`);
  return Number(m[1]) * 60 + Number(m[2]);
}

export const roundUp = (m: number, step: number): number => Math.ceil(m / step) * step;
export const roundDown = (m: number, step: number): number => Math.floor(m / step) * step;
export const clampDay = (m: Min): Min => Math.min(1425, Math.max(0, m));
export const endOf = (s: { t: Min; dur: number }): Min => s.t + s.dur;

export function suggestStart(stops: { t: Min; dur: number }[]): Min {
  if (!stops.length) return 600;
  return clampDay(roundUp(Math.max(...stops.map(endOf)) + 15, 15));
}
