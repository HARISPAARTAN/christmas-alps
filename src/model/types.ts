export type Min = number;

export type ActType = 'mountain' | 'town' | 'market' | 'museum' | 'water' | 'fun' | 'castle' | 'travel' | 'shop';
export const ACT_TYPES: ActType[] = ['mountain', 'town', 'market', 'museum', 'water', 'fun', 'castle', 'travel', 'shop'];
export type Status = 'open' | 'closed' | 'unconfirmed';
export type Cur = 'CHF' | 'EUR';

export interface Area {
  id: string;
  name: string;
  when: string;
  on: string;
}

export interface Photo {
  file: string;
  author: string;
  licence: string;
  page: string;
}

export interface Activity {
  id: string;
  area: string;
  type: ActType;
  name: string;
  desc: string;
  price: string;
  amt: number;
  cur: Cur;
  est?: boolean;
  student?: string;
  dur: number;
  durText: string;
  hours: string;
  open?: Min;
  close?: Min;
  last?: Min;
  lastLabel?: string;
  daylight?: boolean;
  status: Status;
  inPass?: boolean;
  pass?: string;
  fixed?: boolean;
  noCost?: boolean;
  book?: string;
  src?: string;
  note?: string;
  q: string;
  lat?: number;
  lon?: number;
  useCoords?: boolean;
  photo?: Photo;
  own?: boolean;
  link?: string;
}

export type VersionStop = [act: string, t: Min, dur: number, walk: 0 | 1];

export interface Version {
  id: string;
  day: number;
  label: string;
  title: string;
  desc: string;
  leave: Min;
  back: Min;
  after?: string;
  stops: VersionStop[];
  known?: string[];
}

export interface DayCheck {
  label: string;
  url: string;
}

export interface DayInfo {
  n: number;
  wd: string;
  dd: string;
  date: string;
  title: string;
  from: string;
  fromQ: string;
  to: string;
  toQ: string;
  startsAtFarm: boolean;
  endsAtFarm: boolean;
  sunset: Min;
  area: string;
  checks: DayCheck[];
}

export interface CheckSeed {
  id: string;
  text: string;
  when: string;
}

export interface TripData {
  areas: Area[];
  acts: Activity[];
  days: DayInfo[];
  versions: Version[];
  checks: CheckSeed[];
  checkedOn: string;
}

export interface Stop {
  uid: string;
  act: string;
  t: Min;
  dur: number;
  walk: boolean;
}

export interface DayPlan {
  tpl: string | null;
  edited: boolean;
  leave: Min | null;
  back: Min | null;
  start: Min | null;
  end: Min | null;
  stops: Stop[];
}

export interface CheckItem {
  id: string;
  text: string;
  when: string;
  done: boolean;
}

export interface TripDetails {
  farmAddress: string;
  noPassName: string;
  bookingNotes: string;
}

export interface AppState {
  schema: 1;
  plans: Record<number, DayPlan>;
  notes: Record<number, string>;
  checks: CheckItem[];
  custom: Activity[];
  eur: number;
  details: TripDetails;
}

export type Lookup = (id: string) => Activity | undefined;
