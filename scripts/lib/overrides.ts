import { readFileSync } from 'node:fs';
import type { Activity, Area, CheckSeed, DayInfo } from '../../src/model/types';

export type AddAct = Omit<Activity, 'open' | 'close' | 'last'> & { open?: string; close?: string; last?: string };
export type OvDay = Omit<DayInfo, 'sunset'> & { sunset: string };

export interface Day1Version {
  id: string;
  label: string;
  title: string;
  desc: string;
  stops: [string, string, number, 0 | 1][];
}

export interface ExtraVersion extends Day1Version {
  day: number;
  after?: string;
}

export type TextFix = Partial<Record<'name' | 'desc' | 'price' | 'hours' | 'note', string>>;

export interface Overrides {
  farmQ: string;
  airportQ: string;
  franceAreas: string[];
  areas: Area[];
  groupArea: string[];
  areaFix: Record<string, string>;
  remove: string[];
  add: AddAct[];
  text: Record<string, TextFix>;
  days: OvDay[];
  day1Versions: Day1Version[];
  extraVersions?: ExtraVersion[];
  known: Record<string, string[]>;
  checks: CheckSeed[];
  checkedOn: string;
}

export const OVERRIDES_PATH = 'data-src/overrides.json';

export const loadOverrides = (path = OVERRIDES_PATH): Overrides => JSON.parse(readFileSync(path, 'utf8')) as Overrides;
