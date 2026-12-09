import raw from './trip.json';
import type { Activity, Area, DayInfo, TripData } from '../model/types';

export const trip = raw as unknown as TripData;

const byId = new Map(trip.acts.map((a) => [a.id, a]));
export const baseAct = (id: string): Activity | undefined => byId.get(id);
export const dayInfo = (n: number): DayInfo => trip.days[n - 1];
export const areaById = (id: string): Area | undefined => trip.areas.find((a) => a.id === id);
