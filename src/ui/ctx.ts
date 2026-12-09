import { computed } from '@preact/signals';
import type { Activity } from '../model/types';
import { summarizeDay, type DayCtx, type DaySummary } from '../model/day';
import { plannedDays } from '../model/activities';
import { trip } from '../data';
import { lookup, state } from '../store/store';

export const dayCtx = (): DayCtx => ({ lookup, versions: trip.versions, eur: state.value.eur, details: state.value.details });
export const summaries = computed<DaySummary[]>(() => trip.days.map((d) => summarizeDay(d, state.value.plans[d.n], dayCtx())));
export const allActs = computed<Activity[]>(() => [...trip.acts, ...state.value.custom]);
export const planned = computed(() => plannedDays(state.value.plans));
