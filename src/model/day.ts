import type { DayInfo, DayPlan, Lookup, Min, TripDetails, Version } from './types';
import { dtx, endOf, fmt } from './time';
import { findVersion, leaveBack } from './plan';
import { dayWarnings, stopWarnings } from './warnings';
import { dayCosts } from './costs';
import { dayPoints, routeLinks, type RouteLink } from './maps';

export interface StopView {
  uid: string;
  act: string;
  known: boolean;
  name: string;
  t: Min;
  time: string;
  dur: number;
  durText: string;
  meta: string;
  cost: string;
  warns: string[];
  walking: boolean;
  walkNote: boolean;
}

export interface DaySummary {
  n: number;
  stops: StopView[];
  leave: Min | null;
  back: Min | null;
  total: number;
  noPass: number;
  dayWarns: string[];
  warnCount: number;
  version: string;
  versionTitle: string;
  routes: RouteLink[];
}

export interface DayCtx {
  lookup: Lookup;
  versions: Version[];
  eur: number;
  details: TripDetails;
}

export function summarizeDay(day: DayInfo, plan: DayPlan, ctx: DayCtx): DaySummary {
  const costs = dayCosts(plan.stops, ctx.lookup, ctx.eur);
  let prevEnd: Min | null = null;
  const stops = plan.stops.map((st, i): StopView => {
    const a = ctx.lookup(st.act);
    const warns = stopWarnings(a, st, day, prevEnd);
    prevEnd = endOf(st);
    return {
      uid: st.uid, act: st.act, known: !!a, name: a?.name ?? 'Unknown place',
      t: st.t, time: fmt(st.t), dur: st.dur, durText: dtx(st.dur),
      meta: `${dtx(st.dur)} · until ${fmt(endOf(st))}`,
      cost: costs.items[i].text, warns, walking: st.walk, walkNote: st.walk && i > 0,
    };
  });
  const { leave, back } = leaveBack(plan);
  const dayWarns = dayWarnings(day.n, leave, back);
  const v = findVersion(ctx.versions, day.n, plan.tpl);
  const has = stops.length > 0;
  return {
    n: day.n, stops, leave, back, total: costs.total, noPass: costs.noPass, dayWarns,
    warnCount: dayWarns.length + stops.reduce((x, s) => x + s.warns.length, 0),
    version: v ? v.label + (plan.edited ? ', edited' : '') : has ? 'Your own plan' : 'Not planned yet',
    versionTitle: v ? v.title : has ? 'Your own stops' : 'Nothing planned yet',
    routes: has ? routeLinks(dayPoints(day, plan.stops, ctx.lookup, ctx.details)) : [],
  };
}
