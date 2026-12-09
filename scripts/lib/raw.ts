import type { Min, Status } from '../../src/model/types';

export interface RawGroup {
  index: number;
  title: string;
  date: string;
}

export interface RawAct {
  id: string;
  group: number;
  name: string;
  desc: string;
  price: string;
  est: boolean;
  time: string;
  hours: string;
  extras: string[];
  status: Status;
  statusText: string;
  bookText: string;
  book?: string;
  src?: string;
  note?: string;
  inPlans: string[];
}

export interface RawStop {
  t: Min;
  kind: string;
  name: string;
  text: string;
}

export interface RawPanel {
  id: string;
  oldDay: number;
  key: string;
  eyebrow: string;
  title: string;
  intro: string;
  stops: RawStop[];
}

export interface Extracted {
  groups: RawGroup[];
  acts: RawAct[];
  panels: RawPanel[];
}
