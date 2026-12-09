import type { Version } from '../model/types';
import { fmt } from '../model/time';

export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const versionMeta = (v: Version): string => `${plural(v.stops.length, 'stop')} · ${fmt(v.leave)}–${fmt(v.back)}`;
export const eurText = (eur: number): string => `€1 = CHF ${eur.toFixed(2)}`;
