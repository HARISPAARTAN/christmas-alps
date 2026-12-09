import type { Activity, DayInfo, Min, Stop } from './types';
import { endOf, fmt } from './time';

export const ARRIVE_BY = 21 * 60 + 30;
export const CHECKOUT = 10 * 60;

export function stopWarnings(a: Activity | undefined, st: Stop, day: DayInfo, prevEnd: Min | null): string[] {
  const w: string[] = [];
  if (!a) return w;
  const end = endOf(st);
  if (a.status === 'closed') w.push('Closed on your dates');
  if (prevEnd != null && st.t < prevEnd) w.push(`Starts before the previous stop ends (${fmt(prevEnd)})`);
  if (a.open != null && st.t < a.open) w.push(`Opens at ${fmt(a.open)}`);
  if (a.close != null && st.t >= a.close) w.push(`Closed by then: closes at ${fmt(a.close)}`);
  else if (a.last != null && st.t > a.last) w.push(`${a.lastLabel ?? 'Last entry'} ${fmt(a.last)}, you arrive ${fmt(st.t)}`);
  else if (a.close != null && end > a.close) w.push(`Closes at ${fmt(a.close)}, you’d stay until ${fmt(end)}`);
  if (a.daylight && end > day.sunset) w.push(`Ends after sunset (${fmt(day.sunset)})`);
  return w;
}

export function dayWarnings(n: number, leave: Min | null, back: Min | null): string[] {
  const w: string[] = [];
  if (n === 1 && back != null && back > ARRIVE_BY) w.push('Arriving after 21:30: tell the host');
  if (n === 5 && leave != null && leave > CHECKOUT) w.push('Check-out is at 10:00');
  return w;
}
