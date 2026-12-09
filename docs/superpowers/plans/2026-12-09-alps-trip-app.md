# Christmas Alps Trip App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an installable Android web app (PWA) that works offline and plans the 22–26 Dec 2026 Alps trip day by day. It is built from the user's trip page and the approved mock, and exports to Google Maps and My Maps.

**Architecture:**
- **Data:** build-time Node scripts turn the private trip-page HTML and some reviewed data files into one public `src/data/trip.json`.
- **App:** a Preact + TypeScript app loads that file and keeps the user's plans in IndexedDB.
- **Rules:** every rule (times, warnings, costs, links, KML, backup) is a pure, unit-tested function in `src/model`. The screens only display results and pass taps on.
- **Offline and hosting:** vite-plugin-pwa precaches everything for offline use, and a GitHub Action publishes the app to GitHub Pages.

**Tech Stack:**
- Runtime and build: Node 22, Vite, Preact, @preact/signals, TypeScript.
- Offline and storage: vite-plugin-pwa (Workbox), idb-keyval.
- Fonts: @fontsource Inter and Outfit.
- Tests: Vitest, Playwright.
- Data scripts: tsx, node-html-parser, sharp.

**Spec:** `docs/superpowers/specs/2026-12-09-alps-trip-app-design.md`

**Visual reference:** the approved mock, saved privately at `data-src/private/mock/Main.dc.html`.
- Lines 24–352: the screens' markup and inline styles.
- Lines 355–553: the mock's data and logic.

## Global Constraints

**Trip**
- Trip: Tue 22 Dec 2026 (Day 1) to Sat 26 Dec 2026 (Day 5).
- Group: 7 people, 1 car. The car goes back to Europcar, Basel EuroAirport, on Sun 27 Dec at 10:00.

**Costs**
- Per person only, in CHF.
- Euro rate: default €1 = CHF 0.94, adjustable from 0.50 to 1.50 in steps of 0.01.

**Times**
- Times are minutes from midnight, shown as 24-hour `hh:mm`.
- **Drive time:** OSRM time × 1.1, rounded up to whole minutes.

**Leave and Back for ready-made versions**
- **Leave:** first stop start − drive − 15 min, rounded down to 5 min.
- **Back:** last stop end + drive + 10 min, rounded up to 5 min.
- **France:** a leg to or from a French area (`chp`, `cht`) gets +15 min.
- **Fixed points:** Day 1 Leave is always 11:00. Day 5 Back is the Basel arrival time on the trip page.

**Leave and Back after edits**
- Leave moves earlier by as much as the stops start before the version's first stop.
- Back moves later by as much as they run past its last stop.
- A day planned from scratch: Leave = first stop − 60 min, Back = last end + 60 min.

**Day warnings**
- Day 1, Back after 21:30: "Arriving after 21:30: tell the host".
- Day 5, Leave after 10:00: "Check-out is at 10:00".

**Route links**
- At most 9 waypoints per link (11 points in total).
- Longer days split into "Route part k of n".
- Walking stops are left out of the route, except the day's first stop.

**Privacy**
- **Never in the repository or the built app:** booking numbers, the host's name or email, the house address, people's names, or how to get into the flat. App text says "the host" and "your friend".
- **Private folder:** `data-src/private/` is gitignored. It holds the trip page, the mock and `denylist.txt`. Never print `denylist.txt`, and never quote private text in commits, reports or public files.
- **Before every push:** `npm run check:private` must pass.

**Addresses and outside services**
- **Farm placeholder:** until the user types the address in Trip details, routes use `Waltrigen, 3463 Häusernmoos im Emmental, Switzerland`.
- **Outside services, from scripts only:** Nominatim and OSRM at most 1 request per second; Wikimedia with User-Agent `christmas-alps-planner/1.0`. The app never calls them, and no personal details go in any request.

**Look and feel**
- Phone-first at 390×844, touch targets at least 44 px.
- Colours: navy `#0F2A4A`, red `#B4232C`.
- Fonts: Outfit for headings, Inter for body text, both self-hosted.

**Schedule**
- Milestone 1, 11 Dec: Tasks 1–16, data and model.
- Milestone 2, 14 Dec: Tasks 17–22, screens, saving, Maps links.
- Milestone 3, 16 Dec: Tasks 23–28, photos, offline, My Maps test, publishing.
- Installed and tested on the phone by 18 Dec.

**GitHub:** ask the user before creating the GitHub repository and before the first push.

---

## How to run this plan

- **Where:** work in `F:\Trip plan` with Git Bash. Every command runs from that folder.
- **Models:** the user chose these on 9 Dec; they override each task's "Model" line.
  - **Sonnet:** building and every review, including anything Haiku marks "unsure".
  - **Haiku:** tasks where the plan already contains all the code, and bulk photo and coordinate checks.
  - **Opus:** only when Sonnet is stuck.
- **Already there:** `data-src/private/` holds three files.
  - `artifact.html`: the full trip page, 177 activities in 15 groups and 18 versions.
  - `mock/Main.dc.html`: the approved mock.
  - `denylist.txt`: the private words, one per line.
- **Private files:** a private file may be read locally. Its private words must never be copied into tracked files.
- **Shell:** in Git Bash, write paths with forward slashes.

## File structure

```
.gitignore  package.json  tsconfig.json  vite.config.ts  vitest.config.ts  playwright.config.ts  index.html
.githooks/pre-push                    runs npm run check:private
.github/workflows/deploy.yml          test, build, publish to GitHub Pages
public/icon.svg  icon-192.png  icon-512.png  icon-maskable-512.png  photos/<activity-id>.jpg
src/main.tsx                          fonts, styles, service worker, boot
src/data/trip.json                    built data (public)
src/data/index.ts                     typed access to trip.json
src/data/trip.test.ts                 data checks (spec 6.2) on the committed file
src/model/types.ts                    shared types
src/model/time.ts                     formatting, rounding, suggested start
src/model/plan.ts                     day plans, versions, Leave and Back
src/model/warnings.ts                 stop and day warnings
src/model/costs.ts                    per-person costs and pass rules
src/model/maps.ts                     Google Maps links
src/model/activities.ts               filters, status text, own activities
src/model/day.ts                      one day's summary for the screens
src/model/kml.ts                      My Maps file
src/model/backup.ts                   backup file, checks, migration
src/model/checks.ts                   data checks for the build and tests
src/store/db.ts                       IndexedDB load and save
src/store/store.ts                    app state and saving
src/store/actions.ts                  every user action
src/ui/styles.css  icons.tsx  uistate.ts  files.ts  text.ts  ctx.ts  App.tsx
src/ui/parts/BottomBar.tsx  SheetHost.tsx  ToastHost.tsx  Thumb.tsx  DayCard.tsx  StopRow.tsx  ActivityCard.tsx
src/ui/screens/PlanScreen.tsx  DayScreen.tsx  ActivitiesScreen.tsx  ActivityScreen.tsx  AddOwnScreen.tsx  ChecklistScreen.tsx  MoreScreen.tsx
scripts/lib/slug.ts raw.ts extract.ts parse.ts enrich.ts overrides.ts merge.ts versions.ts geo.ts build.ts http.ts sources.ts
scripts/extract.ts  draft-enrich.ts  draft-version-map.ts  geocode.ts  drive-times.ts  photos.ts  build-data.ts  check-private.ts  make-icons.ts
data-src/overrides.json               the trip changes (spec 6.1 step 2)
data-src/enrich.json                  reviewed structured fields per activity
data-src/version-map.json             reviewed version stops
data-src/photo-picks.json             reviewed photo choices
data-src/cache/geo.json  geo-review.json  drive.json  photo-candidates.json  photos.json
tests/fixtures/mini-artifact.html     synthetic trip page for the extractor test
tests/e2e/helpers.ts  *.spec.ts       Playwright phone-size tests (smoke, plan, day, activities, checklist-more, offline, journey)
```

---

## Milestone 1 (by 11 Dec): data pipeline and model

### Task 1: Project scaffold

**Model:** Sonnet

**Files:**
- Create: `.gitignore`, `package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `index.html`, `src/main.tsx`

**Interfaces:**
- Produces:
  - npm scripts: `dev`, `build`, `preview`, `test`, `test:e2e`, the `data:*` scripts, `check:private`, `icons`.
  - Vite base path: `/christmas-alps/`, which can be changed with the `BASE` environment variable.

- [ ] **Step 1: Create `.gitignore` and start the repository**

```
node_modules/
dist/
dev-dist/
data-src/private/
test-results/
playwright-report/
*.log
```

Run: `git init -b main && git status --short --untracked-files=all | grep -c "data-src/private" ; echo done`
Expected: `0` then `done`. Private files must never show as untracked.

- [ ] **Step 2: Create `package.json`**

```json
{
  "name": "christmas-alps",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "preview": "vite preview --port 4173 --strictPort",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "data:extract": "tsx scripts/extract.ts",
    "data:draft-enrich": "tsx scripts/draft-enrich.ts",
    "data:draft-versions": "tsx scripts/draft-version-map.ts",
    "data:geocode": "tsx scripts/geocode.ts",
    "data:drive": "tsx scripts/drive-times.ts",
    "data:photos": "tsx scripts/photos.ts",
    "data:build": "tsx scripts/build-data.ts",
    "check:private": "tsx scripts/check-private.ts",
    "icons": "tsx scripts/make-icons.ts"
  }
}
```

- [ ] **Step 3: Install dependencies**

Run:
```bash
npm install preact @preact/signals idb-keyval @fontsource/inter @fontsource/outfit
npm install -D vite @preact/preset-vite typescript vitest vite-plugin-pwa workbox-window tsx node-html-parser sharp @playwright/test @types/node
```
Expected: both finish without `ERR!`.

- [ ] **Step 4: Create `tsconfig.json`, `vite.config.ts` and `vitest.config.ts`**

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "jsxImportSource": "preact",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true,
    "types": ["node", "vite/client", "vite-plugin-pwa/client"]
  },
  "include": ["src", "scripts", "tests", "vite.config.ts", "vitest.config.ts", "playwright.config.ts"]
}
```

`vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: process.env.BASE ?? '/christmas-alps/',
  plugins: [preact()],
});
```

`vitest.config.ts`:
```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
    environment: 'node',
  },
});
```

- [ ] **Step 5: Create `index.html` and a temporary `src/main.tsx`**

`index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#0F2A4A" />
    <link rel="icon" href="icon.svg" type="image/svg+xml" />
    <title>Christmas in the Alps</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/main.tsx` (replaced in Task 18):
```tsx
import { render } from 'preact';

render(<p>Christmas in the Alps</p>, document.getElementById('app')!);
```

- [ ] **Step 6: Check that it builds and the test runner starts**

Run: `npm run build && npx vitest run --passWithNoTests`
Expected: `dist/index.html` is written, and Vitest prints `No test files found, exiting with code 0`.

- [ ] **Step 7: Check for private words, then commit**

Run: `grep -rliF -f data-src/private/denylist.txt --exclude-dir=node_modules --exclude-dir=private --exclude-dir=dist . ; echo "exit $?"`
Expected: no file names, then `exit 1`. That exit code means nothing matched. If a file is listed, remove the private text before committing.

```bash
git add .gitignore package.json package-lock.json tsconfig.json vite.config.ts vitest.config.ts index.html src/main.tsx docs/
git commit -m "chore: scaffold Vite + Preact + TypeScript app"
```

### Task 2: Shared types and time helpers

**Model:** Opus

**Files:**
- Create: `src/model/types.ts`, `src/model/time.ts`
- Test: `src/model/time.test.ts`

**Interfaces:**
- Produces:
  - Types: `Min`, `ActType`, `ACT_TYPES`, `Status`, `Cur`, `Area`, `Photo`, `Activity`, `VersionStop`, `Version`, `DayCheck`, `DayInfo`, `CheckSeed`, `TripData`, `Stop`, `DayPlan`, `CheckItem`, `TripDetails`, `AppState`, `Lookup`.
  - Time helpers:
    - `fmt(m: Min | null | undefined): string`
    - `dtx(m: number): string`
    - `parseClock(s: string): Min`
    - `roundUp(m, step)` and `roundDown(m, step)`
    - `clampDay(m)`
    - `endOf({ t, dur })`
    - `suggestStart(stops): Min`

- [ ] **Step 1: Write `src/model/types.ts`**

```ts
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
```

- [ ] **Step 2: Write the failing test `src/model/time.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { clampDay, dtx, endOf, fmt, parseClock, roundDown, roundUp, suggestStart } from './time';

describe('fmt', () => {
  it('formats minutes as 24-hour time', () => {
    expect(fmt(0)).toBe('00:00');
    expect(fmt(570)).toBe('09:30');
    expect(fmt(1439)).toBe('23:59');
  });
  it('wraps around midnight', () => {
    expect(fmt(1455)).toBe('00:15');
    expect(fmt(-30)).toBe('23:30');
  });
  it('shows a dash when there is no time', () => {
    expect(fmt(null)).toBe('—');
    expect(fmt(undefined)).toBe('—');
  });
});

describe('dtx', () => {
  it('writes durations the way the mock does', () => {
    expect(dtx(45)).toBe('45 min');
    expect(dtx(60)).toBe('1 h');
    expect(dtx(90)).toBe('1 h 30');
    expect(dtx(125)).toBe('2 h 05');
  });
});

describe('parseClock', () => {
  it('reads hh:mm and h:mm', () => {
    expect(parseClock('09:30')).toBe(570);
    expect(parseClock('9:05')).toBe(545);
  });
  it('refuses anything else', () => {
    expect(() => parseClock('25:00')).toThrow('Bad time');
    expect(() => parseClock('noon')).toThrow('Bad time');
  });
});

describe('rounding and limits', () => {
  it('rounds to a step', () => {
    expect(roundUp(1151, 5)).toBe(1155);
    expect(roundUp(1150, 5)).toBe(1150);
    expect(roundDown(489, 5)).toBe(485);
  });
  it('keeps times inside the day', () => {
    expect(clampDay(-5)).toBe(0);
    expect(clampDay(1500)).toBe(1425);
  });
  it('computes where a stop ends', () => {
    expect(endOf({ t: 600, dur: 45 })).toBe(645);
  });
});

describe('suggestStart', () => {
  it('starts an empty day at 10:00', () => {
    expect(suggestStart([])).toBe(600);
  });
  it('starts 15 minutes after the last stop ends, on the next quarter hour', () => {
    expect(suggestStart([{ t: 600, dur: 70 }])).toBe(690);
    expect(suggestStart([{ t: 600, dur: 60 }, { t: 540, dur: 30 }])).toBe(675);
  });
});
```

- [ ] **Step 3: Run it to make sure it fails**

Run: `npx vitest run src/model/time.test.ts`
Expected: FAIL. Vitest can't resolve the import `./time`.

- [ ] **Step 4: Write `src/model/time.ts`**

```ts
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
  return roundUp(Math.max(...stops.map(endOf)) + 15, 15);
}
```

- [ ] **Step 5: Run the test to make sure it passes**

Run: `npx vitest run src/model/time.test.ts`
Expected: PASS, 11 tests.

- [ ] **Step 6: Commit**

```bash
git add src/model/types.ts src/model/time.ts src/model/time.test.ts
git commit -m "feat(model): shared types and time helpers"
```

### Task 3: Day plans, versions, Leave and Back

**Model:** Opus

**Files:**
- Create: `src/model/plan.ts`
- Test: `src/model/plan.test.ts`

**Interfaces:**
- Consumes: from Task 2, `types.ts` and `clampDay`, `endOf`, `roundUp`, `roundDown`.
- Produces:
  - Building plans:
    - `newUid(): string`
    - `emptyPlan(): DayPlan`
    - `fromVersion(v: Version, uid?: () => string): DayPlan`
  - Editing plans:
    - `addStop(p, act, t, dur, uid?): DayPlan`
    - `type StopEdit = 'earlier' | 'later' | 'shorter' | 'longer' | 'walk'`
    - `editStop(p, uid, edit): DayPlan`
    - `moveStop(p, index, dir: -1 | 1): DayPlan`
    - `removeStop(p, uid): DayPlan`
  - Reading plans and versions:
    - `leaveBack(p): { leave: Min | null; back: Min | null }`
    - `versionsFor(n, versions, plans): Version[]`
    - `findVersion(versions, n, id): Version | undefined`
  - Build-time Leave and Back:
    - `winterDrive(seconds): number`
    - `versionLeave(firstStart, drive, france): Min`
    - `versionBack(lastEnd, drive, france): Min`

- [ ] **Step 1: Write the failing test `src/model/plan.test.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import type { DayPlan, Version } from './types';
import {
  addStop, editStop, emptyPlan, findVersion, fromVersion, leaveBack, moveStop, removeStop,
  versionBack, versionLeave, versionsFor, winterDrive,
} from './plan';

const v: Version = {
  id: 'v1', day: 2, label: 'Version 1', title: 'Pilatus + Lucerne', desc: 'D', leave: 485, back: 1155,
  stops: [['a', 570, 195, 0], ['b', 795, 30, 0], ['c', 847, 55, 1]],
};
let n = 0;
const uid = () => `u${n++}`;
beforeEach(() => {
  n = 0;
});

describe('fromVersion', () => {
  it('copies stops and times and remembers the version span', () => {
    const p = fromVersion(v, uid);
    expect(p).toMatchObject({ tpl: 'v1', edited: false, leave: 485, back: 1155, start: 570, end: 902 });
    expect(p.stops.map((s) => [s.uid, s.act, s.t, s.dur, s.walk])).toEqual([
      ['u0', 'a', 570, 195, false], ['u1', 'b', 795, 30, false], ['u2', 'c', 847, 55, true],
    ]);
  });
});

describe('leaveBack', () => {
  it('uses the version times when nothing moved outside its span', () => {
    expect(leaveBack(fromVersion(v, uid))).toEqual({ leave: 485, back: 1155 });
  });
  it('moves Leave earlier when the first stop moves earlier', () => {
    expect(leaveBack(editStop(fromVersion(v, uid), 'u0', 'earlier'))).toEqual({ leave: 470, back: 1155 });
  });
  it('does not move Leave later when the first stop moves later', () => {
    expect(leaveBack(editStop(fromVersion(v, uid), 'u0', 'later')).leave).toBe(485);
  });
  it('moves Back later when the last stop runs longer', () => {
    expect(leaveBack(editStop(fromVersion(v, uid), 'u2', 'longer'))).toEqual({ leave: 485, back: 1170 });
  });
  it('uses one hour either side for a day planned from scratch', () => {
    expect(leaveBack(addStop(emptyPlan(), 'x', 600, 60, uid))).toEqual({ leave: 540, back: 720 });
  });
  it('has no times for an empty day', () => {
    expect(leaveBack(emptyPlan())).toEqual({ leave: null, back: null });
  });
});

describe('editing', () => {
  it('marks a version as edited after any change', () => {
    expect(editStop(fromVersion(v, uid), 'u1', 'walk').edited).toBe(true);
  });
  it('keeps an own plan unedited', () => {
    expect(addStop(emptyPlan(), 'x', 600, 60, uid).edited).toBe(false);
  });
  it('keeps time there at 15 minutes or more', () => {
    expect(editStop(addStop(emptyPlan(), 'x', 600, 15, uid), 'u0', 'shorter').stops[0].dur).toBe(15);
  });
  it('keeps start times inside the day', () => {
    expect(editStop(addStop(emptyPlan(), 'x', 0, 60, uid), 'u0', 'earlier').stops[0].t).toBe(0);
  });
  it('turns walking on and off', () => {
    expect(editStop(fromVersion(v, uid), 'u2', 'walk').stops[2].walk).toBe(false);
  });
});

describe('moveStop', () => {
  it('swaps two stops and keeps the gap between them', () => {
    expect(moveStop(fromVersion(v, uid), 0, 1).stops.map((s) => [s.act, s.t])).toEqual([['b', 570], ['a', 630], ['c', 847]]);
  });
  it('keeps at least 15 minutes between swapped stops', () => {
    let p: DayPlan = addStop(emptyPlan(), 'x', 600, 60, uid);
    p = addStop(p, 'y', 650, 30, uid);
    expect(moveStop(p, 1, -1).stops.map((s) => [s.act, s.t])).toEqual([['y', 600], ['x', 645]]);
  });
  it('ignores moves past either end', () => {
    const p = fromVersion(v, uid);
    expect(moveStop(p, 0, -1)).toBe(p);
    expect(moveStop(p, 2, 1)).toBe(p);
  });
});

describe('removeStop', () => {
  it('turns the day back into an empty plan when the last stop goes', () => {
    expect(removeStop(addStop(emptyPlan(), 'x', 600, 60, uid), 'u0')).toEqual(emptyPlan());
  });
});

describe('versions for a day', () => {
  const day5 = (id: string, after: string): Version => ({ ...v, id, day: 5, after });
  const all = [v, day5('a1', 'v1'), day5('b1', 'v2'), day5('b2', 'v2')];
  it("lists a normal day's versions", () => {
    expect(versionsFor(2, all, {}).map((x) => x.id)).toEqual(['v1']);
  });
  it('shows the Day 5 options that follow the Day 4 version', () => {
    expect(versionsFor(5, all, { 4: { ...emptyPlan(), tpl: 'v2' } }).map((x) => x.id)).toEqual(['b1', 'b2']);
  });
  it('falls back to Day 4 Version 1', () => {
    expect(versionsFor(5, all, { 4: emptyPlan() }).map((x) => x.id)).toEqual(['a1']);
  });
  it('finds a version by day and id', () => {
    expect(findVersion(all, 5, 'b2')?.id).toBe('b2');
    expect(findVersion(all, 5, null)).toBeUndefined();
  });
});

describe('build-time Leave and Back', () => {
  it('adds 10% to drive times and rounds up to whole minutes', () => {
    expect(winterDrive(3600)).toBe(66);
    expect(winterDrive(3000)).toBe(55);
    expect(winterDrive(3001)).toBe(56);
  });
  it('uses the 15 and 10 minute margins and 5-minute rounding', () => {
    expect(versionLeave(570, 70, false)).toBe(485);
    expect(versionBack(1080, 63, false)).toBe(1155);
  });
  it('adds 15 minutes each way for France', () => {
    expect(versionLeave(640, 190, true)).toBe(420);
    expect(versionBack(1080, 63, true)).toBe(1170);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/plan.test.ts`
Expected: FAIL. Vitest can't resolve the import `./plan`.

- [ ] **Step 3: Write `src/model/plan.ts`**

```ts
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
  return list.filter((v) => v.after === after);
}

export const findVersion = (versions: Version[], n: number, id: string | null): Version | undefined =>
  id == null ? undefined : versions.find((v) => v.day === n && v.id === id);

export const winterDrive = (seconds: number): number => Math.ceil((seconds * 11) / 600 - 1e-9);

export const versionLeave = (firstStart: Min, drive: number, france: boolean): Min =>
  roundDown(firstStart - drive - 15 - (france ? 15 : 0), 5);

export const versionBack = (lastEnd: Min, drive: number, france: boolean): Min =>
  roundUp(lastEnd + drive + 10 + (france ? 15 : 0), 5);
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/plan.test.ts`
Expected: PASS, 23 tests.

- [ ] **Step 5: Commit**

```bash
git add src/model/plan.ts src/model/plan.test.ts
git commit -m "feat(model): day plans, versions, Leave and Back"
```

### Task 4: Warnings

**Model:** Opus

**Files:**
- Create: `src/model/warnings.ts`
- Test: `src/model/warnings.test.ts`

**Interfaces:**
- Consumes: from Task 2, `fmt` and `endOf`; the types `Activity`, `DayInfo`, `Stop` and `Min`.
- Produces:
  - `stopWarnings(a: Activity | undefined, st: Stop, day: DayInfo, prevEnd: Min | null): string[]`
  - `dayWarnings(n: number, leave: Min | null, back: Min | null): string[]`
  - `ARRIVE_BY = 1290` and `CHECKOUT = 600`

- [ ] **Step 1: Write the failing test `src/model/warnings.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, Stop } from './types';
import { dayWarnings, stopWarnings } from './warnings';

const day: DayInfo = {
  n: 4, wd: 'Fri', dd: '25', date: 'Fri 25 Dec', title: 'T', from: 'F', fromQ: 'F', to: 'F', toQ: 'F',
  startsAtFarm: true, endsAtFarm: true, sunset: 1005, area: 'grw', checks: [],
};
const base: Activity = {
  id: 'x', area: 'grw', type: 'town', name: 'X', desc: '', price: 'Free', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: 'X',
};
const act = (o: Partial<Activity>): Activity => ({ ...base, ...o });
const st = (t: number, dur = 60): Stop => ({ uid: 's', act: 'x', t, dur, walk: false });

describe('stopWarnings', () => {
  it('has nothing to say about an open place at a good time', () => {
    expect(stopWarnings(act({ open: 600, close: 1020 }), st(600), day, null)).toEqual([]);
  });
  it('warns about places closed on the trip dates', () => {
    expect(stopWarnings(act({ status: 'closed' }), st(600), day, null)).toEqual(['Closed on your dates']);
  });
  it('warns when a stop starts before the previous one ends', () => {
    expect(stopWarnings(act({}), st(600), day, 615)).toEqual(['Starts before the previous stop ends (10:15)']);
    expect(stopWarnings(act({}), st(615), day, 615)).toEqual([]);
  });
  it('warns before opening time, but not exactly at it', () => {
    expect(stopWarnings(act({ open: 600 }), st(599), day, null)).toEqual(['Opens at 10:00']);
    expect(stopWarnings(act({ open: 600 }), st(600), day, null)).toEqual([]);
  });
  it('warns when arriving at or after closing time', () => {
    expect(stopWarnings(act({ close: 1020 }), st(1020), day, null)).toEqual(['Closed by then: closes at 17:00']);
  });
  it('warns when staying past closing time, but not when leaving exactly at it', () => {
    expect(stopWarnings(act({ close: 1020 }), st(1000, 30), day, null)).toEqual(['Closes at 17:00, you’d stay until 17:10']);
    expect(stopWarnings(act({ close: 1020 }), st(960, 60), day, null)).toEqual([]);
  });
  it('warns after the last trip up, using its label', () => {
    const a = act({ last: 960, lastLabel: 'Last trip up', close: 990 });
    expect(stopWarnings(a, st(960, 30), day, null)).toEqual([]);
    expect(stopWarnings(a, st(961, 20), day, null)).toEqual(['Last trip up 16:00, you arrive 16:01']);
  });
  it('calls it the last entry when there is no label', () => {
    expect(stopWarnings(act({ last: 960 }), st(975), day, null)).toEqual(['Last entry 16:00, you arrive 16:15']);
  });
  it('warns when a daylight-only stop ends after sunset', () => {
    expect(stopWarnings(act({ daylight: true }), st(945, 60), day, null)).toEqual([]);
    expect(stopWarnings(act({ daylight: true }), st(946, 60), day, null)).toEqual(['Ends after sunset (16:45)']);
  });
  it('says nothing about an unknown place', () => {
    expect(stopWarnings(undefined, st(600), day, null)).toEqual([]);
  });
});

describe('dayWarnings', () => {
  it('warns when Day 1 gets to the farm after 21:30', () => {
    expect(dayWarnings(1, 660, 1290)).toEqual([]);
    expect(dayWarnings(1, 660, 1295)).toEqual(['Arriving after 21:30: tell the host']);
  });
  it('warns when Day 5 leaves after check-out', () => {
    expect(dayWarnings(5, 600, 1200)).toEqual([]);
    expect(dayWarnings(5, 605, 1200)).toEqual(['Check-out is at 10:00']);
  });
  it('has no day warnings on other days or on empty days', () => {
    expect(dayWarnings(3, 900, 1400)).toEqual([]);
    expect(dayWarnings(1, null, null)).toEqual([]);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/warnings.test.ts`
Expected: FAIL. Vitest can't resolve the import `./warnings`.

- [ ] **Step 3: Write `src/model/warnings.ts`**

```ts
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
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/warnings.test.ts`
Expected: PASS, 13 tests.

- [ ] **Step 5: Commit**

```bash
git add src/model/warnings.ts src/model/warnings.test.ts
git commit -m "feat(model): stop and day warnings"
```

### Task 5: Per-person costs and pass rules

**Model:** Opus

**Files:**
- Create: `src/model/costs.ts`
- Test: `src/model/costs.test.ts`

**Interfaces:**
- Consumes: the types `Cur`, `Lookup`, `Stop`.
- Produces:
  - Formatting:
    - `num(n): string`
    - `money(n): string`
    - `priceTag({ amt, cur }): string`
    - `toChf(amt, cur, eur): number`
  - Costs:
    - `interface StopCost { cost: number; text: string }`
    - `interface DayCosts { items: StopCost[]; total: number; noPass: number }`
    - `dayCosts(stops, lookup, eur): DayCosts`
    - `noPassText(noPass, name): string`

- [ ] **Step 1: Write the failing test `src/model/costs.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, Stop } from './types';
import { dayCosts, money, noPassText, num, priceTag, toChf } from './costs';

const base: Activity = {
  id: '', area: 'a', type: 'town', name: '', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: '',
};
const acts: Record<string, Activity> = {
  chf30: { ...base, id: 'chf30', amt: 30 },
  eur10: { ...base, id: 'eur10', amt: 10, cur: 'EUR' },
  free: { ...base, id: 'free' },
  closed: { ...base, id: 'closed', status: 'closed', amt: 15 },
  pass1: { ...base, id: 'pass1', inPass: true, amt: 60, cur: 'EUR' },
  pass2: { ...base, id: 'pass2', inPass: true, amt: 51.3, cur: 'EUR' },
  jp1: { ...base, id: 'jp1', pass: 'jp', amt: 64 },
  jp2: { ...base, id: 'jp2', pass: 'jp', amt: 64 },
  pickup: { ...base, id: 'pickup', fixed: true },
  shop: { ...base, id: 'shop', noCost: true },
};
const lookup = (id: string): Activity | undefined => acts[id];
const stops = (...ids: string[]): Stop[] => ids.map((act, i) => ({ uid: `u${i}`, act, t: 600 + i * 60, dur: 45, walk: false }));

describe('price text', () => {
  it('writes amounts in their currency', () => {
    expect(priceTag({ amt: 30, cur: 'CHF' })).toBe('CHF 30');
    expect(priceTag({ amt: 51.3, cur: 'EUR' })).toBe('€51.30');
    expect(num(7)).toBe('7');
    expect(money(1234.5)).toBe('1,235');
  });
  it('converts euros to francs at the given rate', () => {
    expect(toChf(10, 'EUR', 0.94)).toBeCloseTo(9.4);
    expect(toChf(10, 'CHF', 0.94)).toBe(10);
  });
});

describe('dayCosts', () => {
  it('adds up per-person prices in CHF', () => {
    const c = dayCosts(stops('chf30', 'eur10', 'free'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['CHF 30', '€10', 'Free']);
    expect(c.total).toBeCloseTo(39.4);
  });
  it('shows closed places and costs them nothing', () => {
    expect(dayCosts(stops('closed'), lookup, 0.94).items[0]).toEqual({ cost: 0, text: 'Closed' });
  });
  it('puts Mont Blanc pass stops at 0 and adds up what the one without a pass pays', () => {
    const c = dayCosts(stops('pass1', 'pass2'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['In your pass', 'In your pass']);
    expect(c.total).toBe(0);
    expect(c.noPass).toBe(111.3);
  });
  it('counts a shared pass once per day', () => {
    const c = dayCosts(stops('jp1', 'jp2'), lookup, 0.94);
    expect(c.items.map((i) => i.text)).toEqual(['CHF 64', 'In the pass']);
    expect(c.total).toBe(64);
  });
  it('shows no price for fixed-time stops, grocery stops and unknown places', () => {
    expect(dayCosts(stops('pickup', 'shop', 'gone'), lookup, 0.94).items.map((i) => i.text)).toEqual(['', '', '']);
  });
});

describe('noPassText', () => {
  it('uses the name from Trip details when there is one', () => {
    expect(noPassText(60, 'Sam')).toBe('Sam, without the Mont Blanc pass, pays €60 more today.');
  });
  it('says "the one without the pass" until a name is set', () => {
    expect(noPassText(111.3, ' ')).toBe('The one without the pass pays €111.30 more today.');
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/costs.test.ts`
Expected: FAIL. Vitest can't resolve the import `./costs`.

- [ ] **Step 3: Write `src/model/costs.ts`**

```ts
import type { Cur, Lookup, Stop } from './types';

export const num = (n: number): string => (n % 1 ? n.toFixed(2) : String(n));
export const money = (n: number): string => Math.round(n).toLocaleString('en-US');
export const priceTag = (a: { amt: number; cur: Cur }): string => (a.cur === 'EUR' ? '€' : 'CHF ') + num(a.amt);
export const toChf = (amt: number, cur: Cur, eur: number): number => (cur === 'EUR' ? amt * eur : amt);

export interface StopCost {
  cost: number;
  text: string;
}

export interface DayCosts {
  items: StopCost[];
  total: number;
  noPass: number;
}

export function dayCosts(stops: Stop[], lookup: Lookup, eur: number): DayCosts {
  const seen = new Set<string>();
  let total = 0;
  let noPass = 0;
  const items = stops.map((st): StopCost => {
    const a = lookup(st.act);
    if (!a || a.fixed || a.noCost) return { cost: 0, text: '' };
    if (a.status === 'closed') return { cost: 0, text: 'Closed' };
    if (a.inPass) {
      noPass += a.cur === 'EUR' ? a.amt : a.amt / eur;
      return { cost: 0, text: 'In your pass' };
    }
    if (!a.amt) return { cost: 0, text: 'Free' };
    if (a.pass && seen.has(a.pass)) return { cost: 0, text: 'In the pass' };
    if (a.pass) seen.add(a.pass);
    const cost = toChf(a.amt, a.cur, eur);
    total += cost;
    return { cost, text: priceTag(a) };
  });
  return { items, total, noPass: Math.round(noPass * 100) / 100 };
}

export function noPassText(noPass: number, name: string): string {
  const who = name.trim();
  return who
    ? `${who}, without the Mont Blanc pass, pays €${num(noPass)} more today.`
    : `The one without the pass pays €${num(noPass)} more today.`;
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/costs.test.ts`
Expected: PASS, 9 tests.

- [ ] **Step 5: Commit**

```bash
git add src/model/costs.ts src/model/costs.test.ts
git commit -m "feat(model): per-person costs and pass rules"
```

### Task 6: Google Maps links

**Model:** Opus

**Files:**
- Create: `src/model/maps.ts`
- Test: `src/model/maps.test.ts`

**Interfaces:**
- Consumes: the types `Activity`, `DayInfo`, `Lookup`, `Stop`, `TripDetails`.
- Produces:
  - Constants and types: `FARM_Q`, `interface RouteLink { label: string; url: string }`.
  - Single places:
    - `placeUrl(q): string`
    - `parseMapsLink(link): string | null`
    - `waypoint(a: Activity): string`
    - `actMapsUrl(a: Activity): string`
  - Day routes:
    - `endpoints(day, details): { from: string; to: string }`
    - `dayPoints(day, stops, lookup, details): string[]`
    - `routeLinks(points: string[]): RouteLink[]`

- [ ] **Step 1: Write the failing test `src/model/maps.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, Stop, TripDetails } from './types';
import { actMapsUrl, dayPoints, FARM_Q, parseMapsLink, placeUrl, routeLinks, waypoint } from './maps';

const base: Activity = {
  id: 'a', area: 'x', type: 'town', name: 'A', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: 'A, Town',
};
const acts: Record<string, Activity> = {
  a: base,
  b: { ...base, id: 'b', q: 'Grossmünster, Zürich' },
  c: { ...base, id: 'c', q: 'C, Town' },
  coords: { ...base, id: 'coords', useCoords: true, lat: 46.62, lon: 8.03, q: 'Somewhere' },
};
const lookup = (id: string): Activity | undefined => acts[id];
const day: DayInfo = {
  n: 2, wd: 'Wed', dd: '23', date: 'Wed 23 Dec', title: 'T', from: 'Farm', fromQ: FARM_Q, to: 'Farm', toQ: FARM_Q,
  startsAtFarm: true, endsAtFarm: true, sunset: 1001, area: 'luz', checks: [],
};
const noDetails: TripDetails = { farmAddress: '', noPassName: '', bookingNotes: '' };
const st = (act: string, walk = false): Stop => ({ uid: act, act, t: 600, dur: 60, walk });

describe('placeUrl', () => {
  it('builds a Maps search link', () => {
    expect(placeUrl('Zytglogge, Bern')).toBe('https://www.google.com/maps/search/?api=1&query=Zytglogge%2C%20Bern');
  });
});

describe('parseMapsLink', () => {
  it('reads coordinates from a full Maps link', () => {
    expect(parseMapsLink('https://www.google.com/maps/place/Chalet+du+Lac/@46.6863,7.8632,17z')).toBe('46.6863,7.8632');
  });
  it('reads a query or a place name', () => {
    expect(parseMapsLink('https://www.google.com/maps/search/?api=1&query=Chalet+du+Lac')).toBe('Chalet du Lac');
    expect(parseMapsLink('https://www.google.com/maps/place/Chalet+du+Lac/data=x')).toBe('Chalet du Lac');
  });
  it('gives up on short links', () => {
    expect(parseMapsLink('https://maps.app.goo.gl/AbC123')).toBeNull();
  });
});

describe('waypoint and actMapsUrl', () => {
  it('uses the search name by default and coordinates when asked to', () => {
    expect(waypoint(acts.a)).toBe('A, Town');
    expect(waypoint(acts.coords)).toBe('46.62,8.03');
  });
  it("uses what it can read from an own activity's link, else its name", () => {
    const own: Activity = { ...base, own: true, name: 'Fondue', link: 'https://maps.app.goo.gl/AbC123' };
    expect(waypoint(own)).toBe('Fondue');
    expect(waypoint({ ...own, link: 'https://www.google.com/maps/place/X/@46.1,7.2,15z' })).toBe('46.1,7.2');
    expect(actMapsUrl(own)).toBe('https://maps.app.goo.gl/AbC123');
  });
});

describe('dayPoints', () => {
  it('runs from the day start through driven stops to the day end', () => {
    expect(dayPoints(day, [st('a'), st('b'), st('c', true)], lookup, noDetails))
      .toEqual([FARM_Q, 'A, Town', 'Grossmünster, Zürich', FARM_Q]);
  });
  it('keeps the first stop even when it is marked as walking', () => {
    expect(dayPoints(day, [st('a', true)], lookup, noDetails)).toEqual([FARM_Q, 'A, Town', FARM_Q]);
  });
  it('uses the farm address from Trip details once it is set', () => {
    const d = { ...noDetails, farmAddress: 'Farm road 1, 3463 Häusernmoos' };
    expect(dayPoints(day, [st('a')], lookup, d)).toEqual(['Farm road 1, 3463 Häusernmoos', 'A, Town', 'Farm road 1, 3463 Häusernmoos']);
  });
  it('drops a place repeated straight after itself, and unknown places', () => {
    expect(dayPoints(day, [st('a'), st('a'), st('gone')], lookup, noDetails)).toEqual([FARM_Q, 'A, Town', FARM_Q]);
  });
});

describe('routeLinks', () => {
  it('makes one link for a short day, without waypoints when there are none', () => {
    expect(routeLinks(['A', 'B'])).toEqual([{
      label: 'Open route in Google Maps',
      url: 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=A&destination=B',
    }]);
  });
  it('encodes names and joins waypoints with %7C', () => {
    const [l] = routeLinks(['Start', 'Zürich', 'Lac Léman', 'End']);
    expect(l.url).toContain('&waypoints=Z%C3%BCrich%7CLac%20L%C3%A9man');
  });
  it('fits 9 waypoints in one link', () => {
    expect(routeLinks(Array.from({ length: 11 }, (_, i) => `P${i}`))).toHaveLength(1);
  });
  it('splits longer days into parts that join up', () => {
    const links = routeLinks(Array.from({ length: 12 }, (_, i) => `P${i}`));
    expect(links.map((l) => l.label)).toEqual(['Route part 1 of 2', 'Route part 2 of 2']);
    expect(links[0].url).toContain('origin=P0&destination=P10');
    expect(links[1].url).toBe('https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=P10&destination=P11');
  });
  it('makes no link from a single point', () => {
    expect(routeLinks(['A'])).toEqual([]);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/maps.test.ts`
Expected: FAIL. Vitest can't resolve the import `./maps`.

- [ ] **Step 3: Write `src/model/maps.ts`**

```ts
import type { Activity, DayInfo, Lookup, Stop, TripDetails } from './types';

export const FARM_Q = 'Waltrigen, 3463 Häusernmoos im Emmental, Switzerland';
const enc = encodeURIComponent;

export interface RouteLink {
  label: string;
  url: string;
}

export const placeUrl = (q: string): string => `https://www.google.com/maps/search/?api=1&query=${enc(q)}`;

export function parseMapsLink(link: string): string | null {
  const at = /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/.exec(link);
  if (at) return `${at[1]},${at[2]}`;
  const q = /[?&](?:q|query)=([^&#]+)/.exec(link);
  if (q) return decodeURIComponent(q[1].replace(/\+/g, ' '));
  const place = /\/place\/([^/@?#]+)/.exec(link);
  if (place) return decodeURIComponent(place[1].replace(/\+/g, ' '));
  return null;
}

export function waypoint(a: Activity): string {
  if (a.own) return (a.link && parseMapsLink(a.link)) || a.name;
  if (a.useCoords && a.lat != null && a.lon != null) return `${a.lat},${a.lon}`;
  return a.q;
}

export const actMapsUrl = (a: Activity): string => (a.own && a.link ? a.link : placeUrl(waypoint(a)));

export function endpoints(day: DayInfo, details: TripDetails): { from: string; to: string } {
  const farm = details.farmAddress.trim();
  return {
    from: day.startsAtFarm && farm ? farm : day.fromQ,
    to: day.endsAtFarm && farm ? farm : day.toQ,
  };
}

export function dayPoints(day: DayInfo, stops: Stop[], lookup: Lookup, details: TripDetails): string[] {
  const { from, to } = endpoints(day, details);
  const mids = stops
    .filter((s, i) => i === 0 || !s.walk)
    .map((s) => lookup(s.act))
    .filter((a): a is Activity => !!a)
    .map(waypoint);
  const pts = [from, ...mids, to];
  return pts.filter((p, i) => i === 0 || p !== pts[i - 1]);
}

export function routeLinks(points: string[]): RouteLink[] {
  if (points.length < 2) return [];
  const segs: string[][] = [];
  let i = 0;
  while (i < points.length - 1) {
    const seg = points.slice(i, i + 11);
    segs.push(seg);
    i += seg.length - 1;
  }
  return segs.map((seg, k) => ({
    label: segs.length > 1 ? `Route part ${k + 1} of ${segs.length}` : 'Open route in Google Maps',
    url:
      `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${enc(seg[0])}&destination=${enc(seg[seg.length - 1])}` +
      (seg.length > 2 ? `&waypoints=${seg.slice(1, -1).map(enc).join('%7C')}` : ''),
  }));
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/maps.test.ts`
Expected: PASS, 15 tests.

- [ ] **Step 5: Commit**

```bash
git add src/model/maps.ts src/model/maps.test.ts
git commit -m "feat(model): Google Maps route and place links"
```

### Task 7: Activity list helpers and the day summary

**Model:** Opus

**Files:**
- Create: `src/model/activities.ts`, `src/model/day.ts`
- Test: `src/model/activities.test.ts`, `src/model/day.test.ts`

**Interfaces:**
- Consumes: from Tasks 2–6, `dtx`, `fmt`, `endOf`, `num`, `dayCosts`, `findVersion`, `leaveBack`, `stopWarnings`, `dayWarnings`, `dayPoints`, `routeLinks`, `RouteLink`.
- Produces from `activities.ts`:
  - `type Filter = 'all' | 'free' | 'open' | 'notplanned'`
  - `plannedDays(plans): Map<string, number[]>` and `plannedText(days?): string`
  - `filterActs(all, { area, filter, search }, planned): Activity[]`
  - `statusText(a, area?): string`
  - `interface OwnForm { name; area; price; dur; link; note }` (all strings) and `blankForm(area): OwnForm`
  - `makeOwnActivity(form, id): Activity | string`, where the string is an error message
- Produces from `day.ts`:
  - `interface StopView { uid; act; known; name; t; time; dur; durText; meta; cost; warns: string[]; walking; walkNote }`
  - `interface DaySummary { n; stops: StopView[]; leave; back; total; noPass; dayWarns: string[]; warnCount; version; versionTitle; routes: RouteLink[] }`
  - `interface DayCtx { lookup; versions; eur; details }`
  - `summarizeDay(day: DayInfo, plan: DayPlan, ctx: DayCtx): DaySummary`

- [ ] **Step 1: Write the failing test `src/model/activities.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, Area } from './types';
import { emptyPlan } from './plan';
import { blankForm, filterActs, makeOwnActivity, plannedDays, plannedText, statusText } from './activities';

const base: Activity = {
  id: '', area: 'luz', type: 'town', name: '', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: '',
};
const all: Activity[] = [
  { ...base, id: 'bridge', name: 'Chapel Bridge', desc: 'Covered wooden bridge' },
  { ...base, id: 'museum', name: 'Transport museum', amt: 35 },
  { ...base, id: 'wall', name: 'Musegg Wall', status: 'closed' },
  { ...base, id: 'market', name: 'Rudolfs market', status: 'unconfirmed' },
  { ...base, id: 'falls', area: 'zrh', name: 'Rhine Falls', desc: 'Waterfall with a bridge view' },
  { ...base, id: 'pickup', area: 'zrh', name: 'Pick up', fixed: true },
];
const area: Area = { id: 'luz', name: 'Lucerne', when: 'Wed 23 Dec · Day 2', on: 'Wed 23 Dec' };
const ids = (l: Activity[]) => l.map((a) => a.id);
const stop = (uid: string, act: string, t = 600) => ({ uid, act, t, dur: 30, walk: false });

describe('plannedDays', () => {
  it('lists the days each activity is planned on', () => {
    const plans = {
      1: emptyPlan(),
      2: { ...emptyPlan(), stops: [stop('a', 'bridge')] },
      4: { ...emptyPlan(), stops: [stop('b', 'bridge'), stop('c', 'bridge', 700)] },
    };
    expect([...plannedDays(plans)]).toEqual([['bridge', [2, 4]]]);
    expect(plannedText([2, 4])).toBe('In Day 2 & 4');
    expect(plannedText(undefined)).toBe('');
  });
});

describe('filterActs', () => {
  const none = new Map<string, number[]>();
  it('shows the chosen area', () => {
    expect(ids(filterActs(all, { area: 'luz', filter: 'all', search: '' }, none))).toEqual(['bridge', 'museum', 'wall', 'market']);
  });
  it('searches names and descriptions in every area, ignoring case', () => {
    expect(ids(filterActs(all, { area: 'luz', filter: 'all', search: ' BRIDGE ' }, none))).toEqual(['bridge', 'falls']);
  });
  it('keeps only free places, leaving out closed, fixed-time and grocery stops', () => {
    expect(ids(filterActs(all, { area: 'luz', filter: 'free', search: '' }, none))).toEqual(['bridge', 'market']);
    expect(ids(filterActs(all, { area: 'zrh', filter: 'free', search: '' }, none))).toEqual(['falls']);
  });
  it('keeps only places open on the day', () => {
    expect(ids(filterActs(all, { area: 'luz', filter: 'open', search: '' }, none))).toEqual(['bridge', 'museum']);
  });
  it('keeps places that are not planned yet and not closed', () => {
    const planned = new Map([['museum', [2]]]);
    expect(ids(filterActs(all, { area: 'luz', filter: 'notplanned', search: '' }, planned))).toEqual(['bridge', 'market']);
  });
});

describe('statusText', () => {
  it("describes the status on the area's date", () => {
    expect(statusText(all[0], area)).toBe('Open on Wed 23 Dec');
    expect(statusText(all[2], area)).toBe('Closed on Wed 23 Dec');
    expect(statusText(all[3], area)).toBe('Not confirmed on your date');
    expect(statusText(all[5], area)).toBe('Fixed time');
    expect(statusText({ ...base, own: true }, area)).toBe('Added by you');
  });
});

describe('makeOwnActivity', () => {
  it('needs a name', () => {
    expect(makeOwnActivity(blankForm('luz'), 'own-1')).toBe('Give it a name first.');
  });
  it('refuses a price that is not a number', () => {
    expect(makeOwnActivity({ ...blankForm('luz'), name: 'Fondue', price: 'cheap' }, 'own-1')).toBe('The price should be a number, like 12.50.');
  });
  it('builds an activity from the form', () => {
    const a = makeOwnActivity({ name: ' Fondue ', area: 'grw', price: '32,50', dur: '95', link: 'https://maps.app.goo.gl/x', note: 'Book ahead' }, 'own-1');
    expect(a).toEqual({
      id: 'own-1', area: 'grw', type: 'town', own: true, name: 'Fondue', desc: 'Book ahead',
      price: 'CHF 32.50', amt: 32.5, cur: 'CHF', dur: 95, durText: '1 h 35', hours: 'Not checked yet',
      status: 'unconfirmed', q: 'Fondue', link: 'https://maps.app.goo.gl/x',
    });
  });
  it('treats an empty price as free and an unreadable time as one hour', () => {
    expect(makeOwnActivity({ ...blankForm('luz'), name: 'Walk', dur: 'abc' }, 'own-2'))
      .toMatchObject({ price: 'Free', amt: 0, dur: 60, desc: 'Added by you.' });
  });
});
```

- [ ] **Step 2: Write the failing test `src/model/day.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, TripDetails, Version } from './types';
import { addStop, editStop, emptyPlan, fromVersion } from './plan';
import { summarizeDay } from './day';

const base: Activity = {
  id: '', area: 'luz', type: 'town', name: '', desc: '', price: '', amt: 0, cur: 'CHF',
  dur: 60, durText: '1 h', hours: '', status: 'open', q: '',
};
const acts: Record<string, Activity> = {
  pilatus: { ...base, id: 'pilatus', name: 'Pilatus', amt: 60, close: 990, q: 'Pilatus, Kriens' },
  lion: { ...base, id: 'lion', name: 'Lion Monument', q: 'Löwendenkmal, Luzern' },
};
const lookup = (id: string): Activity | undefined => acts[id];
const day1: DayInfo = {
  n: 1, wd: 'Tue', dd: '22', date: 'Tue 22 Dec', title: 'Basel → the farm', from: 'Europcar', fromQ: 'EuroAirport',
  to: 'Farm', toQ: 'Farm Q', startsAtFarm: false, endsAtFarm: true, sunset: 998, area: 'basel', checks: [],
};
const v: Version = {
  id: 'v1', day: 1, label: 'Version 1', title: 'Pilatus + Lucerne', desc: '', leave: 660, back: 1260,
  stops: [['pilatus', 700, 240, 0], ['lion', 960, 30, 0]],
};
const details: TripDetails = { farmAddress: '', noPassName: '', bookingNotes: '' };
const ctx = { lookup, versions: [v], eur: 0.94, details };
let n = 0;
const uid = () => `u${n++}`;

describe('summarizeDay', () => {
  it('describes an empty day', () => {
    expect(summarizeDay(day1, emptyPlan(), ctx)).toMatchObject({
      version: 'Not planned yet', versionTitle: 'Nothing planned yet', leave: null, back: null, total: 0, warnCount: 0, routes: [],
    });
  });
  it('describes a day copied from a version', () => {
    const s = summarizeDay(day1, fromVersion(v, uid), ctx);
    expect(s.version).toBe('Version 1');
    expect(s.versionTitle).toBe('Pilatus + Lucerne');
    expect(s.stops.map((x) => [x.name, x.time, x.meta, x.cost])).toEqual([
      ['Pilatus', '11:40', '4 h · until 15:40', 'CHF 60'],
      ['Lion Monument', '16:00', '30 min · until 16:30', 'Free'],
    ]);
    expect([s.leave, s.back, s.total]).toEqual([660, 1260, 60]);
    expect(s.routes).toHaveLength(1);
    expect(s.routes[0].url).toContain('origin=EuroAirport');
  });
  it('counts stop warnings and day warnings together', () => {
    let p = fromVersion(v, uid);
    const [pilatus, lion] = p.stops.map((s) => s.uid);
    for (let i = 0; i < 4; i++) p = editStop(p, pilatus, 'longer');
    for (let i = 0; i < 3; i++) p = editStop(p, lion, 'later');
    const s = summarizeDay(day1, p, ctx);
    expect(s.version).toBe('Version 1, edited');
    expect(s.stops[0].warns).toEqual(['Closes at 16:30, you’d stay until 16:40']);
    expect(s.back).toBe(1305);
    expect(s.dayWarns).toEqual(['Arriving after 21:30: tell the host']);
    expect(s.warnCount).toBe(2);
  });
  it('shows unknown places without crashing', () => {
    const s = summarizeDay(day1, addStop(emptyPlan(), 'gone', 600, 60, uid), ctx);
    expect(s.stops[0]).toMatchObject({ name: 'Unknown place', known: false, cost: '' });
    expect([s.version, s.versionTitle]).toEqual(['Your own plan', 'Your own stops']);
  });
  it('notes walking only from the second stop on', () => {
    let p = addStop(emptyPlan(), 'pilatus', 600, 60, uid);
    p = addStop(p, 'lion', 700, 30, uid);
    p = editStop(p, p.stops[0].uid, 'walk');
    p = editStop(p, p.stops[1].uid, 'walk');
    expect(summarizeDay(day1, p, ctx).stops.map((x) => [x.walking, x.walkNote])).toEqual([[true, false], [true, true]]);
  });
});
```

- [ ] **Step 3: Run both to make sure they fail**

Run: `npx vitest run src/model/activities.test.ts src/model/day.test.ts`
Expected: FAIL. Vitest can't resolve the imports `./activities` and `./day`.

- [ ] **Step 4: Write `src/model/activities.ts`**

```ts
import type { Activity, Area, DayPlan } from './types';
import { dtx } from './time';
import { num } from './costs';

export type Filter = 'all' | 'free' | 'open' | 'notplanned';

export function plannedDays(plans: Record<number, DayPlan>): Map<string, number[]> {
  const m = new Map<string, number[]>();
  for (const n of [1, 2, 3, 4, 5]) {
    for (const s of plans[n]?.stops ?? []) {
      const l = m.get(s.act) ?? [];
      if (!l.includes(n)) l.push(n);
      m.set(s.act, l);
    }
  }
  return m;
}

export const plannedText = (days: number[] | undefined): string => (days?.length ? `In Day ${days.join(' & ')}` : '');

export function filterActs(
  all: Activity[],
  o: { area: string; filter: Filter; search: string },
  planned: Map<string, number[]>,
): Activity[] {
  const q = o.search.trim().toLowerCase();
  let list = q ? all.filter((a) => `${a.name} ${a.desc}`.toLowerCase().includes(q)) : all.filter((a) => a.area === o.area);
  if (o.filter === 'free') list = list.filter((a) => !a.amt && a.status !== 'closed' && !a.fixed && !a.noCost);
  if (o.filter === 'open') list = list.filter((a) => a.status === 'open');
  if (o.filter === 'notplanned') list = list.filter((a) => !planned.has(a.id) && a.status !== 'closed');
  return list;
}

export function statusText(a: Activity, area: Area | undefined): string {
  if (a.own) return 'Added by you';
  if (a.fixed) return 'Fixed time';
  const on = area?.on ?? 'your date';
  if (a.status === 'open') return `Open on ${on}`;
  if (a.status === 'closed') return `Closed on ${on}`;
  return 'Not confirmed on your date';
}

export interface OwnForm {
  name: string;
  area: string;
  price: string;
  dur: string;
  link: string;
  note: string;
}

export const blankForm = (area: string): OwnForm => ({ name: '', area, price: '', dur: '60', link: '', note: '' });

export function makeOwnActivity(f: OwnForm, id: string): Activity | string {
  const name = f.name.trim();
  if (!name) return 'Give it a name first.';
  const typed = f.price.trim();
  const amt = Number.parseFloat(typed.replace(',', '.'));
  if (typed && (!Number.isFinite(amt) || amt < 0)) return 'The price should be a number, like 12.50.';
  const price = typed && amt > 0 ? amt : 0;
  const durIn = Number.parseInt(f.dur, 10);
  const dur = Number.isFinite(durIn) ? Math.min(600, Math.max(15, Math.round(durIn / 5) * 5)) : 60;
  const link = f.link.trim();
  return {
    id, area: f.area, type: 'town', own: true, name,
    desc: f.note.trim() || 'Added by you.',
    price: price ? `CHF ${num(price)}` : 'Free', amt: price, cur: 'CHF',
    dur, durText: dtx(dur), hours: 'Not checked yet', status: 'unconfirmed', q: name,
    ...(link ? { link } : {}),
  };
}
```

- [ ] **Step 5: Write `src/model/day.ts`**

```ts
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
```

- [ ] **Step 6: Run both tests to make sure they pass**

Run: `npx vitest run src/model/activities.test.ts src/model/day.test.ts`
Expected: PASS, 11 + 5 tests.

- [ ] **Step 7: Commit**

```bash
git add src/model/activities.ts src/model/activities.test.ts src/model/day.ts src/model/day.test.ts
git commit -m "feat(model): activity filters, own activities, day summary"
```

### Task 8: The My Maps file (KML)

**Model:** Opus

**Files:**
- Create: `src/model/kml.ts`
- Test: `src/model/kml.test.ts`

**Interfaces:**
- Consumes: `fmt` (Task 2); `parseMapsLink` and `waypoint` (Task 6).
- Produces:
  - Types: `interface KmlPin { name; time; lat?; lon?; address }`, `interface KmlDay { n; date; title; pins: KmlPin[] }`.
  - Constants and helpers: `DAY_COLORS`, `kmlColor(hex): string`.
  - Building the file:
    - `kmlDays(days: DayInfo[], plans, lookup): KmlDay[]`
    - `buildKml(docName, days: KmlDay[]): string`

- [ ] **Step 1: Write the failing test `src/model/kml.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo } from './types';
import { emptyPlan } from './plan';
import { buildKml, kmlColor, kmlDays, type KmlDay } from './kml';

const days: KmlDay[] = [
  { n: 1, date: 'Tue 22 Dec', title: 'Basel → the farm', pins: [{ name: 'Bars & Café <1>', time: '11:30', lat: 47.5, lon: 7.6, address: 'x' }] },
  { n: 2, date: 'Wed 23 Dec', title: 'Lucerne', pins: [{ name: 'No coordinates', time: '09:30', address: 'Zytglogge, Bern' }] },
];

describe('buildKml', () => {
  const kml = buildKml('Christmas in the Alps', days);
  it('is a KML document with one folder per day', () => {
    expect(kml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(kml).toContain('<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Christmas in the Alps</name>');
    expect(kml.match(/<Folder>/g)).toHaveLength(2);
    expect(kml).toContain('<Folder><name>Day 1 · Tue 22 Dec · Basel → the farm</name>');
  });
  it('escapes names and writes coordinates as lon,lat', () => {
    expect(kml).toContain('<name>11:30 Bars &amp; Café &lt;1&gt;</name>');
    expect(kml).toContain('<coordinates>7.6,47.5,0</coordinates>');
  });
  it('falls back to an address when there are no coordinates', () => {
    expect(kml).toContain('<address>Zytglogge, Bern</address>');
    expect(kml.match(/<Point>/g)).toHaveLength(1);
  });
  it('gives each day its own colour', () => {
    expect(kmlColor('#B4232C')).toBe('ff2c23b4');
    expect(kml).toContain('<Style id="day1"><IconStyle><color>ff2c23b4</color>');
    expect(kml).toContain('<styleUrl>#day2</styleUrl>');
  });
});

describe('kmlDays', () => {
  it('turns plans into pins with times, skipping unknown places', () => {
    const a: Activity = {
      id: 'lion', area: 'luz', type: 'town', name: 'Lion Monument', desc: '', price: '', amt: 0, cur: 'CHF',
      dur: 30, durText: '30 min', hours: '', status: 'open', q: 'Löwendenkmal, Luzern', lat: 47.0585, lon: 8.3105,
    };
    const own: Activity = { ...a, id: 'own-1', name: 'Fondue', own: true, lat: undefined, lon: undefined, link: 'https://www.google.com/maps/place/X/@46.1,7.2,15z' };
    const byId: Record<string, Activity> = { lion: a, 'own-1': own };
    const info = [{ n: 2, date: 'Wed 23 Dec', title: 'Lucerne' }] as DayInfo[];
    const plan = {
      ...emptyPlan(),
      stops: [
        { uid: 'a', act: 'lion', t: 795, dur: 30, walk: false },
        { uid: 'b', act: 'own-1', t: 900, dur: 60, walk: false },
        { uid: 'c', act: 'gone', t: 1000, dur: 60, walk: false },
      ],
    };
    expect(kmlDays(info, { 2: plan }, (id) => byId[id])).toEqual([{
      n: 2, date: 'Wed 23 Dec', title: 'Lucerne',
      pins: [
        { name: 'Lion Monument', time: '13:15', lat: 47.0585, lon: 8.3105, address: 'Löwendenkmal, Luzern' },
        { name: 'Fondue', time: '15:00', lat: 46.1, lon: 7.2, address: '46.1,7.2' },
      ],
    }]);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/kml.test.ts`
Expected: FAIL. Vitest can't resolve the import `./kml`.

- [ ] **Step 3: Write `src/model/kml.ts`**

```ts
import type { DayInfo, DayPlan, Lookup } from './types';
import { fmt } from './time';
import { parseMapsLink, waypoint } from './maps';

export interface KmlPin {
  name: string;
  time: string;
  lat?: number;
  lon?: number;
  address: string;
}

export interface KmlDay {
  n: number;
  date: string;
  title: string;
  pins: KmlPin[];
}

export const DAY_COLORS = ['#B4232C', '#1F4E86', '#23663A', '#7A4A00', '#4D3B8C'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function kmlColor(hex: string): string {
  const h = hex.replace('#', '').toLowerCase();
  return `ff${h.slice(4, 6)}${h.slice(2, 4)}${h.slice(0, 2)}`;
}

export function kmlDays(days: DayInfo[], plans: Record<number, DayPlan>, lookup: Lookup): KmlDay[] {
  return days.map((d) => ({
    n: d.n,
    date: d.date,
    title: d.title,
    pins: (plans[d.n]?.stops ?? []).flatMap((s): KmlPin[] => {
      const a = lookup(s.act);
      if (!a) return [];
      let lat = a.lat;
      let lon = a.lon;
      if ((lat == null || lon == null) && a.own && a.link) {
        const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(parseMapsLink(a.link) ?? '');
        if (m) {
          lat = Number(m[1]);
          lon = Number(m[2]);
        }
      }
      return [{ name: a.name, time: fmt(s.t), lat, lon, address: waypoint(a) }];
    }),
  }));
}

export function buildKml(docName: string, days: KmlDay[]): string {
  const styles = days
    .map((d) => {
      const color = kmlColor(DAY_COLORS[(d.n - 1) % DAY_COLORS.length]);
      return `<Style id="day${d.n}"><IconStyle><color>${color}</color><Icon><href>https://maps.google.com/mapfiles/kml/paddle/wht-blank.png</href></Icon></IconStyle></Style>`;
    })
    .join('');
  const folders = days
    .map((d) => {
      const marks = d.pins
        .map((p) => {
          const where = p.lat != null && p.lon != null
            ? `<Point><coordinates>${p.lon},${p.lat},0</coordinates></Point>`
            : `<address>${esc(p.address)}</address>`;
          return `<Placemark><name>${esc(`${p.time} ${p.name}`)}</name><description>${esc(`Day ${d.n} · ${d.date} · ${p.time}`)}</description><styleUrl>#day${d.n}</styleUrl>${where}</Placemark>`;
        })
        .join('');
      return `<Folder><name>${esc(`Day ${d.n} · ${d.date} · ${d.title}`)}</name>${marks}</Folder>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${esc(docName)}</name>${styles}${folders}</Document></kml>\n`;
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/kml.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Commit**

```bash
git add src/model/kml.ts src/model/kml.test.ts
git commit -m "feat(model): KML export for Google My Maps"
```

### Task 9: Backup, restore checks and data migration

**Model:** Opus

**Files:**
- Create: `src/model/backup.ts`
- Test: `src/model/backup.test.ts`

**Interfaces:**
- Consumes: the `AppState` type.
- Produces:
  - `SCHEMA = 1`
  - `toBackup(state, now?): string`
  - `validateState(s: unknown): string | null`, which returns an error message or null
  - `migrate(raw: unknown, defaults: AppState): AppState | null`
  - `type ParseResult = { ok: true; state } | { ok: false; error }`
  - `parseBackup(text, defaults): ParseResult`

- [ ] **Step 1: Write the failing test `src/model/backup.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { AppState } from './types';
import { emptyPlan } from './plan';
import { migrate, parseBackup, toBackup } from './backup';

const defaults = (): AppState => ({
  schema: 1,
  plans: { 1: emptyPlan(), 2: emptyPlan(), 3: emptyPlan(), 4: emptyPlan(), 5: emptyPlan() },
  notes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
  checks: [{ id: 'c01', text: 'Pack', when: 'Before 22 Dec', done: false }],
  custom: [],
  eur: 0.94,
  details: { farmAddress: '', noPassName: '', bookingNotes: '' },
});
const full = (): AppState => {
  const s = defaults();
  s.plans[2] = { tpl: 'v1', edited: true, leave: 485, back: 1155, start: 570, end: 902, stops: [{ uid: 'u1', act: 'lion-monument', t: 795, dur: 30, walk: true }] };
  s.notes[2] = 'Park at P2';
  s.checks[0].done = true;
  s.custom = [{
    id: 'own-1', area: 'luz', type: 'town', own: true, name: 'Fondue', desc: 'Added by you.', price: 'Free', amt: 0,
    cur: 'CHF', dur: 60, durText: '1 h', hours: 'Not checked yet', status: 'unconfirmed', q: 'Fondue',
  }];
  s.eur = 0.97;
  s.details = { farmAddress: 'Farm road 1', noPassName: 'Sam', bookingNotes: 'Car at 10:00' };
  return s;
};
const file = (state: unknown, extra: object = {}) => JSON.stringify({ app: 'christmas-alps', schema: 1, saved: '', state, ...extra });

describe('backup round trip', () => {
  it('restores exactly what was saved', () => {
    const text = toBackup(full(), new Date('2026-12-20T08:00:00Z'));
    expect(JSON.parse(text)).toMatchObject({ app: 'christmas-alps', schema: 1, saved: '2026-12-20T08:00:00.000Z' });
    expect(parseBackup(text, defaults())).toEqual({ ok: true, state: full() });
  });
});

describe('refusing bad files', () => {
  it('refuses something that is not JSON', () => {
    expect(parseBackup('PK\u0003\u0004', defaults())).toEqual({ ok: false, error: 'This file couldn’t be read as a backup.' });
  });
  it("refuses another app's file", () => {
    expect(parseBackup(JSON.stringify({ app: 'other' }), defaults())).toEqual({ ok: false, error: 'This file isn’t a Christmas Alps backup.' });
  });
  it('refuses a backup from a newer app', () => {
    expect(parseBackup(file(full(), { schema: 2 }), defaults())).toEqual({ ok: false, error: 'This backup is from a newer version of the app.' });
  });
  it('names a missing day', () => {
    const s = full() as unknown as { plans: Record<string, unknown> };
    delete s.plans[3];
    expect(parseBackup(file(s), defaults())).toEqual({ ok: false, error: 'The backup is missing Day 3.' });
  });
  it('names a day with a broken stop', () => {
    const s = full();
    (s.plans[2].stops[0] as unknown as { t: string }).t = 'noon';
    expect(parseBackup(file(s), defaults())).toEqual({ ok: false, error: 'Day 2 has a broken stop.' });
  });
  it('refuses a broken euro rate', () => {
    expect(parseBackup(file({ ...full(), eur: 9 }), defaults())).toEqual({ ok: false, error: 'The backup’s euro rate is broken.' });
  });
});

describe('migrate', () => {
  it('fills in parts an older save does not have', () => {
    const old: Partial<AppState> = { ...full() };
    delete old.details;
    delete old.custom;
    expect(migrate(old, defaults())).toEqual({ ...full(), details: defaults().details, custom: [] });
  });
  it('gives up on something that is not saved app data', () => {
    expect(migrate('hello', defaults())).toBeNull();
    expect(migrate({ plans: 'x' }, defaults())).toBeNull();
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/backup.test.ts`
Expected: FAIL. Vitest can't resolve the import `./backup`.

- [ ] **Step 3: Write `src/model/backup.ts`**

```ts
import type { AppState } from './types';

export const SCHEMA = 1;
const APP = 'christmas-alps';

export type ParseResult = { ok: true; state: AppState } | { ok: false; error: string };

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === 'string';
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

export function toBackup(state: AppState, now: Date = new Date()): string {
  return JSON.stringify({ app: APP, schema: SCHEMA, saved: now.toISOString(), state }, null, 1);
}

export function validateState(s: unknown): string | null {
  if (!isObj(s)) return 'The backup has no trip data in it.';
  if (!isObj(s.plans)) return 'The backup has no day plans.';
  for (const n of [1, 2, 3, 4, 5]) {
    const p = s.plans[n];
    if (!isObj(p) || !Array.isArray(p.stops)) return `The backup is missing Day ${n}.`;
    for (const st of p.stops) {
      if (!isObj(st) || !isStr(st.uid) || !isStr(st.act) || !isNum(st.t) || !isNum(st.dur) || typeof st.walk !== 'boolean') {
        return `Day ${n} has a broken stop.`;
      }
    }
  }
  if (!isObj(s.notes)) return 'The backup’s day notes are broken.';
  if (!Array.isArray(s.checks) || !s.checks.every((c) => isObj(c) && isStr(c.id) && isStr(c.text) && isStr(c.when) && typeof c.done === 'boolean')) {
    return 'The backup’s checklist is broken.';
  }
  if (!Array.isArray(s.custom) || !s.custom.every((a) => isObj(a) && isStr(a.id) && isStr(a.name))) {
    return 'The backup’s own activities are broken.';
  }
  if (!isNum(s.eur) || s.eur < 0.5 || s.eur > 1.5) return 'The backup’s euro rate is broken.';
  const d = s.details;
  if (!isObj(d) || !isStr(d.farmAddress) || !isStr(d.noPassName) || !isStr(d.bookingNotes)) return 'The backup’s trip details are broken.';
  return null;
}

function merge(raw: Record<string, unknown>, defaults: AppState): Record<string, unknown> {
  return {
    ...defaults,
    ...raw,
    schema: 1,
    details: { ...defaults.details, ...(isObj(raw.details) ? raw.details : {}) },
  };
}

export function migrate(raw: unknown, defaults: AppState): AppState | null {
  if (!isObj(raw)) return null;
  const m = merge(raw, defaults);
  return validateState(m) ? null : (m as unknown as AppState);
}

export function parseBackup(text: string, defaults: AppState): ParseResult {
  let file: unknown;
  try {
    file = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file couldn’t be read as a backup.' };
  }
  if (!isObj(file) || file.app !== APP) return { ok: false, error: 'This file isn’t a Christmas Alps backup.' };
  if (!isNum(file.schema) || file.schema > SCHEMA) return { ok: false, error: 'This backup is from a newer version of the app.' };
  if (!isObj(file.state)) return { ok: false, error: 'The backup has no trip data in it.' };
  const m = merge(file.state, defaults);
  const error = validateState(m);
  return error ? { ok: false, error } : { ok: true, state: m as unknown as AppState };
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/backup.test.ts`
Expected: PASS, 9 tests.

- [ ] **Step 5: Run the whole model suite and commit**

Run: `npx vitest run src/model`
Expected: PASS, every file.

```bash
git add src/model/backup.ts src/model/backup.test.ts
git commit -m "feat(model): backup file, restore checks, migration"
```

### Task 10: Read the trip page

**Model:** Opus

**Files:**
- Create:
  - Code: `scripts/lib/slug.ts`, `scripts/lib/raw.ts`, `scripts/lib/extract.ts`
  - Command: `scripts/extract.ts`
  - Test fixture: `tests/fixtures/mini-artifact.html`
- Test: `scripts/lib/slug.test.ts`, `scripts/lib/extract.test.ts`
- Output, private and not committed: `data-src/private/extracted.json`

**Interfaces:**
- Consumes: `parseClock` (Task 2).
- Produces:
  - `slug(s): string`
  - Types:
    - `RawGroup`
    - `RawAct { id; group; name; desc; price; est; time; hours; extras; status; statusText; bookText; book?; src?; note?; inPlans }`
    - `RawStop { t; kind; name; text }`, where `kind` is `'~'` for a travel step, or the page's `data-n` value (`'S'`, `'0'`, `'1'`…, `'H'`, `'B'`)
    - `RawPanel { id; oldDay; key; eyebrow; title; intro; stops }`
    - `Extracted { groups; acts; panels }`
  - `extract(html): Extracted`

- [ ] **Step 1: Write the failing test `scripts/lib/slug.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { slug } from './slug';

describe('slug', () => {
  it('makes the activity ids used across the data', () => {
    expect(slug('Château de Chillon')).toBe('chateau-de-chillon');
    expect(slug('Aiguille du Midi, 3,842 m')).toBe('aiguille-du-midi-3-842-m');
    expect(slug('Rhine Falls & Zürich')).toBe('rhine-falls-and-zurich');
    expect(slug('Rochers-de-Naye and Santa’s House')).toBe('rochers-de-naye-and-santa-s-house');
    expect(slug('  1-hour lake cruise (Bürgenstock catamaran) ')).toBe('1-hour-lake-cruise-burgenstock-catamaran');
  });
});
```

- [ ] **Step 2: Create the fixture `tests/fixtures/mini-artifact.html`**

This is a small, made-up page with the same structure as the trip page. It contains nothing private.

```html
<!doctype html><html><body>
<section class="panel" id="d1-p-v1" hidden><div class="phead"><span class="eyebrow">Version 1 · test</span><h2>Lake, then town</h2><p>Intro text.</p></div><ol class="tt"><li class="stop"><div class="t">07:00</div><div class="body" data-n="S"><h4>Leave home</h4><p class="what">Early start.</p></div></li><li class="stop leg"><div class="t">08:45</div><div class="body"><p>Arrive and park.</p></div></li><li class="stop"><div class="t">09:00</div><div class="body" data-n="0"><h4>Buy the pass</h4><p>At the desk.</p></div></li><li class="stop"><div class="t">09:15</div><div class="body" data-n="1"><h4>Château by the lake</h4><p class="what">Towers &amp; halls.</p></div></li><li class="stop"><div class="t">10:45</div><div class="body" data-n="2"><h4>Old town walk</h4><p>Ten minutes on foot.</p></div></li><li class="stop leg"><div class="t">12:00</div><div class="body"><p>Drive home: 50 km.</p></div></li><li class="stop"><div class="t">13:00</div><div class="body" data-n="H"><h4>Back home</h4></div></li></ol></section>
<section class="panel" id="d1-p-best" hidden><div class="phead"><h2>Ranking</h2></div></section>
<div id="acts-list"><div class="agroup"><h3>Lake town</h3><p class="gdate">Wed 23 Dec · day 1</p><ul class="alist"><li class="act" data-free="0"><div class="atop"><b>Château by the lake</b><span class="price">CHF 15</span><span class="est">check</span></div><p class="adesc">Medieval castle.</p><div class="amore"><span><b>Time</b> 1 h – 1 h 30</span><span><b>Hours</b> 10:00–17:00, last entry 16:00</span><span>Students CHF 12.50</span></div><div class="av"><span class="avb ok">Open on your date</span><span class="avt">Book online</span><a class="bk" href="https://example.org/book">Book</a><a class="src" href="https://example.org/src">source</a><span class="avn">Winter hours.</span><span class="avn">Price checked.</span></div><div class="vts"><a class="vt" href="#d1-v1">Day 1 V1</a></div></li><li class="act closed" data-free="1"><div class="atop"><b>Summer gorge</b><span class="price free">Closed</span></div><div class="amore"><span><b>Hours</b> May–Oct</span></div><div class="av"><span class="avb bad">Closed on your date</span><span class="avt">No ticket needed</span></div><div class="vts"><span class="vt nop">Not in any plan</span></div></li></ul></div></div>
</body></html>
```

- [ ] **Step 3: Write the failing test `scripts/lib/extract.test.ts`**

```ts
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extract } from './extract';

const out = extract(readFileSync('tests/fixtures/mini-artifact.html', 'utf8'));

describe('extract', () => {
  it('reads the activity groups', () => {
    expect(out.groups).toEqual([{ index: 0, title: 'Lake town', date: 'Wed 23 Dec · day 1' }]);
  });
  it('reads every field of an activity', () => {
    expect(out.acts[0]).toEqual({
      id: 'chateau-by-the-lake', group: 0, name: 'Château by the lake', desc: 'Medieval castle.',
      price: 'CHF 15', est: true, time: '1 h – 1 h 30', hours: '10:00–17:00, last entry 16:00',
      extras: ['Students CHF 12.50'], status: 'open', statusText: 'Open on your date', bookText: 'Book online',
      book: 'https://example.org/book', src: 'https://example.org/src', note: 'Winter hours. · Price checked.',
      inPlans: ['d1-v1'],
    });
  });
  it('reads a closed activity with missing parts', () => {
    expect(out.acts[1]).toEqual({
      id: 'summer-gorge', group: 0, name: 'Summer gorge', desc: '', price: 'Closed', est: false, time: '',
      hours: 'May–Oct', extras: [], status: 'closed', statusText: 'Closed on your date', bookText: 'No ticket needed', inPlans: [],
    });
  });
  it('reads version panels and skips the ranking panel', () => {
    expect(out.panels.map((p) => p.id)).toEqual(['d1-p-v1']);
    const p = out.panels[0];
    expect([p.oldDay, p.key, p.eyebrow, p.title, p.intro]).toEqual([1, 'v1', 'Version 1 · test', 'Lake, then town', 'Intro text.']);
    expect(p.stops.map((s) => [s.t, s.kind, s.name])).toEqual([
      [420, 'S', 'Leave home'], [525, '~', ''], [540, '0', 'Buy the pass'], [555, '1', 'Château by the lake'],
      [645, '2', 'Old town walk'], [720, '~', ''], [780, 'H', 'Back home'],
    ]);
    expect(p.stops[3].text).toBe('Towers & halls.');
    expect(p.stops[1].text).toBe('Arrive and park.');
  });
});
```

- [ ] **Step 4: Run both to make sure they fail**

Run: `npx vitest run scripts/lib/slug.test.ts scripts/lib/extract.test.ts`
Expected: FAIL. Vitest can't resolve the imports `./slug` and `./extract`.

- [ ] **Step 5: Write `scripts/lib/slug.ts`, `scripts/lib/raw.ts` and `scripts/lib/extract.ts`**

`scripts/lib/slug.ts`:
```ts
export function slug(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
```

`scripts/lib/raw.ts`:
```ts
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
```

`scripts/lib/extract.ts`:
```ts
import { parse, type HTMLElement } from 'node-html-parser';
import { parseClock } from '../../src/model/time';
import { slug } from './slug';
import type { Extracted, RawAct, RawGroup, RawPanel, RawStop } from './raw';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const after = (all: string, head: string) => (head && all.startsWith(head) ? all.slice(head.length).trim() : all);

function readAct(li: HTMLElement, group: number): RawAct {
  const name = clean(li.querySelector('.atop b')?.text ?? '');
  let time = '';
  let hours = '';
  const extras: string[] = [];
  for (const sp of li.querySelectorAll('.amore > span')) {
    const label = clean(sp.querySelector('b')?.text ?? '');
    const all = clean(sp.text);
    if (label === 'Time') time = after(all, label);
    else if (label === 'Hours') hours = after(all, label);
    else extras.push(all);
  }
  const avb = li.querySelector('.avb');
  const status = avb?.classList.contains('bad') ? 'closed' : avb?.classList.contains('wait') ? 'unconfirmed' : 'open';
  const notes = li.querySelectorAll('.avn').map((n) => clean(n.text)).filter(Boolean);
  const book = li.querySelector('a.bk')?.getAttribute('href');
  const src = li.querySelector('a.src')?.getAttribute('href');
  return {
    id: slug(name),
    group,
    name,
    desc: clean(li.querySelector('.adesc')?.text ?? ''),
    price: clean(li.querySelector('.atop .price')?.text ?? ''),
    est: !!li.querySelector('.atop .est'),
    time,
    hours,
    extras,
    status,
    statusText: clean(avb?.text ?? ''),
    bookText: clean(li.querySelector('.avt')?.text ?? ''),
    ...(book ? { book } : {}),
    ...(src ? { src } : {}),
    ...(notes.length ? { note: notes.join(' · ') } : {}),
    inPlans: li.querySelectorAll('.vts a.vt').map((a) => (a.getAttribute('href') ?? '').replace(/^#/, '')).filter(Boolean),
  };
}

function readPanel(sec: HTMLElement): RawPanel | null {
  const id = sec.getAttribute('id') ?? '';
  const m = /^d(\d)-p-([a-z]\d)$/.exec(id);
  if (!m) return null;
  const stops = sec.querySelectorAll('ol.tt > li.stop').map((li): RawStop => {
    const body = li.querySelector('.body');
    const name = clean(body?.querySelector('h4')?.text ?? '');
    return {
      t: parseClock(clean(li.querySelector('.t')?.text ?? '')),
      kind: li.classList.contains('leg') ? '~' : body?.getAttribute('data-n') ?? '?',
      name,
      text: after(clean(body?.text ?? ''), name),
    };
  });
  return {
    id,
    oldDay: Number(m[1]),
    key: m[2],
    eyebrow: clean(sec.querySelector('.phead .eyebrow')?.text ?? ''),
    title: clean(sec.querySelector('.phead h2')?.text ?? ''),
    intro: clean(sec.querySelector('.phead p')?.text ?? ''),
    stops,
  };
}

export function extract(html: string): Extracted {
  const root = parse(html);
  const groups: RawGroup[] = [];
  const acts: RawAct[] = [];
  root.querySelectorAll('#acts-list .agroup').forEach((g, index) => {
    groups.push({ index, title: clean(g.querySelector('h3')?.text ?? ''), date: clean(g.querySelector('.gdate')?.text ?? '') });
    for (const li of g.querySelectorAll('li.act')) acts.push(readAct(li, index));
  });
  const panels = root.querySelectorAll('section.panel').map(readPanel).filter((p): p is RawPanel => p !== null);
  return { groups, acts, panels };
}
```

- [ ] **Step 6: Run the tests to make sure they pass**

Run: `npx vitest run scripts/lib/slug.test.ts scripts/lib/extract.test.ts`
Expected: PASS, 1 + 4 tests.

- [ ] **Step 7: Write the command `scripts/extract.ts` and run it on the real page**

```ts
import { readFileSync, writeFileSync } from 'node:fs';
import { extract } from './lib/extract';

const out = extract(readFileSync('data-src/private/artifact.html', 'utf8'));
writeFileSync('data-src/private/extracted.json', JSON.stringify(out, null, 1));
const ids = new Set(out.acts.map((a) => a.id)).size;
console.log(`groups ${out.groups.length}, activities ${out.acts.length}, versions ${out.panels.length}, unique ids ${ids}`);
```

Run: `npm run data:extract`
Expected: `groups 15, activities 177, versions 18, unique ids 177`

- [ ] **Step 8: Commit, leaving out the private output**

```bash
git add scripts/lib/slug.ts scripts/lib/slug.test.ts scripts/lib/raw.ts scripts/lib/extract.ts scripts/lib/extract.test.ts scripts/extract.ts tests/fixtures/mini-artifact.html
git commit -m "feat(data): extract activities and versions from the trip page"
```

### Task 11: The trip changes file

**Model:** Opus

**Files:**
- Create: `scripts/lib/overrides.ts`, `data-src/overrides.json`
- Test: `scripts/lib/overrides.test.ts`

**Interfaces:**
- Consumes: `Activity`, `Area`, `CheckSeed`, `DayInfo`, `ACT_TYPES` (Task 2).
- Produces:
  - Types:
    - `AddAct`: an `Activity` whose `open`, `close` and `last` are `"hh:mm"` strings.
    - `OvDay`: a `DayInfo` whose `sunset` is an `"hh:mm"` string.
    - `Day1Version { id; label; title; desc; stops: [act, "hh:mm", dur, walk][] }`
    - `TextFix`: replacement text, keyed by field name: `name`, `desc`, `price`, `hours` or `note`.
    - `Overrides { farmQ; airportQ; franceAreas; areas; groupArea; areaFix; remove; add; text; days; day1Versions; known; checks; checkedOn }`
  - `loadOverrides(path?): Overrides`
- What the fields mean:
  - `groupArea[i]` is the app area for trip-page group `i`.
  - `known["day/versionId"]` lists the warnings that version is allowed to show.

- [ ] **Step 1: Write the failing test `scripts/lib/overrides.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { ACT_TYPES } from '../../src/model/types';
import { parseClock } from '../../src/model/time';
import { loadOverrides } from './overrides';

const ov = loadOverrides();
const areaIds = new Set(ov.areas.map((a) => a.id));

describe('data-src/overrides.json', () => {
  it('maps every trip-page group and day to a known area', () => {
    expect(ov.groupArea).toHaveLength(15);
    const used = [...ov.groupArea, ...Object.values(ov.areaFix), ...ov.days.map((d) => d.area), ...ov.add.map((a) => a.area), ...ov.franceAreas];
    for (const a of used) expect(areaIds.has(a), a).toBe(true);
  });
  it('removes the 14 activities that were only on the old route', () => {
    expect(new Set(ov.remove).size).toBe(14);
  });
  it('adds three complete activities', () => {
    expect(ov.add.map((a) => a.id)).toEqual(['friend-pickup-basel-bad', 'emmental-show-dairy-affoltern', 'grocery-shop-huttwil']);
    for (const a of ov.add) {
      expect(ACT_TYPES).toContain(a.type);
      for (const t of [a.open, a.close, a.last]) if (t != null) expect(() => parseClock(t)).not.toThrow();
    }
  });
  it('describes the five days', () => {
    expect(ov.days.map((d) => d.n)).toEqual([1, 2, 3, 4, 5]);
    for (const d of ov.days) expect(() => parseClock(d.sunset)).not.toThrow();
  });
  it('has three Day 1 versions with readable times', () => {
    expect(ov.day1Versions.map((v) => v.id)).toEqual(['v1', 'v2', 'v3']);
    for (const v of ov.day1Versions) for (const [, t] of v.stops) expect(() => parseClock(t)).not.toThrow();
  });
  it('has 17 checklist items with unique ids', () => {
    expect(new Set(ov.checks.map((c) => c.id)).size).toBe(17);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run scripts/lib/overrides.test.ts`
Expected: FAIL. Vitest can't resolve the import `./overrides`.

- [ ] **Step 3: Write `scripts/lib/overrides.ts`**

```ts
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
  known: Record<string, string[]>;
  checks: CheckSeed[];
  checkedOn: string;
}

export const OVERRIDES_PATH = 'data-src/overrides.json';

export const loadOverrides = (path = OVERRIDES_PATH): Overrides => JSON.parse(readFileSync(path, 'utf8')) as Overrides;
```

- [ ] **Step 4: Write `data-src/overrides.json`**

What the file sets up:
- **Groups:** trip-page groups 0–14 are mapped to areas. Basel's Christmas market moves into the Basel area, and Murten into "Further out".
- **Day 1:** the three versions are the ones from the approved mock.
- **Checklist:** the items are the ones from the mock. They say "the host" and give no names, and they don't say how to get into the flat.

```json
{
  "farmQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
  "airportQ": "EuroAirport Basel-Mulhouse-Freiburg",
  "franceAreas": ["chp", "cht"],
  "areas": [
    { "id": "basel", "name": "Basel", "when": "Tue 22 Dec · Day 1", "on": "Tue 22 Dec" },
    { "id": "emme", "name": "Near the farm", "when": "Emmental · Day 1 or any evening", "on": "22–25 Dec" },
    { "id": "luz", "name": "Lucerne", "when": "Wed 23 Dec · Day 2", "on": "Wed 23 Dec" },
    { "id": "luzm", "name": "Lucerne mountains", "when": "Wed 23 Dec · Day 2", "on": "Wed 23 Dec" },
    { "id": "zrh", "name": "Rhine Falls & Zürich", "when": "Wed 23 Dec · Day 2", "on": "Wed 23 Dec" },
    { "id": "chp", "name": "Chamonix: your pass", "when": "Thu 24 Dec · Day 3", "on": "Thu 24 Dec" },
    { "id": "cht", "name": "Chamonix town", "when": "Thu 24 Dec · Day 3", "on": "Thu 24 Dec" },
    { "id": "gva", "name": "Lake Geneva", "when": "Thu 24 Dec · Day 3", "on": "Thu 24 Dec" },
    { "id": "grw", "name": "Grindelwald", "when": "Fri 25 – Sat 26 Dec · Days 4–5", "on": "25–26 Dec" },
    { "id": "lbr", "name": "Lauterbrunnen & Mürren", "when": "Fri 25 – Sat 26 Dec · Days 4–5", "on": "25–26 Dec" },
    { "id": "itl", "name": "Interlaken & Lake Brienz", "when": "Fri 25 – Sat 26 Dec · Days 4–5", "on": "25–26 Dec" },
    { "id": "thun", "name": "Thun & Kandersteg", "when": "Fri 25 – Sat 26 Dec · Days 4–5", "on": "25–26 Dec" },
    { "id": "bern", "name": "Bern", "when": "Wed 23, Fri 25 or Sat 26 Dec", "on": "your dates" },
    { "id": "far", "name": "Further out", "when": "Not in any plan · possible swaps", "on": "your dates" }
  ],
  "groupArea": ["basel", "luz", "luzm", "zrh", "basel", "chp", "cht", "gva", "grw", "lbr", "itl", "thun", "bern", "far", "basel"],
  "areaFix": { "murten-old-town": "far" },
  "remove": [
    "europa-park-winter-season-rust", "rulantica-water-park-rust", "caracalla-spa-baden-baden", "friedrichsbad-baden-baden",
    "merkur-funicular-baden-baden", "baden-baden-christmas-market", "karlsruhe-christmas-market",
    "schloss-bruchsal-and-music-automaton-museum", "triberg-waterfalls", "colmar-old-town-and-christmas-markets",
    "eguisheim", "strasbourg-old-town-and-christkindelsmarik", "gengenbach", "freiburg-old-town"
  ],
  "add": [
    {
      "id": "friend-pickup-basel-bad", "area": "basel", "type": "travel", "fixed": true,
      "name": "Pick up your friend at Basel Bad",
      "desc": "Basel Badischer Bahnhof, the German railway station on the Swiss side of the Rhine. The train is due at 13:00.",
      "price": "Fixed time", "amt": 0, "cur": "CHF", "dur": 15, "durText": "15 min", "hours": "Train due 13:00",
      "last": "13:00", "lastLabel": "Your friend arrives", "status": "open", "q": "Basel Badischer Bahnhof"
    },
    {
      "id": "emmental-show-dairy-affoltern", "area": "emme", "type": "museum",
      "name": "Emmental Show Dairy, Affoltern",
      "desc": "Watch Emmentaler being made the old way over a wood fire, with a self-guided walk, a cheese shop and a restaurant. A few minutes from the farm.",
      "price": "Free to look round · tours extra", "est": true, "amt": 0, "cur": "CHF", "dur": 90, "durText": "1–2 h",
      "hours": "09:00–17:00 daily, last self-guided walk 16:15", "open": "09:00", "last": "16:15",
      "lastLabel": "Last self-guided walk", "close": "17:00", "status": "open",
      "book": "https://www.emmentaler-schaukaeserei.ch", "q": "Emmentaler Schaukäserei, Affoltern im Emmental",
      "note": "Hours for 24–26 Dec not checked yet."
    },
    {
      "id": "grocery-shop-huttwil", "area": "emme", "type": "shop", "noCost": true,
      "name": "Big grocery shop for the stay",
      "desc": "Stock up for every breakfast and dinner: shops close early on 24 Dec and stay shut on 25 and 26 Dec. Huttwil, about 10 minutes from the farm, has supermarkets.",
      "price": "Shared food money", "amt": 0, "cur": "CHF", "dur": 40, "durText": "30–45 min",
      "hours": "Usually until 18:30 or 19:00 on weekdays · check", "open": "08:00", "close": "19:00",
      "status": "unconfirmed", "q": "Coop Huttwil"
    }
  ],
  "text": {},
  "days": [
    {
      "n": 1, "wd": "Tue", "dd": "22", "date": "Tue 22 Dec", "title": "Basel → the farm",
      "from": "Europcar, Basel EuroAirport", "fromQ": "EuroAirport Basel-Mulhouse-Freiburg",
      "to": "the farm flat", "toQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "startsAtFarm": false, "endsAtFarm": true, "sunset": "16:38", "area": "basel",
      "checks": [
        { "label": "Your friend’s train to Basel Bad", "url": "https://www.bahn.com/en" },
        { "label": "Basel Christmas market", "url": "https://www.bs.ch/weihnachtsmarkt" }
      ]
    },
    {
      "n": 2, "wd": "Wed", "dd": "23", "date": "Wed 23 Dec", "title": "Farm ⇄ Lucerne or Zürich",
      "from": "the farm flat", "fromQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "to": "the farm flat", "toQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "startsAtFarm": true, "endsAtFarm": true, "sunset": "16:41", "area": "luz",
      "checks": [
        { "label": "Pilatus: lifts and webcam", "url": "https://www.pilatus.ch" },
        { "label": "Rigi: trains and webcam", "url": "https://www.rigi.ch" }
      ]
    },
    {
      "n": 3, "wd": "Thu", "dd": "24", "date": "Thu 24 Dec", "title": "Farm ⇄ Chamonix",
      "from": "the farm flat", "fromQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "to": "the farm flat", "toQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "startsAtFarm": true, "endsAtFarm": true, "sunset": "16:52", "area": "chp",
      "checks": [
        { "label": "Mont Blanc lifts: live status", "url": "https://www.montblancnaturalresort.com" },
        { "label": "Chamonix road conditions", "url": "https://www.chamonix.com" }
      ]
    },
    {
      "n": 4, "wd": "Fri", "dd": "25", "date": "Fri 25 Dec", "title": "Farm ⇄ Bernese Oberland",
      "from": "the farm flat", "fromQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "to": "the farm flat", "toQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "startsAtFarm": true, "endsAtFarm": true, "sunset": "16:45", "area": "grw",
      "checks": [
        { "label": "Jungfrau lifts and webcams", "url": "https://www.jungfrau.ch" },
        { "label": "Schilthorn webcam", "url": "https://schilthorn.ch" }
      ]
    },
    {
      "n": 5, "wd": "Sat", "dd": "26", "date": "Sat 26 Dec", "title": "Farm → the Alps → Basel",
      "from": "the farm flat", "fromQ": "Waltrigen, 3463 Häusernmoos im Emmental, Switzerland",
      "to": "Basel EuroAirport area", "toQ": "EuroAirport Basel-Mulhouse-Freiburg",
      "startsAtFarm": true, "endsAtFarm": false, "sunset": "16:45", "area": "grw",
      "checks": [
        { "label": "Jungfrau lifts and webcams", "url": "https://www.jungfrau.ch" },
        { "label": "Schilthorn webcam", "url": "https://schilthorn.ch" }
      ]
    }
  ],
  "day1Versions": [
    {
      "id": "v1", "label": "Version 1", "title": "Beyeler + Basel by dusk",
      "desc": "Art museum, your friend at 13:00, the Christmas market and the lit Minster climb, then groceries.",
      "stops": [
        ["fondation-beyeler-riehen", "11:30", 75, 0],
        ["friend-pickup-basel-bad", "13:00", 15, 0],
        ["basel-christmas-markets-barfusserplatz-and-munsterplatz", "13:30", 135, 0],
        ["basel-minster-tower", "16:00", 40, 1],
        ["grocery-shop-huttwil", "18:10", 40, 0]
      ]
    },
    {
      "id": "v2", "label": "Version 2", "title": "Basel market + cheese dairy",
      "desc": "Christmas market in the morning, your friend at 13:00, then the show dairy near the farm.",
      "stops": [
        ["basel-christmas-markets-barfusserplatz-and-munsterplatz", "11:30", 70, 0],
        ["friend-pickup-basel-bad", "13:00", 15, 0],
        ["emmental-show-dairy-affoltern", "14:40", 90, 0],
        ["grocery-shop-huttwil", "16:30", 40, 0]
      ]
    },
    {
      "id": "v3", "label": "Version 3", "title": "Tinguely, then an early night",
      "desc": "One museum by the Rhine, your friend at 13:00, groceries and a quiet first evening.",
      "stops": [
        ["museum-tinguely", "11:20", 80, 0],
        ["friend-pickup-basel-bad", "13:00", 15, 0],
        ["grocery-shop-huttwil", "14:30", 40, 0]
      ]
    }
  ],
  "known": {},
  "checks": [
    { "id": "c01", "text": "Get the farm’s exact address from the host", "when": "Before 22 Dec" },
    { "id": "c02", "text": "Pack a portable CO alarm: the farm flat has none", "when": "Before 22 Dec" },
    { "id": "c03", "text": "Pick up the car: Europcar, Basel EuroAirport, booked 10:00", "when": "Day 1 · Tue 22 Dec" },
    { "id": "c04", "text": "Ask Europcar: vignette on the car, France allowed, snow chains", "when": "Day 1 · Tue 22 Dec" },
    { "id": "c05", "text": "Meet your friend at Basel Bad, 13:00", "when": "Day 1 · Tue 22 Dec" },
    { "id": "c06", "text": "Big grocery shop: shops close early on the 24th and stay shut 25–26 Dec", "when": "Day 1 · Tue 22 Dec" },
    { "id": "c07", "text": "Reach the farm by 21:30, or tell the host you’ll be later", "when": "Day 1 · Tue 22 Dec" },
    { "id": "c08", "text": "Book the lake cruise for 7", "when": "Day 2 · Wed 23 Dec" },
    { "id": "c09", "text": "Book the Lucerne Christmas Train (Wed 18:30, German only)", "when": "Day 2 · Wed 23 Dec" },
    { "id": "c10", "text": "Book the Aiguille du Midi time slot (free with the pass)", "when": "Day 3 · Thu 24 Dec" },
    { "id": "c11", "text": "Passports or ID cards for France", "when": "Day 3 · Thu 24 Dec" },
    { "id": "c12", "text": "Fill the tank on the 24th, shops shut 25–26 Dec", "when": "Day 3 · Thu 24 Dec" },
    { "id": "c13", "text": "Book the Oeschinensee slot, only if Day 4 is Version 3", "when": "Day 4 · Fri 25 Dec" },
    { "id": "c14", "text": "Check out by 10:00: strip the beds, start the washing machine, sweep", "when": "Day 5 · Sat 26 Dec" },
    { "id": "c15", "text": "Book a bed near Basel EuroAirport for the 26th", "when": "Day 5 · Sat 26 Dec" },
    { "id": "c16", "text": "Bring the ISIC student cards", "when": "Every day" },
    { "id": "c17", "text": "Car back full at Europcar, 10:00", "when": "Sun 27 Dec" }
  ],
  "checkedOn": "29 Nov – 1 Dec 2026"
}
```

- [ ] **Step 5: Run the test to make sure it passes, then check that the ids exist**

Run: `npx vitest run scripts/lib/overrides.test.ts`
Expected: PASS, 6 tests.

Run: `node -e "const x=require('./data-src/private/extracted.json'),o=require('./data-src/overrides.json');const ids=new Set(x.acts.map(a=>a.id));const need=[...o.remove,...Object.keys(o.areaFix),...o.day1Versions.flatMap(v=>v.stops.map(s=>s[0]))].filter(i=>!ids.has(i)&&!o.add.some(a=>a.id===i));console.log(need.length?'MISSING '+need.join(', '):'all ids found')"`
Expected: `all ids found`

- [ ] **Step 6: Commit**

```bash
git add scripts/lib/overrides.ts scripts/lib/overrides.test.ts data-src/overrides.json
git commit -m "feat(data): trip changes (farm base, new Day 1, removed route stops)"
```

### Task 12: Structured fields for every activity

**Model:** Opus. This task needs judgment for each of the 163 activities.

**Files:**
- Create:
  - Code: `scripts/lib/parse.ts`, `scripts/lib/enrich.ts`
  - Command: `scripts/draft-enrich.ts`
  - Data: `data-src/enrich.json`
- Test: `scripts/lib/parse.test.ts`, `scripts/lib/enrich.test.ts`

**Interfaces:**
- Consumes: `Extracted` (Task 10), `loadOverrides` (Task 11), `parseClock`, `roundUp`, `ACT_TYPES`.
- Produces:
  - Parsers: `parsePrice(text)`, `parseDuration(text): number | null`, `parseHours(text)`, `guessType(name, desc): ActType`.
  - Types:
    - `EnrichEntry { type; amt; cur; dur; q; open?; close?; last?; lastLabel?; daylight?; inPass?; pass?; est?; student?; useCoords?; lat?; lon?; draft? }`, with times as `"hh:mm"`
    - `EnrichFile = Record<id, EnrichEntry>`
  - Checks: `validateEntry(id, e): string[]` and `validateEnrich(file): string[]`.

- [ ] **Step 1: Write the failing test `scripts/lib/parse.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { guessType, parseDuration, parseHours, parsePrice } from './parse';

describe('parsePrice', () => {
  it('reads francs and euros', () => {
    expect(parsePrice('CHF 30')).toEqual({ amt: 30, cur: 'CHF', inPass: false });
    expect(parsePrice('about CHF 22–28')).toEqual({ amt: 22, cur: 'CHF', inPass: false });
    expect(parsePrice('€10 a run')).toEqual({ amt: 10, cur: 'EUR', inPass: false });
    expect(parsePrice('€51,30')).toEqual({ amt: 51.3, cur: 'EUR', inPass: false });
  });
  it('treats free, closed and pass prices as 0 for the draft', () => {
    expect(parsePrice('Free')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('Free · rink €8')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('Closed')).toEqual({ amt: 0, cur: 'CHF', inPass: false });
    expect(parsePrice('In your pass')).toEqual({ amt: 0, cur: 'EUR', inPass: true });
  });
});

describe('parseDuration', () => {
  it('takes the middle of a range, rounded up to 5 minutes', () => {
    expect(parseDuration('55 min')).toBe(55);
    expect(parseDuration('1 h 30–2 h 30')).toBe(120);
    expect(parseDuration('30–45 min')).toBe(40);
    expect(parseDuration('About 3–4 h')).toBe(210);
    expect(parseDuration('1 h – 1 h 30')).toBe(75);
    expect(parseDuration('4–5 h with Mürren')).toBe(270);
  });
  it('gives up on text it cannot read', () => {
    expect(parseDuration('')).toBeNull();
    expect(parseDuration('Half a day')).toBeNull();
  });
});

describe('parseHours', () => {
  it('reads the first opening range and the first "last" time', () => {
    expect(parseHours('10:00–18:00')).toEqual({ open: '10:00', close: '18:00' });
    expect(parseHours('10:00–17:00, last entry 16:00')).toEqual({ open: '10:00', close: '17:00', last: '16:00', lastLabel: 'Last entry' });
    expect(parseHours('First 08:10, last up 15:00, last down 16:30')).toEqual({ last: '15:00', lastLabel: 'Last up' });
    expect(parseHours('Any time')).toEqual({});
  });
});

describe('guessType', () => {
  it('guesses an icon type from the name', () => {
    expect(guessType('Grindelwald Terminal parking', '')).toBe('travel');
    expect(guessType('Rudolfs Christmas market, Inseli-Park', '')).toBe('market');
    expect(guessType('Swiss Museum of Transport', '')).toBe('museum');
    expect(guessType('Château de Chillon', '')).toBe('castle');
    expect(guessType('Iseltwald jetty on Lake Brienz', '')).toBe('water');
    expect(guessType('Pilatus by gondola and Dragon Ride', '')).toBe('mountain');
    expect(guessType('Les Planards alpine coaster', '')).toBe('fun');
    expect(guessType('Lion Monument', '')).toBe('town');
  });
});
```

- [ ] **Step 2: Write the failing test `scripts/lib/enrich.test.ts`**

```ts
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { validateEnrich, validateEntry, type EnrichEntry } from './enrich';

const good: EnrichEntry = {
  type: 'mountain', amt: 60, cur: 'CHF', dur: 195, q: 'Pilatus-Bahnen Talstation, Kriens',
  open: '08:30', close: '16:30', last: '16:00', lastLabel: 'Last trip up',
};

describe('validateEntry', () => {
  it('accepts a complete entry', () => {
    expect(validateEntry('pilatus', good)).toEqual([]);
  });
  it('names each problem', () => {
    expect(validateEntry('x', { ...good, type: 'boat' as never })).toEqual(['x: type "boat" is not one of mountain, town, market, museum, water, fun, castle, travel, shop']);
    expect(validateEntry('x', { ...good, dur: 37 })).toEqual(['x: dur must be 15–600 minutes in steps of 5']);
    expect(validateEntry('x', { ...good, open: '8.30' })).toEqual(['x: open must be hh:mm']);
    expect(validateEntry('x', { ...good, open: '17:00' })).toEqual(['x: open must be before close', 'x: last is before open']);
    expect(validateEntry('x', { ...good, lastLabel: undefined })).toEqual(['x: last and lastLabel go together']);
    expect(validateEntry('x', { ...good, inPass: true, amt: 0 })).toEqual(['x: inPass needs the no-pass price in amt']);
    expect(validateEntry('x', { ...good, draft: true })).toEqual(['x: still a draft, review it and remove "draft"']);
  });
});

describe('data-src/enrich.json', () => {
  it.runIf(existsSync('data-src/enrich.json'))('has only reviewed, valid entries', () => {
    expect(validateEnrich(JSON.parse(readFileSync('data-src/enrich.json', 'utf8')))).toEqual([]);
  });
});
```

- [ ] **Step 3: Run both to make sure they fail**

Run: `npx vitest run scripts/lib/parse.test.ts scripts/lib/enrich.test.ts`
Expected: FAIL. Vitest can't resolve the imports `./parse` and `./enrich`.

- [ ] **Step 4: Write `scripts/lib/parse.ts`**

```ts
import type { ActType, Cur } from '../../src/model/types';
import { roundUp } from '../../src/model/time';

export function parsePrice(text: string): { amt: number; cur: Cur; inPass: boolean } {
  const t = text.replace(/ /g, ' ');
  if (/in your pass/i.test(t)) return { amt: 0, cur: 'EUR', inPass: true };
  if (/^\s*free\b/i.test(t)) return { amt: 0, cur: 'CHF', inPass: false };
  const chf = /CHF\s*(\d+(?:[.,]\d+)?)/i.exec(t);
  const eur = /€\s*(\d+(?:[.,]\d+)?)/.exec(t);
  const m = chf && eur ? (chf.index < eur.index ? chf : eur) : chf ?? eur;
  if (!m) return { amt: 0, cur: 'CHF', inPass: false };
  return { amt: Number(m[1].replace(',', '.')), cur: m === chf ? 'CHF' : 'EUR', inPass: false };
}

function toMin(part: string, unit: 'h' | 'min' | null): number | null {
  const s = part.trim();
  let m = /^(\d+)\s*h(?:\s*(\d+))?$/.exec(s);
  if (m) return Number(m[1]) * 60 + (m[2] ? Number(m[2]) : 0);
  m = /^(\d+)\s*min$/.exec(s);
  if (m) return Number(m[1]);
  m = /^(\d+)$/.exec(s);
  if (m && unit) return unit === 'h' ? Number(m[1]) * 60 : Number(m[1]);
  return null;
}

export function parseDuration(text: string): number | null {
  const t = text.toLowerCase().replace(/^about\s+/, '').replace(/\s+with .*$/, '').trim();
  if (!t) return null;
  const unit = /min\s*$/.test(t) ? 'min' : /h\s*\d*\s*$/.test(t) ? 'h' : null;
  const mins = t.split(/\s*[–-]\s*|\s+to\s+/).map((p) => toMin(p, unit)).filter((x): x is number => x != null);
  if (!mins.length) return null;
  const avg = mins.reduce((a, b) => a + b, 0) / mins.length;
  return Math.min(600, Math.max(15, roundUp(avg, 5)));
}

const pad5 = (s: string) => s.padStart(5, '0');

export function parseHours(text: string): { open?: string; close?: string; last?: string; lastLabel?: string } {
  const out: { open?: string; close?: string; last?: string; lastLabel?: string } = {};
  const range = /(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/.exec(text);
  if (range) {
    out.open = pad5(range[1]);
    out.close = pad5(range[2]);
  }
  const last = /\blast ([a-z ]+?)\s+(?:at\s+)?(\d{1,2}:\d{2})/i.exec(text);
  if (last) {
    out.last = pad5(last[2]);
    out.lastLabel = `Last ${last[1].trim()}`;
  }
  return out;
}

const RULES: [ActType, RegExp][] = [
  ['travel', /\bparking\b|car train/i],
  ['market', /christmas market|noël|noel|sternenmarkt|\bmarket\b|christkind|winter village/i],
  ['museum', /museum|gallery|kunsthaus|kunstmuseum|collection|sammlung|panorama|planetarium|show dairy|chocolate/i],
  ['castle', /castle|château|chateau|schloss|tower|fortress|minster|munot|church|cathedral/i],
  ['water', /falls|lake|jetty|cruise|boat|thermal|therme|spa\b|baths?\b|pools?\b|gorge|canyon|caves?\b|see\b|jet d/i],
  ['mountain', /gondola|cable car|railway|funicular|summit|kulm|glacier|aiguille|brévent|ridge|männlichen|mannlichen|schilthorn|titlis|pilatus|rigi|jungfraujoch|uetliberg|gurten|niederhorn/i],
  ['fun', /rink|coaster|sledg|sled\b|zip|glider|paraglid|ski|snowboard|luge|tubing|husky|dog sledding|skydive|climbing|jetboat|zoo|toy|spielzeug|helicopter|snowshoe/i],
];

export function guessType(name: string, desc: string): ActType {
  for (const [type, re] of RULES) if (re.test(name)) return type;
  for (const [type, re] of RULES) if (re.test(`${name} ${desc}`)) return type;
  return 'town';
}
```

- [ ] **Step 5: Write `scripts/lib/enrich.ts`**

```ts
import { ACT_TYPES, type ActType, type Cur } from '../../src/model/types';
import { parseClock } from '../../src/model/time';

export interface EnrichEntry {
  type: ActType;
  amt: number;
  cur: Cur;
  dur: number;
  q: string;
  open?: string;
  close?: string;
  last?: string;
  lastLabel?: string;
  daylight?: boolean;
  inPass?: boolean;
  pass?: string;
  est?: boolean;
  student?: string;
  useCoords?: boolean;
  lat?: number;
  lon?: number;
  draft?: boolean;
}

export type EnrichFile = Record<string, EnrichEntry>;
export const ENRICH_PATH = 'data-src/enrich.json';

function clock(s: string | undefined): number | undefined {
  if (s == null) return undefined;
  if (!/^\d{2}:\d{2}$/.test(s)) return Number.NaN;
  try {
    return parseClock(s);
  } catch {
    return Number.NaN;
  }
}

const ok = (x: number | undefined): x is number => x != null && !Number.isNaN(x);

export function validateEntry(id: string, e: EnrichEntry): string[] {
  const p: string[] = [];
  if (!ACT_TYPES.includes(e.type)) p.push(`${id}: type "${e.type}" is not one of ${ACT_TYPES.join(', ')}`);
  if (typeof e.amt !== 'number' || !(e.amt >= 0)) p.push(`${id}: amt must be a number of 0 or more`);
  if (e.cur !== 'CHF' && e.cur !== 'EUR') p.push(`${id}: cur must be CHF or EUR`);
  if (!Number.isInteger(e.dur) || e.dur % 5 !== 0 || e.dur < 15 || e.dur > 600) p.push(`${id}: dur must be 15–600 minutes in steps of 5`);
  if (!e.q?.trim()) p.push(`${id}: q (the Maps search text) is empty`);
  const t = { open: clock(e.open), close: clock(e.close), last: clock(e.last) };
  for (const k of ['open', 'close', 'last'] as const) if (Number.isNaN(t[k])) p.push(`${id}: ${k} must be hh:mm`);
  if (ok(t.open) && ok(t.close) && t.open >= t.close) p.push(`${id}: open must be before close`);
  if (ok(t.last) && ok(t.open) && t.last < t.open) p.push(`${id}: last is before open`);
  if (ok(t.last) && ok(t.close) && t.last > t.close) p.push(`${id}: last is after close`);
  if ((e.last != null) !== (e.lastLabel != null)) p.push(`${id}: last and lastLabel go together`);
  if (e.pass && !(e.amt > 0)) p.push(`${id}: a shared pass needs its price in amt`);
  if (e.inPass && !(e.amt > 0)) p.push(`${id}: inPass needs the no-pass price in amt`);
  if ((e.lat == null) !== (e.lon == null)) p.push(`${id}: lat and lon go together`);
  if (e.draft) p.push(`${id}: still a draft, review it and remove "draft"`);
  return p;
}

export const validateEnrich = (file: EnrichFile): string[] => Object.entries(file).flatMap(([id, e]) => validateEntry(id, e));
```

- [ ] **Step 6: Run the tests to make sure they pass**

Run: `npx vitest run scripts/lib/parse.test.ts scripts/lib/enrich.test.ts`
Expected: PASS. The data-file test is skipped, because `data-src/enrich.json` doesn't exist yet.

- [ ] **Step 7: Write the command `scripts/draft-enrich.ts` and run it**

```ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadOverrides } from './lib/overrides';
import { guessType, parseDuration, parseHours, parsePrice } from './lib/parse';
import { ENRICH_PATH, type EnrichFile } from './lib/enrich';
import type { Extracted } from './lib/raw';

const ex = JSON.parse(readFileSync('data-src/private/extracted.json', 'utf8')) as Extracted;
const removed = new Set(loadOverrides().remove);
const file: EnrichFile = existsSync(ENRICH_PATH) ? JSON.parse(readFileSync(ENRICH_PATH, 'utf8')) : {};
let drafted = 0;
for (const r of ex.acts) {
  if (removed.has(r.id) || file[r.id]) continue;
  const price = parsePrice(r.price);
  file[r.id] = {
    draft: true,
    type: guessType(r.name, r.desc),
    amt: price.amt,
    cur: price.cur,
    ...(price.inPass ? { inPass: true } : {}),
    dur: parseDuration(r.time) ?? 60,
    q: r.name,
    ...parseHours(r.hours),
    ...(r.est ? { est: true } : {}),
  };
  drafted++;
}
const sorted = Object.fromEntries(Object.entries(file).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(ENRICH_PATH, `${JSON.stringify(sorted, null, 1)}\n`);
console.log(`Drafted ${drafted} entries; ${Object.keys(sorted).length} in ${ENRICH_PATH}.`);
```

Run: `npm run data:draft-enrich`
Expected: `Drafted 163 entries; 163 in data-src/enrich.json.`

- [ ] **Step 8: Review every draft entry**

Do this area by area. Read `data-src/private/extracted.json` for each activity's name, price, time, hours, extras and note. Where `data-src/private/mock/Main.dc.html` (lines 366–403) has the same place, use its values unless the trip page says otherwise. Then fix the entry in `data-src/enrich.json` and delete its `"draft": true`.

Rules for each field:
- **`type`:** the icon. Use `mountain` for lifts and summits; `town`; `market` for Christmas markets; `museum`; `water` for lakes, falls, cruises, pools and spas; `fun` for rinks, sledging, coasters and tours; `castle` for castles, towers and churches; `travel` for parking and car trains.
- **`amt` and `cur`:** the adult price per person for the main ticket, in the currency shown.
  - Free or closed: `0`. For a range, use the lower number and set `"est": true` if the page says "about" or "check".
  - **Mont Blanc pass places** (Chamonix with your pass): set `"inPass": true`. `amt` is what the person without a pass pays, taken from the note, in EUR. If the place is closed, use `inPass: false` and `amt: 0`.
  - **Jungfrau Winter Hiking & Sledging Pass places:** set `"pass": "jp"`, with `amt` = the pass price.
  - **Parking:** `amt` = the fee for up to 4 h if shown, otherwise `0`.
- **`dur`:** the usual time there, from the Time text. 15–600 minutes, in steps of 5.
- **`open`, `close` and `last`:** hours on the area's date (22 Dec for Basel, 23 Dec for Lucerne and Zürich, 24 Dec for Chamonix and Geneva, 25–26 Dec for the Oberland).
  - `close` is when you must be out or back down.
  - `last` is the last entry, trip up or train up. Pair it with a `lastLabel` such as "Last entry", "Last trip up", "Last train up" or "Last boat".
  - Leave all three out for places open at any time.
- **`daylight`:** `true` for outdoor sights that only work in daylight (viewpoints, waterfalls, jetties, walks) and aren't lit at night.
- **`q`:** what Google Maps should search for: "place name, town", e.g. "Kapellbrücke, Luzern" or "Schloss Laufen am Rheinfall".
- **`student`:** the student-price text from the extras, if any, e.g. "Students CHF 12.50".
- **Never** write a person's name in any field.

After each area, run `npx vitest run scripts/lib/enrich.test.ts`.
Expected at the end: PASS, with the data-file test running and passing. `grep -c '"draft"' data-src/enrich.json` prints `0`.

- [ ] **Step 9: Commit**

```bash
git add scripts/lib/parse.ts scripts/lib/parse.test.ts scripts/lib/enrich.ts scripts/lib/enrich.test.ts scripts/draft-enrich.ts data-src/enrich.json
git commit -m "feat(data): reviewed prices, hours and types for every activity"
```

### Task 13: Map the ready-made versions to activities

**Model:** Opus

**Files:**
- Create:
  - Code: `scripts/lib/versions.ts`
  - Command: `scripts/draft-version-map.ts`
  - Data: `data-src/version-map.json`
- Test: `scripts/lib/versions.test.ts`

**Interfaces:**
- Consumes: `RawPanel`, `RawStop` (Task 10), `slug` (Task 10), `VersionStop`, `Min`.
- Produces:
  - Types:
    - `MapEntry { day; id; label; after?; title; desc; stops: [actId | '-', walk][]; draft? }`
    - `VersionMap = Record<panelId, MapEntry>`
  - Name matching: `score(a, b)`, `bestMatch(name, acts)`.
  - Panel helpers:
    - `isNumbered(kind)`
    - `panelMeta(p)`
    - `guessWalk(prev)`
    - `panelStops(panel, entry, durOf): { stops: VersionStop[]; basel?: Min }`
- How the trip page maps to app days:
  - Old day `dN` becomes app Day `N + 1`.
  - Old day 4 options `a1`–`c3` become Day 5 options. Their `after` is `v1`, `v2` or `v3`, from the letter `a`, `b` or `c`.

- [ ] **Step 1: Write the failing test `scripts/lib/versions.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { RawPanel } from './raw';
import { bestMatch, guessWalk, isNumbered, panelMeta, panelStops, score, type MapEntry } from './versions';

const panel: RawPanel = {
  id: 'd4-p-b2', oldDay: 4, key: 'b2', eyebrow: '', title: 'T', intro: '',
  stops: [
    { t: 435, kind: '~', name: '', text: 'Leave the farm.' },
    { t: 510, kind: '0', name: 'Park and buy the pass', text: '' },
    { t: 525, kind: '1', name: 'Männlichen and the Royal Walk', text: '' },
    { t: 780, kind: '~', name: '', text: 'Back at the Terminal. Drive 5 min up to the First gondola.' },
    { t: 795, kind: '2', name: 'Grindelwald First: Cliff Walk', text: '' },
    { t: 990, kind: '3', name: 'Lunch stop', text: '' },
    { t: 1020, kind: '~', name: '', text: 'Interlaken to Basel: 165 km.' },
    { t: 1170, kind: 'B', name: 'Basel EuroAirport area', text: '' },
  ],
};
const acts = [
  { id: 'mannlichen-and-the-royal-walk', name: 'Männlichen and the Royal Walk' },
  { id: 'grindelwald-first-and-the-cliff-walk', name: 'Grindelwald First and the Cliff Walk' },
];

describe('matching names', () => {
  it('scores shared words', () => {
    expect(score('Männlichen and the Royal Walk', 'Männlichen and the Royal Walk')).toBe(1);
    expect(score('Lunch stop', 'Männlichen and the Royal Walk')).toBe(0);
  });
  it('finds the best activity', () => {
    expect(bestMatch('Grindelwald First: Cliff Walk', acts)?.id).toBe('grindelwald-first-and-the-cliff-walk');
    expect(bestMatch('anything', [])).toBeUndefined();
  });
});

describe('panel helpers', () => {
  it('knows which steps are numbered stops', () => {
    expect(panel.stops.filter((s) => isNumbered(s.kind)).map((s) => s.kind)).toEqual(['1', '2', '3']);
  });
  it('turns old day 4 option b2 into Day 5 Option 2 after Version 2', () => {
    expect(panelMeta(panel)).toEqual({ day: 5, id: 'b2', label: 'Option 2', after: 'v2' });
    expect(panelMeta({ ...panel, oldDay: 1, key: 'v3' })).toEqual({ day: 2, id: 'v3', label: 'Version 3' });
  });
  it('guesses walking from the step before a stop', () => {
    expect(guessWalk(panel.stops[1])).toBe(1);
    expect(guessWalk(panel.stops[3])).toBe(0);
    expect(guessWalk({ t: 0, kind: '~', name: '', text: 'Train back down to Chamonix.' })).toBe(1);
    expect(guessWalk(undefined)).toBe(0);
  });
});

describe('panelStops', () => {
  const entry: MapEntry = {
    day: 5, id: 'b2', label: 'Option 2', after: 'v2', title: 'T', desc: 'D',
    stops: [['mannlichen-and-the-royal-walk', 0], ['grindelwald-first-and-the-cliff-walk', 0], ['-', 0]],
  };
  it('takes times from the page and lengths from the next step, skipping "-" stops', () => {
    expect(panelStops(panel, entry, () => 60)).toEqual({
      stops: [['mannlichen-and-the-royal-walk', 525, 255, 0], ['grindelwald-first-and-the-cliff-walk', 795, 195, 0]],
      basel: 1170,
    });
  });
  it('refuses a map that does not match the page', () => {
    expect(() => panelStops(panel, { ...entry, stops: entry.stops.slice(0, 2) }, () => 60)).toThrow('d4-p-b2: 3 stops on the page but 2 in the map');
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run scripts/lib/versions.test.ts`
Expected: FAIL. Vitest can't resolve the import `./versions`.

- [ ] **Step 3: Write `scripts/lib/versions.ts`**

```ts
import type { Min, VersionStop } from '../../src/model/types';
import { slug } from './slug';
import type { RawPanel, RawStop } from './raw';

export interface MapEntry {
  day: number;
  id: string;
  label: string;
  after?: string;
  title: string;
  desc: string;
  stops: [string, 0 | 1][];
  draft?: boolean;
}

export type VersionMap = Record<string, MapEntry>;
export const VERSION_MAP_PATH = 'data-src/version-map.json';

const tokens = (s: string) => new Set(slug(s).split('-').filter((t) => t.length > 2));

export function score(a: string, b: string): number {
  const A = tokens(a);
  const B = tokens(b);
  let shared = 0;
  for (const t of A) if (B.has(t)) shared++;
  return shared / Math.max(1, Math.min(A.size, B.size));
}

export function bestMatch(name: string, acts: { id: string; name: string }[]): { id: string; score: number } | undefined {
  let best: { id: string; score: number } | undefined;
  for (const a of acts) {
    const s = score(name, a.name);
    if (!best || s > best.score) best = { id: a.id, score: s };
  }
  return best;
}

export const isNumbered = (kind: string): boolean => /^[1-9]\d*$/.test(kind);

export function panelMeta(p: RawPanel): { day: number; id: string; label: string; after?: string } {
  const day = p.oldDay + 1;
  const n = p.key.slice(1);
  if (day === 5) return { day, id: p.key, label: `Option ${n}`, after: `v${'abc'.indexOf(p.key[0]) + 1}` };
  return { day, id: p.key, label: `Version ${n}` };
}

export function guessWalk(prev: RawStop | undefined): 0 | 1 {
  if (!prev) return 0;
  if (prev.kind !== '~') return 1;
  return /\bdriv|\bkm\b|\bmin (?:to|down|up|along|back|into)\b|\bmotorway\b/i.test(prev.text) ? 0 : 1;
}

export function panelStops(panel: RawPanel, entry: MapEntry, durOf: (id: string) => number): { stops: VersionStop[]; basel?: Min } {
  const idx = panel.stops.flatMap((s, i) => (isNumbered(s.kind) ? [i] : []));
  if (idx.length !== entry.stops.length) {
    throw new Error(`${panel.id}: ${idx.length} stops on the page but ${entry.stops.length} in the map`);
  }
  const stops: VersionStop[] = [];
  idx.forEach((i, k) => {
    const [act, walk] = entry.stops[k];
    if (act === '-') return;
    const t = panel.stops[i].t;
    const next = panel.stops[i + 1];
    const gap = next ? next.t - t : 0;
    stops.push([act, t, gap > 0 ? gap : durOf(act), walk]);
  });
  const b = panel.stops.find((s) => s.kind === 'B');
  return { stops, ...(b ? { basel: b.t } : {}) };
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run scripts/lib/versions.test.ts`
Expected: PASS, 7 tests.

- [ ] **Step 5: Write the command `scripts/draft-version-map.ts` and run it**

```ts
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadOverrides } from './lib/overrides';
import { bestMatch, guessWalk, isNumbered, panelMeta, VERSION_MAP_PATH, type VersionMap } from './lib/versions';
import type { Extracted } from './lib/raw';

const ex = JSON.parse(readFileSync('data-src/private/extracted.json', 'utf8')) as Extracted;
const removed = new Set(loadOverrides().remove);
const acts = ex.acts.filter((a) => !removed.has(a.id));
const map: VersionMap = existsSync(VERSION_MAP_PATH) ? JSON.parse(readFileSync(VERSION_MAP_PATH, 'utf8')) : {};
let drafted = 0;
for (const p of ex.panels) {
  if (map[p.id]) continue;
  const inPlan = acts.filter((a) => a.inPlans.includes(`d${p.oldDay}-${p.key}`));
  const numbered = p.stops.flatMap((s, i) => (isNumbered(s.kind) ? [{ s, i }] : []));
  map[p.id] = {
    ...panelMeta(p),
    title: p.title,
    desc: '',
    draft: true,
    stops: numbered.map(({ s, i }, k) => {
      const near = bestMatch(s.name, inPlan);
      const pick = near && near.score >= 0.5 ? near : bestMatch(s.name, acts);
      return [pick && pick.score >= 0.5 ? pick.id : '?', k === 0 ? 0 : guessWalk(p.stops[i - 1])];
    }),
  };
  drafted++;
}
writeFileSync(VERSION_MAP_PATH, `${JSON.stringify(map, null, 1)}\n`);
console.log(`Drafted ${drafted} versions. Review every entry marked "draft": true.`);
```

Run: `npm run data:draft-versions`
Expected: `Drafted 18 versions. Review every entry marked "draft": true.`

- [ ] **Step 6: Review all 18 entries**

For each panel in `data-src/private/extracted.json`, read its numbered stops in order, compare them with the entry's `stops`, and fix the entry in `data-src/version-map.json`:
- **The activity id:** each pair's first value is the id of the matching activity in `extracted.json`.
  - Use `'-'` if the stop isn't an activity in the list (for example a lunch break).
  - Never use one of the 14 removed ids.
  - Replace every `'?'`.
- **Walking:** each pair's second value is `1` when you get there on foot, or by lift or train, from the previous stop without moving the car. Use `0` when you drive. The first stop is always `0`.
- **`title`:** keep the page's title, but take out any mention of Oberbalm or Bruchsal.
- **`desc`:** write one sentence of at most 110 characters in the mock's style, e.g. "Mountain in the morning, Lucerne’s lights in the evening." No people's names.
- **Finally:** delete `"draft": true`.

Check: `grep -c '"draft"' data-src/version-map.json` prints `0`, and `grep -c '"?"' data-src/version-map.json` prints `0`.

- [ ] **Step 7: Commit**

```bash
git add scripts/lib/versions.ts scripts/lib/versions.test.ts scripts/draft-version-map.ts data-src/version-map.json
git commit -m "feat(data): map the 18 trip-page versions to activities"
```

### Task 14: Coordinates for every place

**Model:** Opus writes the code and fixes problems. Haiku does the bulk label check in Step 7.

**Files:**
- Create:
  - Code: `scripts/lib/http.ts`, `scripts/lib/geo.ts`, `scripts/lib/merge.ts`, `scripts/lib/sources.ts`
  - Command: `scripts/geocode.ts`
- Test: `scripts/lib/geo.test.ts`, `scripts/lib/merge.test.ts`
- Output: `data-src/cache/geo.json`, `data-src/cache/geo-review.json`

**Interfaces:**
- Consumes: `Extracted` (Task 10), `Overrides`/`AddAct` (Task 11), `EnrichFile` (Task 12), `VersionMap` (Task 13), `dtx`, `parseClock`.
- Produces:
  - From `http.ts`: `UA`, `sleep(ms)`, `getJson<T>(url)`, `loadJson<T>(path, fallback)`, `saveJson(path, data)`.
  - From `geo.ts`:
    - Types: `LatLon`, `GeoHit`, `GeoCache` (keyed by search text; `null` means not found).
    - Paths: `GEO_PATH`, `DRIVE_PATH`.
    - Helpers: `km(a, b)`, `median(xs)`, `centre(points)`, `pairKey(a, b)`.
  - From `merge.ts`:
    - `type MergeInput = Pick<Overrides, 'remove' | 'groupArea' | 'areaFix' | 'text' | 'add'>`
    - `fromAdd(a: AddAct): Activity`
    - `mergeActivities(ex: Pick<Extracted, 'acts'>, ov: MergeInput, en: EnrichFile): Activity[]`
  - From `sources.ts`: `interface Sources { ex; ov; en; vm }`, `loadSources()`.

- [ ] **Step 1: Write the failing test `scripts/lib/geo.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { centre, km, median, pairKey } from './geo';

const bern = { lat: 46.948, lon: 7.4474 };
const zurich = { lat: 47.3769, lon: 8.5417 };

describe('geo helpers', () => {
  it('measures straight-line distance in km', () => {
    const d = km(bern, zurich);
    expect(d).toBeGreaterThan(94);
    expect(d).toBeLessThan(97);
    expect(km(bern, bern)).toBe(0);
  });
  it('finds medians and the middle of a group of points', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(centre([{ lat: 1, lon: 10 }, { lat: 2, lon: 20 }, { lat: 9, lon: 30 }])).toEqual({ lat: 2, lon: 20 });
  });
  it('keys a pair of points for the drive-time cache', () => {
    expect(pairKey(bern, zurich)).toBe('46.94800,7.44740;47.37690,8.54170');
  });
});
```

- [ ] **Step 2: Write the failing test `scripts/lib/merge.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { RawAct } from './raw';
import type { EnrichEntry } from './enrich';
import { mergeActivities, type MergeInput } from './merge';

const raw = (id: string, group: number, o: Partial<RawAct> = {}): RawAct => ({
  id, group, name: id.toUpperCase(), desc: 'D', price: 'CHF 10', est: false, time: '1–2 h', hours: '10:00–17:00',
  extras: [], status: 'open', statusText: '', bookText: '', inPlans: [], ...o,
});
const entry: EnrichEntry = { type: 'museum', amt: 10, cur: 'CHF', dur: 90, q: 'Q', open: '10:00', close: '17:00' };
const ov: MergeInput = {
  remove: ['gone'],
  groupArea: ['basel', 'luz'],
  areaFix: { moved: 'far' },
  text: { fixed: { desc: 'New text', note: '' } },
  add: [{
    id: 'new', area: 'emme', type: 'shop', name: 'Shop', desc: '', price: '', amt: 0, cur: 'CHF',
    dur: 40, durText: '40 min', hours: '', status: 'open', q: 'Shop', open: '08:00', close: '19:00',
  }],
};
const ex = { acts: [raw('a', 0, { note: 'Kept' }), raw('gone', 0), raw('moved', 1), raw('fixed', 1, { note: 'Old note' })] };
const en = { a: entry, moved: entry, fixed: { ...entry, lat: 46.1, lon: 7.2, useCoords: true } };

describe('mergeActivities', () => {
  const acts = mergeActivities(ex, ov, en);
  it('drops removed activities and adds the new ones at the end', () => {
    expect(acts.map((a) => a.id)).toEqual(['a', 'moved', 'fixed', 'new']);
  });
  it('combines the trip-page text with the reviewed fields', () => {
    expect(acts[0]).toEqual({
      id: 'a', area: 'basel', type: 'museum', name: 'A', desc: 'D', price: 'CHF 10', amt: 10, cur: 'CHF', dur: 90,
      durText: '1–2 h', hours: '10:00–17:00', open: 600, close: 1020, status: 'open', note: 'Kept', q: 'Q',
    });
  });
  it('applies area moves and text fixes; an empty note removes the note', () => {
    expect(acts[1].area).toBe('far');
    expect(acts[2]).toMatchObject({ area: 'luz', desc: 'New text', lat: 46.1, lon: 7.2, useCoords: true });
    expect(acts[2].note).toBeUndefined();
  });
  it('turns the times of added activities into minutes', () => {
    expect(acts[3]).toMatchObject({ open: 480, close: 1140 });
  });
  it('stops when an activity has no reviewed entry', () => {
    expect(() => mergeActivities({ acts: [raw('lost', 0)] }, ov, en)).toThrow('lost: no entry in data-src/enrich.json');
  });
});
```

- [ ] **Step 3: Run both to make sure they fail**

Run: `npx vitest run scripts/lib/geo.test.ts scripts/lib/merge.test.ts`
Expected: FAIL. Vitest can't resolve the imports `./geo` and `./merge`.

- [ ] **Step 4: Write `scripts/lib/http.ts`, `scripts/lib/geo.ts`, `scripts/lib/merge.ts` and `scripts/lib/sources.ts`**

`scripts/lib/http.ts`:
```ts
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export const UA = 'christmas-alps-planner/1.0';

export const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
  return (await res.json()) as T;
}

export function loadJson<T>(path: string, fallback: T): T {
  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as T) : fallback;
}

export function saveJson(path: string, data: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(data, null, 1)}\n`);
}
```

`scripts/lib/geo.ts`:
```ts
export interface LatLon {
  lat: number;
  lon: number;
}

export type GeoHit = LatLon & { label: string };
export type GeoCache = Record<string, GeoHit | null>;

export const GEO_PATH = 'data-src/cache/geo.json';
export const DRIVE_PATH = 'data-src/cache/drive.json';

const rad = (d: number) => (d * Math.PI) / 180;

export function km(a: LatLon, b: LatLon): number {
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2
    + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export const centre = (ps: LatLon[]): LatLon => ({ lat: median(ps.map((p) => p.lat)), lon: median(ps.map((p) => p.lon)) });

const f5 = (n: number) => n.toFixed(5);
export const pairKey = (a: LatLon, b: LatLon): string => `${f5(a.lat)},${f5(a.lon)};${f5(b.lat)},${f5(b.lon)}`;
```

`scripts/lib/merge.ts`:
```ts
import type { Activity } from '../../src/model/types';
import { dtx, parseClock } from '../../src/model/time';
import type { EnrichFile } from './enrich';
import type { AddAct, Overrides } from './overrides';
import type { Extracted } from './raw';

export type MergeInput = Pick<Overrides, 'remove' | 'groupArea' | 'areaFix' | 'text' | 'add'>;

const clock = (s?: string) => (s == null ? undefined : parseClock(s));

function drop<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export const fromAdd = (a: AddAct): Activity => drop({ ...a, open: clock(a.open), close: clock(a.close), last: clock(a.last) });

export function mergeActivities(ex: Pick<Extracted, 'acts'>, ov: MergeInput, en: EnrichFile): Activity[] {
  const removed = new Set(ov.remove);
  const merged = ex.acts.filter((r) => !removed.has(r.id)).map((r): Activity => {
    const e = en[r.id];
    if (!e) throw new Error(`${r.id}: no entry in data-src/enrich.json`);
    const fix = ov.text[r.id] ?? {};
    const note = fix.note ?? r.note;
    return drop({
      id: r.id,
      area: ov.areaFix[r.id] ?? ov.groupArea[r.group],
      type: e.type,
      name: fix.name ?? r.name,
      desc: fix.desc ?? r.desc,
      price: fix.price ?? r.price,
      amt: e.amt,
      cur: e.cur,
      est: e.est,
      student: e.student,
      dur: e.dur,
      durText: r.time || dtx(e.dur),
      hours: fix.hours ?? r.hours,
      open: clock(e.open),
      close: clock(e.close),
      last: clock(e.last),
      lastLabel: e.lastLabel,
      daylight: e.daylight,
      status: r.status,
      inPass: e.inPass,
      pass: e.pass,
      book: r.book,
      src: r.src,
      note: note || undefined,
      q: e.q,
      lat: e.lat,
      lon: e.lon,
      useCoords: e.useCoords,
    });
  });
  return [...merged, ...ov.add.map(fromAdd)];
}
```

`scripts/lib/sources.ts`:
```ts
import { readFileSync } from 'node:fs';
import { loadOverrides, type Overrides } from './overrides';
import { ENRICH_PATH, type EnrichFile } from './enrich';
import { VERSION_MAP_PATH, type VersionMap } from './versions';
import type { Extracted } from './raw';

export interface Sources {
  ex: Extracted;
  ov: Overrides;
  en: EnrichFile;
  vm: VersionMap;
}

export const EXTRACTED_PATH = 'data-src/private/extracted.json';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

export const loadSources = (): Sources => ({
  ex: read<Extracted>(EXTRACTED_PATH),
  ov: loadOverrides(),
  en: read<EnrichFile>(ENRICH_PATH),
  vm: read<VersionMap>(VERSION_MAP_PATH),
});
```

- [ ] **Step 5: Run the tests to make sure they pass**

Run: `npx vitest run scripts/lib/geo.test.ts scripts/lib/merge.test.ts`
Expected: PASS, 3 + 5 tests.

- [ ] **Step 6: Write the command `scripts/geocode.ts` and run it**

The script sends Nominatim only public place names. It sends one request a second and saves after each answer, so a stopped run can just be started again.

```ts
import { centre, GEO_PATH, km, type GeoCache, type LatLon } from './lib/geo';
import { getJson, loadJson, saveJson, sleep } from './lib/http';
import { mergeActivities } from './lib/merge';
import { loadSources } from './lib/sources';

const REVIEW_PATH = 'data-src/cache/geo-review.json';
const { ex, ov, en } = loadSources();
const acts = mergeActivities(ex, ov, en);
const cache = loadJson<GeoCache>(GEO_PATH, {});
const dayPlaces = [...new Set(ov.days.flatMap((d) => [d.fromQ, d.toQ]))];
const wanted = new Set([...acts.filter((a) => a.lat == null).map((a) => a.q), ...dayPlaces]);

let asked = 0;
for (const q of wanted) {
  if (q in cache) continue;
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ch,fr,de&q=${encodeURIComponent(q)}`;
  const hits = await getJson<{ lat: string; lon: string; display_name: string }[]>(url);
  cache[q] = hits[0] ? { lat: Number(hits[0].lat), lon: Number(hits[0].lon), label: hits[0].display_name } : null;
  saveJson(GEO_PATH, cache);
  asked++;
  await sleep(1100);
}

const where = (a: { q: string; lat?: number; lon?: number }): LatLon | null =>
  a.lat != null && a.lon != null ? { lat: a.lat, lon: a.lon } : cache[a.q] ?? null;
const problems: object[] = [];
const all: object[] = [];
for (const area of ov.areas) {
  const list = acts.filter((a) => a.area === area.id);
  const pts = list.map(where).filter((p): p is LatLon => p != null);
  const mid = pts.length ? centre(pts) : null;
  for (const a of list) {
    const p = where(a);
    const byHand = a.lat != null;
    const dist = p && mid ? Math.round(km(p, mid)) : null;
    all.push({ id: a.id, name: a.name, area: area.name, q: a.q, label: byHand ? 'checked by hand' : cache[a.q]?.label ?? null, km: dist });
    if (!p) problems.push({ id: a.id, q: a.q, problem: 'not found' });
    else if (!byHand && area.id !== 'far' && dist != null && dist > 40) {
      problems.push({ id: a.id, q: a.q, label: cache[a.q]?.label, problem: `${dist} km from the middle of ${area.name}` });
    }
  }
}
for (const q of dayPlaces) if (!cache[q]) problems.push({ q, problem: 'day start or end not found' });
saveJson(REVIEW_PATH, { problems, all });
console.log(`Asked Nominatim ${asked} times; ${Object.keys(cache).length} places cached; ${problems.length} problems in ${REVIEW_PATH}.`);
```

Run: `npm run data:geocode` (about 3 minutes the first time)
Expected: a line ending `problems in data-src/cache/geo-review.json.`

- [ ] **Step 7: Check every label with Haiku**

Dispatch a Haiku subagent with this brief:

> Read `F:/Trip plan/data-src/cache/geo-review.json`. For every entry in `all`, compare `name` (the place we want) with `label` (what OpenStreetMap found). List every entry where the label is a different place, a different town, or so vague that a pin there would mislead, e.g. a whole canton or country. Write the list to `F:/Trip plan/data-src/cache/geo-haiku.json` as `[{ "id", "why", "sure": true|false }]`. Change no other file. Reply with the number of entries listed.

- [ ] **Step 8: Fix every problem and every Haiku entry, then run the script again**

Go through each item in `problems` and in `geo-haiku.json`:
- **Better search text:** if a more specific `q` would find the place (official name, then town), change `q` in `data-src/enrich.json`. Then delete the old `q` key from `data-src/cache/geo.json` so the script asks again.
- **Coordinates by hand:** if Nominatim still can't find it, look up the place's coordinates on its Wikipedia or OpenStreetMap page. Write them as `lat`/`lon` in the enrich entry. Add `"useCoords": true` too if Google Maps would also struggle with the name.
- **Correct but far away:** if a place really is more than 40 km from the middle of its area, e.g. Stein am Rhein in the Zürich area, copy its correct coordinates into the enrich entry as `lat`/`lon`. That marks it as checked by hand.
- **Haiku entries marked `"sure": false`:** decide them yourself, since Haiku wasn't certain.

Run: `npm run data:geocode && npx vitest run scripts/lib/enrich.test.ts`
Expected: `... 0 problems in data-src/cache/geo-review.json.` and the enrich test passes.

- [ ] **Step 9: Commit**

```bash
git add scripts/lib/http.ts scripts/lib/geo.ts scripts/lib/geo.test.ts scripts/lib/merge.ts scripts/lib/merge.test.ts scripts/lib/sources.ts scripts/geocode.ts data-src/cache/geo.json data-src/cache/geo-review.json data-src/enrich.json
git commit -m "feat(data): coordinates for every place, checked"
```

`geo-haiku.json` is a working file. Delete it after Step 8.

### Task 15: Drive times and ready-made versions with Leave and Back

**Model:** Opus

**Files:**
- Create: `scripts/lib/build.ts`, `scripts/drive-times.ts`
- Test: `scripts/lib/build.test.ts`
- Output: `data-src/cache/drive.json`

**Interfaces:**
- Consumes: `versionLeave`, `versionBack`, `winterDrive` (Task 3); `panelStops` and `VersionMap` (Task 13); `mergeActivities` (Task 14); `pairKey`, `GeoCache`, `LatLon` (Task 14).
- Produces:
  - Constants and types: `PHOTOS_PATH = 'data-src/cache/photos.json'`, `type PhotoCredits = Record<string, Photo>`.
  - Adding data to activities: `withGeo(acts, cache)`, `withPhoto(acts, credits)`.
  - Versions:
    - `interface VersionInput { ov: Pick<Overrides, 'days' | 'franceAreas' | 'day1Versions' | 'known'>; panels; vm; acts: Map<string, Activity>; place(q): LatLon | null; driveMin(from, to): number }`
    - `buildVersions(x: VersionInput): Version[]`, sorted by day, then id
  - The whole trip: `buildTrip(src: Sources, geo: GeoCache, drive: Record<string, number>, credits: PhotoCredits): TripData`
- How Leave and Back are set:
  - **Leave** comes from the drive from `day.fromQ` to the first stop. **Back** comes from the drive from the stop that ends last to `day.toQ`.
  - **Day 1:** Leave is always 660 (11:00).
  - **Day 5:** Back is the page's Basel arrival time.

- [ ] **Step 1: Write the failing test `scripts/lib/build.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Activity } from '../../src/model/types';
import type { OvDay } from './overrides';
import type { RawPanel } from './raw';
import { buildVersions, withGeo, withPhoto, type VersionInput } from './build';

const act = (id: string, area: string, lat?: number, lon?: number): Activity => ({
  id, area, type: 'town', name: id, desc: '', price: '', amt: 0, cur: 'CHF', dur: 60, durText: '1 h',
  hours: '', status: 'open', q: `${id} q`, lat, lon,
});
const acts = new Map([act('x', 'basel', 1, 1), act('y', 'basel', 2, 2), act('m', 'chp', 3, 3), act('g', 'grw', 4, 4), act('nowhere', 'grw')].map((a) => [a.id, a]));
const day = (n: number, fromQ: string, toQ: string) => ({ n, fromQ, toQ }) as unknown as OvDay;
const panels: RawPanel[] = [
  {
    id: 'd1-p-v1', oldDay: 1, key: 'v1', eyebrow: '', title: '', intro: '',
    stops: [
      { t: 480, kind: 'S', name: '', text: '' }, { t: 600, kind: '1', name: 'M', text: '' },
      { t: 840, kind: '~', name: '', text: '' }, { t: 900, kind: 'H', name: '', text: '' },
    ],
  },
  {
    id: 'd4-p-a1', oldDay: 4, key: 'a1', eyebrow: '', title: '', intro: '',
    stops: [{ t: 540, kind: '1', name: 'G', text: '' }, { t: 700, kind: '~', name: '', text: '' }, { t: 1170, kind: 'B', name: '', text: '' }],
  },
];
const input = (): VersionInput => ({
  ov: {
    days: [day(1, 'AIRPORT', 'FARM'), day(2, 'FARM', 'FARM'), day(3, 'FARM', 'FARM'), day(4, 'FARM', 'FARM'), day(5, 'FARM', 'AIRPORT')],
    franceAreas: ['chp'],
    known: { '2/v1': ['Opens at 10:00'] },
    day1Versions: [{ id: 'v1', label: 'Version 1', title: 'T1', desc: 'D1', stops: [['x', '11:30', 75, 0], ['y', '13:00', 15, 1]] }],
  },
  panels,
  vm: {
    'd1-p-v1': { day: 2, id: 'v1', label: 'Version 1', title: 'T2', desc: 'D2', stops: [['m', 0]] },
    'd4-p-a1': { day: 5, id: 'a1', label: 'Option 1', after: 'v1', title: 'T5', desc: 'D5', stops: [['g', 0]] },
  },
  acts,
  place: (q) => (q === 'FARM' || q === 'AIRPORT' ? { lat: 0, lon: 0 } : null),
  driveMin: () => 100,
});

describe('buildVersions', () => {
  it('works out Leave and Back, with the fixed Day 1 Leave and Day 5 Back', () => {
    expect(buildVersions(input()).map((v) => [v.day, v.id, v.leave, v.back])).toEqual([
      [1, 'v1', 660, 905],
      [2, 'v1', 470, 965],
      [5, 'a1', 425, 1170],
    ]);
  });
  it('keeps titles, stops, the Day 5 link and known warnings', () => {
    const [d1, d2, d5] = buildVersions(input());
    expect(d1.stops).toEqual([['x', 690, 75, 0], ['y', 780, 15, 1]]);
    expect(d1.known).toBeUndefined();
    expect(d2).toMatchObject({ label: 'Version 1', title: 'T2', desc: 'D2', known: ['Opens at 10:00'], stops: [['m', 600, 240, 0]] });
    expect(d5.after).toBe('v1');
  });
  it('stops on a place without coordinates or a page version without a map entry', () => {
    const a = input();
    a.vm['d1-p-v1'].stops = [['nowhere', 0]];
    expect(() => buildVersions(a)).toThrow('Version 2/v1: no coordinates for nowhere');
    const b = input();
    delete b.vm['d4-p-a1'];
    expect(() => buildVersions(b)).toThrow('d4-p-a1: missing from data-src/version-map.json');
  });
});

describe('withGeo and withPhoto', () => {
  it('fills coordinates from the cache but keeps ones checked by hand', () => {
    const out = withGeo([act('a', 'x'), act('b', 'x', 9, 9)], { 'a q': { lat: 1, lon: 2, label: 'A' }, 'b q': { lat: 5, lon: 5, label: 'B' } });
    expect(out.map((a) => [a.lat, a.lon])).toEqual([[1, 2], [9, 9]]);
    expect(out[0]).not.toHaveProperty('label');
  });
  it('attaches photo credits', () => {
    const photo = { file: 'photos/a.jpg', author: 'Someone', licence: 'CC BY-SA 4.0', page: 'https://commons.wikimedia.org/wiki/File:A.jpg' };
    expect(withPhoto([act('a', 'x'), act('b', 'x')], { a: photo }).map((a) => a.photo)).toEqual([photo, undefined]);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run scripts/lib/build.test.ts`
Expected: FAIL. Vitest can't resolve the import `./build`.

- [ ] **Step 3: Write `scripts/lib/build.ts`**

```ts
import type { Activity, DayInfo, Photo, TripData, Version, VersionStop } from '../../src/model/types';
import { parseClock } from '../../src/model/time';
import { versionBack, versionLeave, winterDrive } from '../../src/model/plan';
import { pairKey, type GeoCache, type LatLon } from './geo';
import { mergeActivities } from './merge';
import type { Overrides } from './overrides';
import type { RawPanel } from './raw';
import type { Sources } from './sources';
import { panelStops, type VersionMap } from './versions';

export const PHOTOS_PATH = 'data-src/cache/photos.json';
export type PhotoCredits = Record<string, Photo>;

export function withGeo(acts: Activity[], cache: GeoCache): Activity[] {
  return acts.map((a) => {
    if (a.lat != null && a.lon != null) return a;
    const hit = cache[a.q];
    return hit ? { ...a, lat: hit.lat, lon: hit.lon } : a;
  });
}

export const withPhoto = (acts: Activity[], credits: PhotoCredits): Activity[] =>
  acts.map((a) => (credits[a.id] ? { ...a, photo: credits[a.id] } : a));

export interface VersionInput {
  ov: Pick<Overrides, 'days' | 'franceAreas' | 'day1Versions' | 'known'>;
  panels: RawPanel[];
  vm: VersionMap;
  acts: Map<string, Activity>;
  place: (q: string) => LatLon | null;
  driveMin: (from: LatLon, to: LatLon) => number;
}

export function buildVersions(x: VersionInput): Version[] {
  const france = new Set(x.ov.franceAreas);
  const stopAt = (name: string, id: string): { p: LatLon; fr: boolean } => {
    const a = x.acts.get(id);
    if (!a) throw new Error(`${name}: unknown activity ${id}`);
    if (a.lat == null || a.lon == null) throw new Error(`${name}: no coordinates for ${id}`);
    return { p: { lat: a.lat, lon: a.lon }, fr: france.has(a.area) };
  };
  const placeAt = (name: string, q: string): LatLon => {
    const p = x.place(q);
    if (!p) throw new Error(`${name}: no coordinates for "${q}"`);
    return p;
  };
  const make = (
    day: number, id: string, label: string, title: string, desc: string, stops: VersionStop[],
    fixed: { leave?: number; back?: number; after?: string },
  ): Version => {
    const name = `Version ${day}/${id}`;
    if (!stops.length) throw new Error(`${name}: no stops`);
    const info = x.ov.days[day - 1];
    const first = stops[0];
    const last = stops.reduce((m, s) => (s[1] + s[2] > m[1] + m[2] ? s : m));
    let leave = fixed.leave;
    if (leave == null) {
      const f = stopAt(name, first[0]);
      leave = versionLeave(first[1], x.driveMin(placeAt(name, info.fromQ), f.p), f.fr);
    }
    let back = fixed.back;
    if (back == null) {
      const l = stopAt(name, last[0]);
      back = versionBack(last[1] + last[2], x.driveMin(l.p, placeAt(name, info.toQ)), l.fr);
    }
    for (const [act] of stops) stopAt(name, act);
    const known = x.ov.known[`${day}/${id}`];
    return { id, day, label, title, desc, leave, back, ...(fixed.after ? { after: fixed.after } : {}), stops, ...(known ? { known } : {}) };
  };

  const out: Version[] = x.ov.day1Versions.map((v) =>
    make(1, v.id, v.label, v.title, v.desc, v.stops.map(([a, t, d, w]): VersionStop => [a, parseClock(t), d, w]), { leave: 660 }));
  for (const p of x.panels) {
    const e = x.vm[p.id];
    if (!e) throw new Error(`${p.id}: missing from data-src/version-map.json`);
    const { stops, basel } = panelStops(p, e, (id) => x.acts.get(id)?.dur ?? 60);
    if (e.day === 5 && basel == null) throw new Error(`${p.id}: no Basel arrival time on the page`);
    out.push(make(e.day, e.id, e.label, e.title, e.desc, stops, { back: e.day === 5 ? basel : undefined, after: e.after }));
  }
  return out.sort((a, b) => a.day - b.day || a.id.localeCompare(b.id));
}

export function buildTrip(src: Sources, geo: GeoCache, drive: Record<string, number>, credits: PhotoCredits): TripData {
  const acts = withPhoto(withGeo(mergeActivities(src.ex, src.ov, src.en), geo), credits);
  const driveMin = (a: LatLon, b: LatLon): number => {
    const s = drive[pairKey(a, b)];
    if (s == null) throw new Error('A drive time is missing: run npm run data:drive');
    return winterDrive(s);
  };
  const versions = buildVersions({
    ov: src.ov, panels: src.ex.panels, vm: src.vm, acts: new Map(acts.map((a) => [a.id, a])),
    place: (q) => geo[q] ?? null, driveMin,
  });
  const days: DayInfo[] = src.ov.days.map((d) => ({ ...d, sunset: parseClock(d.sunset) }));
  return { areas: src.ov.areas, acts, days, versions, checks: src.ov.checks, checkedOn: src.ov.checkedOn };
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run scripts/lib/build.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 5: Write the command `scripts/drive-times.ts` and run it**

It runs `buildVersions` with a driver that writes down every drive it needs. Then it asks OSRM only for the drives that aren't cached yet.

```ts
import { DRIVE_PATH, GEO_PATH, pairKey, type GeoCache, type LatLon } from './lib/geo';
import { getJson, loadJson, saveJson, sleep } from './lib/http';
import { buildVersions, withGeo } from './lib/build';
import { mergeActivities } from './lib/merge';
import { loadSources } from './lib/sources';

const src = loadSources();
const geo = loadJson<GeoCache>(GEO_PATH, {});
const drive = loadJson<Record<string, number>>(DRIVE_PATH, {});
const acts = withGeo(mergeActivities(src.ex, src.ov, src.en), geo);
const pairs = new Map<string, [LatLon, LatLon]>();
buildVersions({
  ov: src.ov, panels: src.ex.panels, vm: src.vm, acts: new Map(acts.map((a) => [a.id, a])),
  place: (q) => geo[q] ?? null,
  driveMin: (a, b) => {
    pairs.set(pairKey(a, b), [a, b]);
    return 0;
  },
});

let asked = 0;
for (const [key, [a, b]] of pairs) {
  if (drive[key] != null) continue;
  const url = `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`;
  const r = await getJson<{ code: string; routes?: { duration: number }[] }>(url);
  if (r.code !== 'Ok' || !r.routes?.length) throw new Error(`OSRM found no route for ${key}`);
  drive[key] = Math.round(r.routes[0].duration);
  saveJson(DRIVE_PATH, drive);
  asked++;
  await sleep(1100);
}
console.log(`${pairs.size} drives needed; asked OSRM ${asked} times; ${Object.keys(drive).length} cached in ${DRIVE_PATH}.`);
```

Run: `npm run data:drive`
Expected: about `30 drives needed; asked OSRM 30 times; ...`. A second run prints `asked OSRM 0 times`.

- [ ] **Step 6: Check the drive times make sense**

Run: `node -e "const d=require('./data-src/cache/drive.json');const m=Object.values(d).map(s=>Math.ceil(s*11/600-1e-9));console.log('min',Math.min(...m),'max',Math.max(...m))"`
Expected: a minimum of about 10 minutes and a maximum of at most about 260 minutes (the farm to Chamonix is about 3 h 30). Look into anything outside that range before going on.

- [ ] **Step 7: Commit**

```bash
git add scripts/lib/build.ts scripts/lib/build.test.ts scripts/drive-times.ts data-src/cache/drive.json
git commit -m "feat(data): drive times and Leave/Back for the 21 versions"
```

### Task 16: Data checks, the built data file and the privacy guard

**Model:** Opus

**Files:**
- Create:
  - Code: `src/model/checks.ts`
  - Commands: `scripts/build-data.ts`, `scripts/check-private.ts`
  - Git hook: `.githooks/pre-push`
- Test: `src/model/checks.test.ts`, `src/data/trip.test.ts`
- Output: `src/data/trip.json`

**Interfaces:**
- Consumes: `stopWarnings`, `dayWarnings` (Task 4), `endOf`, `buildTrip`, `PHOTOS_PATH` (Task 15).
- Produces:
  - Constants: `STALE_WORDS`, `VERSION_COUNTS = [3, 3, 3, 3, 9]`.
  - Checks:
    - `versionWarnings(v, day, lookup): string[]`
    - `checkTrip(trip, counts = VERSION_COUNTS): string[]`, which lists the problems in plain words
  - Finding words:
    - `wordRe(word): RegExp`, which matches whole words and ignores case
    - `interface WordHit { index: number; path: string }`
    - `wordHits(value, words): WordHit[]`, which walks any JSON value

- [ ] **Step 1: Write the failing test `src/model/checks.test.ts`**

Its example words (`Xavo`, `Brimo`) are made up, so the test file can never hold a private word.

```ts
import { describe, expect, it } from 'vitest';
import type { Activity, DayInfo, TripData, Version } from './types';
import { checkTrip, versionWarnings, wordHits, wordRe } from './checks';

const a = (id: string, o: Partial<Activity> = {}): Activity => ({
  id, area: 'grw', type: 'town', name: id, desc: '', price: '', amt: 0, cur: 'CHF', dur: 60, durText: '1 h',
  hours: '', status: 'open', q: id, ...o,
});
const lift = a('lift', { open: 540, close: 990 });
const day = (n: number): DayInfo => ({
  n, wd: '', dd: '', date: '', title: '', from: '', fromQ: 'F', to: '', toQ: 'F',
  startsAtFarm: true, endsAtFarm: true, sunset: 1005, area: 'grw', checks: [],
});
const v = (d: number, id: string, o: Partial<Version> = {}): Version => ({
  id, day: d, label: '', title: '', desc: '', leave: 480, back: 1100, stops: [['lift', 600, 60, 0]], ...o,
});
const trip = (o: Partial<TripData> = {}): TripData => ({
  areas: [{ id: 'grw', name: 'Grindelwald', when: '', on: '' }],
  acts: [lift, a('view', { daylight: true })],
  days: [1, 2, 3, 4, 5].map(day),
  versions: [v(1, 'v1'), v(5, 'a1', { after: 'v1' })],
  checks: [],
  checkedOn: '',
  ...o,
});
const counts = [1, 0, 0, 0, 1];

describe('versionWarnings', () => {
  it('collects the stop and day warnings of a version', () => {
    const late = v(5, 'a1', { leave: 615, stops: [['lift', 500, 60, 0], ['view', 980, 60, 1]] });
    const acts = trip().acts;
    expect(versionWarnings(late, day(5), (id) => acts.find((x) => x.id === id))).toEqual([
      'Opens at 09:00', 'Ends after sunset (16:45)', 'Check-out is at 10:00',
    ]);
  });
});

describe('checkTrip', () => {
  it('passes good data', () => {
    expect(checkTrip(trip(), counts)).toEqual([]);
  });
  it('names each problem', () => {
    const bad = trip({
      acts: [lift, lift, a('lost', { area: 'nowhere', q: ' ' }), a('pic', { photo: { file: 'photos/pic.jpg', author: '', licence: 'CC0', page: 'x' } })],
      versions: [v(1, 'v1', { stops: [['gone', 600, 60, 0]] }), v(5, 'a1'), v(5, 'a2', { after: 'v1', stops: [['lift', 1000, 30, 0]] })],
    });
    expect(checkTrip(bad, counts)).toEqual([
      'Activity lift appears twice',
      'Activity lost is in unknown area nowhere',
      'Activity lost has no Maps search name or coordinates',
      'Activity pic has a photo without a full credit',
      'Day 5 has 2 versions, expected 1',
      'Day 1 v1: unknown activity gone',
      'Day 5 a1: doesn’t say which Day 4 version it follows',
      'Day 5 a2: unexpected warning "Closed by then: closes at 16:30"',
    ]);
  });
  it('accepts warnings listed as known', () => {
    const t = trip({ versions: [v(1, 'v1'), v(5, 'a1', { after: 'v1', stops: [['lift', 1000, 30, 0]], known: ['Closed by then: closes at 16:30'] })] });
    expect(checkTrip(t, counts)).toEqual([]);
  });
});

describe('finding words', () => {
  it('finds whole words in any field, ignoring case, and says where', () => {
    const data = { acts: [{ desc: 'Ask Xavo at the gate' }, { desc: 'Xavotta and friends' }], note: 'call XAVO' };
    expect(wordHits(data, ['xavo', '', 'Zürich'])).toEqual([{ index: 0, path: 'acts[0].desc' }, { index: 0, path: 'note' }]);
  });
  it('treats accented letters as part of a word', () => {
    expect(wordRe('Brimo').test('Brimó')).toBe(false);
    expect(wordRe('Brimó').test('Merci Brimó!')).toBe(true);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/model/checks.test.ts`
Expected: FAIL. Vitest can't resolve the import `./checks`.

- [ ] **Step 3: Write `src/model/checks.ts`**

```ts
import type { Activity, DayInfo, Lookup, Min, Stop, TripData, Version } from './types';
import { endOf } from './time';
import { dayWarnings, stopWarnings } from './warnings';

export const STALE_WORDS = ['Oberbalm', 'Bruchsal', 'Airbnb'];
export const VERSION_COUNTS = [3, 3, 3, 3, 9];

export function versionWarnings(v: Version, day: DayInfo, lookup: Lookup): string[] {
  const out: string[] = [];
  let prevEnd: Min | null = null;
  for (const [act, t, dur, walk] of v.stops) {
    const st: Stop = { uid: act, act, t, dur, walk: walk === 1 };
    out.push(...stopWarnings(lookup(act), st, day, prevEnd));
    prevEnd = endOf(st);
  }
  return [...out, ...dayWarnings(day.n, v.leave, v.back)];
}

export function checkTrip(trip: TripData, counts: number[] = VERSION_COUNTS): string[] {
  const p: string[] = [];
  const areas = new Set(trip.areas.map((a) => a.id));
  const seen = new Set<string>();
  for (const a of trip.acts) {
    if (seen.has(a.id)) p.push(`Activity ${a.id} appears twice`);
    seen.add(a.id);
    if (!areas.has(a.area)) p.push(`Activity ${a.id} is in unknown area ${a.area}`);
    if (!a.q.trim() && (a.lat == null || a.lon == null)) p.push(`Activity ${a.id} has no Maps search name or coordinates`);
    if (a.photo && !(a.photo.author.trim() && a.photo.licence.trim() && a.photo.page.trim())) {
      p.push(`Activity ${a.id} has a photo without a full credit`);
    }
  }
  if (trip.days.map((d) => d.n).join() !== '1,2,3,4,5') p.push('The days must be numbered 1 to 5');
  counts.forEach((want, i) => {
    const got = trip.versions.filter((v) => v.day === i + 1).length;
    if (got !== want) p.push(`Day ${i + 1} has ${got} versions, expected ${want}`);
  });
  const byId = new Map(trip.acts.map((a) => [a.id, a]));
  const lookup = (id: string): Activity | undefined => byId.get(id);
  for (const v of trip.versions) {
    const name = `Day ${v.day} ${v.id}`;
    const day = trip.days.find((d) => d.n === v.day);
    if (!day) {
      p.push(`${name}: no such day`);
      continue;
    }
    for (const [act] of v.stops) if (!byId.has(act)) p.push(`${name}: unknown activity ${act}`);
    if (v.day === 5 && !['v1', 'v2', 'v3'].includes(v.after ?? '')) p.push(`${name}: doesn’t say which Day 4 version it follows`);
    const known = new Set(v.known ?? []);
    for (const w of versionWarnings(v, day, lookup)) if (!known.has(w)) p.push(`${name}: unexpected warning "${w}"`);
  }
  return p;
}

const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const wordRe = (w: string): RegExp => new RegExp(`(?<![\\p{L}\\p{N}])${escRe(w.trim())}(?![\\p{L}\\p{N}])`, 'iu');

export interface WordHit {
  index: number;
  path: string;
}

export function wordHits(value: unknown, words: string[]): WordHit[] {
  const res = words.map((w) => (w.trim() ? wordRe(w) : null));
  const out: WordHit[] = [];
  const walk = (v: unknown, path: string): void => {
    if (typeof v === 'string') res.forEach((re, index) => { if (re?.test(v)) out.push({ index, path }); });
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(value, '');
  return out;
}
```

- [ ] **Step 4: Run the test to make sure it passes**

Run: `npx vitest run src/model/checks.test.ts`
Expected: PASS, 6 tests.

- [ ] **Step 5: Write the command `scripts/build-data.ts`**

If any check fails, the file is not written. Private words are reported only by their denylist line number, never printed.

```ts
import { existsSync, readFileSync } from 'node:fs';
import { checkTrip, STALE_WORDS, wordHits } from '../src/model/checks';
import { buildTrip, PHOTOS_PATH, type PhotoCredits } from './lib/build';
import { DRIVE_PATH, GEO_PATH, type GeoCache } from './lib/geo';
import { loadJson, saveJson } from './lib/http';
import { loadSources } from './lib/sources';

const DENY = 'data-src/private/denylist.txt';
const OUT = 'src/data/trip.json';

if (!existsSync(DENY)) {
  console.error(`${DENY} is missing. It is needed to check for private words.`);
  process.exit(2);
}
const deny = readFileSync(DENY, 'utf8').split(/\r?\n/).map((s) => s.trim());
const trip = buildTrip(
  loadSources(),
  loadJson<GeoCache>(GEO_PATH, {}),
  loadJson<Record<string, number>>(DRIVE_PATH, {}),
  loadJson<PhotoCredits>(PHOTOS_PATH, {}),
);
const where = (path: string): string => {
  const m = /^acts\[(\d+)\]/.exec(path);
  if (!m) return path;
  const id = trip.acts[Number(m[1])].id;
  return wordHits(id, deny).length ? path : `${path} (${id})`;
};
const all = [
  ...checkTrip(trip),
  ...wordHits(trip, STALE_WORDS).map((h) => `${where(h.path)}: "${STALE_WORDS[h.index]}" is from the old plan`),
  ...wordHits(trip, deny).map((h) => `${where(h.path)}: private word (denylist line ${h.index + 1})`),
];
if (all.length) {
  console.error(`Not written: ${all.length} problem(s).`);
  for (const line of all) console.error(`  ${line}`);
  console.error('Fix the data. Put accepted warnings in overrides.json "known" and replacement text in overrides.json "text".');
  process.exit(1);
}
saveJson(OUT, trip);
console.log(`Wrote ${OUT}: ${trip.acts.length} activities, ${trip.versions.length} versions, ${trip.days.length} days.`);
```

- [ ] **Step 6: Build the data and fix every problem it reports**

Run: `npm run data:build`

Work through the list until the command writes the file:
- **`unexpected warning`:**
  - If it comes from a data mistake (wrong hours in `enrich.json`, wrong stop in `version-map.json`), fix that file.
  - If the trip page's plan really does this, e.g. it ends at a lit market after sunset or arrives close to the last lift, add the exact warning text to `overrides.json` under `"known": { "<day>/<id>": [...] }`.
  - Never change a version's times to hide a warning.
- **Old-plan word:** write replacement text for that field in `overrides.json` under `"text": { "<activity id>": { "<field>": "..." } }`. Keep the meaning and drop the old reference. Version titles and descriptions get fixed in `version-map.json` instead.
- **Private word:** the same, through `"text"`. Write "the host" or "your friend" in place of a name.

Expected at the end: `Wrote src/data/trip.json: 166 activities, 21 versions, 5 days.`

- [ ] **Step 7: Write `src/data/trip.test.ts` and run it**

```ts
import { describe, expect, it } from 'vitest';
import raw from './trip.json';
import type { TripData } from '../model/types';
import { checkTrip, STALE_WORDS, wordHits } from '../model/checks';

const trip = raw as unknown as TripData;

describe('src/data/trip.json', () => {
  it('passes every data check', () => {
    expect(checkTrip(trip)).toEqual([]);
  });
  it('has 166 activities and 21 versions', () => {
    expect(trip.acts).toHaveLength(166);
    expect(trip.versions).toHaveLength(21);
  });
  it('has no words from the old plan', () => {
    expect(wordHits(trip, STALE_WORDS)).toEqual([]);
  });
});
```

Run: `npx vitest run src/data/trip.test.ts`
Expected: PASS, 3 tests.

- [ ] **Step 8: Write `scripts/check-private.ts` and the pre-push hook**

`scripts/check-private.ts`:
```ts
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { wordRe } from '../src/model/checks';

const DENY = 'data-src/private/denylist.txt';
if (!existsSync(DENY)) {
  console.error(`${DENY} is missing, so nothing can be checked.`);
  process.exit(2);
}
const res = readFileSync(DENY, 'utf8').split(/\r?\n/).map((w) => (w.trim() ? wordRe(w) : null));
const BINARY = /\.(png|jpe?g|webp|gif|ico|woff2?|ttf|zip)$/i;

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n).replace(/\\/g, '/');
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const listed = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n').filter(Boolean);
const files = [...new Set([...listed, ...(existsSync('dist') ? walk('dist') : [])])].filter((f) => existsSync(f) && !BINARY.test(f));
const hits: string[] = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  res.forEach((re, i) => { if (re?.test(text)) hits.push(`${f} (denylist line ${i + 1})`); });
}
if (hits.length) {
  console.error('Private text found. Remove it before pushing:');
  for (const h of hits) console.error(`  ${h}`);
  process.exit(1);
}
console.log(`No private text in ${files.length} files.`);
```

`.githooks/pre-push`:
```sh
#!/bin/sh
# Refuse to push if a tracked file or the build output contains a private word.
npm run --silent check:private
```

Run:
```bash
git config core.hooksPath .githooks
head -n 1 data-src/private/denylist.txt > hook-test.txt
npm run --silent check:private ; echo "exit $?"
rm hook-test.txt
npm run --silent check:private ; echo "exit $?"
```
Expected:
- First check: `Private text found`, then `hook-test.txt (denylist line 1)` and `exit 1`. Only the file name is printed, not the word.
- Second check: `No private text in N files.` and `exit 0`.

- [ ] **Step 9: Commit**

```bash
git add src/model/checks.ts src/model/checks.test.ts scripts/build-data.ts scripts/check-private.ts src/data/trip.json src/data/trip.test.ts data-src/overrides.json data-src/enrich.json data-src/version-map.json
git add --chmod=+x .githooks/pre-push
git commit -m "feat(data): build trip.json with data checks and a privacy guard"
```

**Milestone 1 check:** run `npm test`. Expected: every test file passes.

---

## Milestone 2 (by 14 Dec): screens, saving and Maps links

### Task 17: Saving on the phone

**Model:** Opus

**Files:**
- Create: `src/data/index.ts`, `src/store/db.ts`, `src/store/store.ts`, `src/store/actions.ts`
- Test: `src/store/store.test.ts`

**Interfaces:**
- Consumes: `trip.json` (Task 16); `emptyPlan`, `fromVersion`, `addStop`, `editStop`, `moveStop`, `removeStop`, `newUid`, `StopEdit` (Task 3); `suggestStart` (Task 2); `migrate` (Task 9); `makeOwnActivity`, `OwnForm` (Task 7).
- Produces:
  - From `src/data/index.ts`: `trip: TripData`, `baseAct(id)`, `dayInfo(n)`, `areaById(id)`.
  - From `src/store/db.ts`: `loadRaw()`, `saveRaw(v)`, `askPersist()`.
  - From `src/store/store.ts`:
    - Setup: `initialState()`, `boot()`.
    - Signals: `state: Signal<AppState>`, `storageProblem: Signal<string | null>`.
    - Access and saving: `lookup: Lookup`, `update(fn)`, `flushed(): Promise<void>`.
  - From `src/store/actions.ts`:
    - Plans: `applyVersion(n, v)`, `changeStop(n, uid, edit)`, `moveStopAt(n, index, dir)`, `removeStopUid(n, uid)`, `addToDay(n, actId): Min`.
    - Notes and checklist: `setNote(n, text)`, `toggleCheck(id)`, `addCheck(text): boolean`.
    - Settings: `changeEur(delta)`, `setDetails(partial)`.
    - Own activities: `saveOwn(form): Activity | string`.
    - Restore: `replaceAll(state)`.
- On a fresh install, every day starts empty and its Day screen offers the 3 ready-made versions.

- [ ] **Step 1: Write the failing test `src/store/store.test.ts`**

```ts
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mem = vi.hoisted(() => ({ stored: undefined as unknown, saved: [] as unknown[], fail: false }));
vi.mock('./db', () => ({
  loadRaw: async () => mem.stored,
  saveRaw: async (v: unknown) => {
    if (mem.fail) throw new Error('full');
    mem.saved.push(v);
  },
  askPersist: async () => true,
}));

import { boot, flushed, initialState, lookup, state, storageProblem } from './store';
import { addCheck, addToDay, applyVersion, changeEur, changeStop, removeStopUid, saveOwn, setDetails, toggleCheck } from './actions';
import { trip } from '../data';
import { blankForm } from '../model/activities';

beforeEach(() => {
  state.value = initialState();
  mem.saved.length = 0;
  mem.fail = false;
  storageProblem.value = null;
});

describe('store', () => {
  it('starts with empty days, the checklist and the default euro rate', () => {
    const s = initialState();
    expect(Object.values(s.plans).every((p) => p.stops.length === 0)).toBe(true);
    expect(s.checks).toHaveLength(trip.checks.length);
    expect(s.eur).toBe(0.94);
  });
  it('saves after every change, in order', async () => {
    applyVersion(2, trip.versions.find((x) => x.day === 2 && x.id === 'v1')!);
    changeStop(2, state.value.plans[2].stops[0].uid, 'later');
    await flushed();
    expect(mem.saved).toHaveLength(2);
    expect(mem.saved[1]).toBe(state.value);
    expect(state.value.plans[2]).toMatchObject({ tpl: 'v1', edited: true });
  });
  it('adds a stop at the suggested start, using the activity’s usual time', () => {
    const a = trip.acts[0];
    expect(addToDay(3, a.id)).toBe(600);
    expect(state.value.plans[3].stops[0]).toMatchObject({ act: a.id, t: 600, dur: a.dur });
    removeStopUid(3, state.value.plans[3].stops[0].uid);
    expect(state.value.plans[3].stops).toEqual([]);
  });
  it('keeps the euro rate between 0.50 and 1.50', () => {
    for (let i = 0; i < 80; i++) changeEur(0.01);
    expect(state.value.eur).toBe(1.5);
  });
  it('ticks and adds checklist items, refusing empty ones', () => {
    toggleCheck(state.value.checks[0].id);
    expect(state.value.checks[0].done).toBe(true);
    expect(addCheck('  ')).toBe(false);
    expect(addCheck('Buy snow chains')).toBe(true);
    expect(state.value.checks.at(-1)).toMatchObject({ text: 'Buy snow chains', when: 'Added by you', done: false });
  });
  it('saves own activities and finds them by id', () => {
    const a = saveOwn({ ...blankForm('grw'), name: 'Fondue' });
    expect(typeof a).toBe('object');
    expect(lookup((a as { id: string }).id)?.name).toBe('Fondue');
    expect(saveOwn(blankForm('grw'))).toBe('Give it a name first.');
  });
  it('says so when saving fails', async () => {
    mem.fail = true;
    setDetails({ farmAddress: 'x' });
    await flushed();
    expect(storageProblem.value).toMatch(/couldn’t be saved/);
  });
  it('loads saved data on start, and starts fresh from data it can’t read', async () => {
    mem.stored = { ...initialState(), eur: 1.1 };
    await boot();
    expect(state.value.eur).toBe(1.1);
    mem.stored = 'garbage';
    state.value = initialState();
    await boot();
    expect(state.value.eur).toBe(0.94);
    expect(storageProblem.value).toMatch(/started fresh/);
  });
});
```

- [ ] **Step 2: Run it to make sure it fails**

Run: `npx vitest run src/store/store.test.ts`
Expected: FAIL. Vitest can't resolve the import `./store`.

- [ ] **Step 3: Write `src/data/index.ts` and `src/store/db.ts`**

`src/data/index.ts`:
```ts
import raw from './trip.json';
import type { Activity, Area, DayInfo, TripData } from '../model/types';

export const trip = raw as unknown as TripData;

const byId = new Map(trip.acts.map((a) => [a.id, a]));
export const baseAct = (id: string): Activity | undefined => byId.get(id);
export const dayInfo = (n: number): DayInfo => trip.days[n - 1];
export const areaById = (id: string): Area | undefined => trip.areas.find((a) => a.id === id);
```

`src/store/db.ts`:
```ts
import { get, set } from 'idb-keyval';

const KEY = 'christmas-alps-state';

export const loadRaw = (): Promise<unknown> => get(KEY);
export const saveRaw = (value: unknown): Promise<void> => set(KEY, value);

export async function askPersist(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}
```

- [ ] **Step 4: Write `src/store/store.ts` and `src/store/actions.ts`**

`src/store/store.ts`:
```ts
import { signal } from '@preact/signals';
import type { AppState, Lookup } from '../model/types';
import { emptyPlan } from '../model/plan';
import { migrate } from '../model/backup';
import { baseAct, trip } from '../data';
import { askPersist, loadRaw, saveRaw } from './db';

export function initialState(): AppState {
  return {
    schema: 1,
    plans: { 1: emptyPlan(), 2: emptyPlan(), 3: emptyPlan(), 4: emptyPlan(), 5: emptyPlan() },
    notes: { 1: '', 2: '', 3: '', 4: '', 5: '' },
    checks: trip.checks.map((c) => ({ ...c, done: false })),
    custom: [],
    eur: 0.94,
    details: { farmAddress: '', noPassName: '', bookingNotes: '' },
  };
}

export const state = signal<AppState>(initialState());
export const storageProblem = signal<string | null>(null);

export const lookup: Lookup = (id) => baseAct(id) ?? state.value.custom.find((a) => a.id === id);

let saving: Promise<void> = Promise.resolve();

export function update(fn: (s: AppState) => AppState): AppState {
  const next = fn(state.value);
  state.value = next;
  saving = saving.then(() => saveRaw(next)).then(
    () => { storageProblem.value = null; },
    () => { storageProblem.value = 'Your changes couldn’t be saved: the phone may be out of space. Make a backup in More.'; },
  );
  return next;
}

export const flushed = (): Promise<void> => saving;

export async function boot(): Promise<void> {
  try {
    const raw = await loadRaw();
    if (raw != null) {
      const s = migrate(raw, initialState());
      if (s) state.value = s;
      else storageProblem.value = 'The saved plan couldn’t be read, so the app started fresh.';
    }
  } catch {
    storageProblem.value = 'The saved plan couldn’t be loaded. Changes may not be kept.';
  }
  void askPersist();
}
```

`src/store/actions.ts`:
```ts
import type { Activity, AppState, DayPlan, Min, Version } from '../model/types';
import { addStop, editStop, fromVersion, moveStop, newUid, removeStop, type StopEdit } from '../model/plan';
import { suggestStart } from '../model/time';
import { makeOwnActivity, type OwnForm } from '../model/activities';
import { lookup, state, update } from './store';

const setPlan = (s: AppState, n: number, p: DayPlan): AppState => ({ ...s, plans: { ...s.plans, [n]: p } });

export function applyVersion(n: number, v: Version): void {
  update((s) => setPlan(s, n, fromVersion(v)));
}

export function changeStop(n: number, uid: string, edit: StopEdit): void {
  update((s) => setPlan(s, n, editStop(s.plans[n], uid, edit)));
}

export function moveStopAt(n: number, index: number, dir: -1 | 1): void {
  update((s) => setPlan(s, n, moveStop(s.plans[n], index, dir)));
}

export function removeStopUid(n: number, uid: string): void {
  update((s) => setPlan(s, n, removeStop(s.plans[n], uid)));
}

export function addToDay(n: number, actId: string): Min {
  const t = suggestStart(state.value.plans[n].stops);
  const dur = lookup(actId)?.dur ?? 60;
  update((s) => setPlan(s, n, addStop(s.plans[n], actId, t, dur)));
  return t;
}

export function setNote(n: number, text: string): void {
  update((s) => ({ ...s, notes: { ...s.notes, [n]: text } }));
}

export function toggleCheck(id: string): void {
  update((s) => ({ ...s, checks: s.checks.map((c) => (c.id === id ? { ...c, done: !c.done } : c)) }));
}

export function addCheck(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  update((s) => ({ ...s, checks: [...s.checks, { id: `c-${newUid()}`, text: t, when: 'Added by you', done: false }] }));
  return true;
}

export function changeEur(delta: number): void {
  update((s) => ({ ...s, eur: Math.min(1.5, Math.max(0.5, Math.round((s.eur + delta) * 100) / 100)) }));
}

export function saveOwn(form: OwnForm): Activity | string {
  const a = makeOwnActivity(form, `own-${newUid()}`);
  if (typeof a === 'string') return a;
  update((s) => ({ ...s, custom: [...s.custom, a] }));
  return a;
}

export function setDetails(d: Partial<AppState['details']>): void {
  update((s) => ({ ...s, details: { ...s.details, ...d } }));
}

export function replaceAll(next: AppState): void {
  update(() => next);
}
```

- [ ] **Step 5: Run the test to make sure it passes**

Run: `npx vitest run src/store/store.test.ts`
Expected: PASS, 8 tests.

- [ ] **Step 6: Commit**

```bash
git add src/data/index.ts src/store
git commit -m "feat(store): app state saved to IndexedDB after every change"
```

### Task 18: App shell, navigation and styles

**Model:** Sonnet

**Files:**
- Create:
  - `src/ui/`: `styles.css`, `icons.tsx`, `uistate.ts`, `files.ts`, `text.ts`, `ctx.ts`, `App.tsx`
  - `src/ui/parts/`: `BottomBar.tsx`, `SheetHost.tsx`, `ToastHost.tsx`, `Thumb.tsx`
  - Stub screens in `src/ui/screens/`: `PlanScreen.tsx`, `DayScreen.tsx`, `ActivitiesScreen.tsx`, `ActivityScreen.tsx`, `AddOwnScreen.tsx`, `ChecklistScreen.tsx`, `MoreScreen.tsx`
  - Tests setup: `playwright.config.ts`, `tests/e2e/helpers.ts`
- Modify: `src/main.tsx`
- Test: `src/ui/text.test.ts`, `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Consumes:
  - Task 7: `summarizeDay`, `DayCtx`, `DaySummary`, `plannedDays`, `Filter`.
  - Task 8: `buildKml`, `kmlDays`.
  - Task 17: everything the store and actions produce.
  - Earlier model helpers: `suggestStart`, `versionsFor`, `fmt`, `money`.
- Produces:
  - **From `uistate.ts`:**
    - Types: `Tab`, `View`, `Sheet`, `Toast`.
    - Signals: `tab`, `stack`, `area`, `filter`, `search`, `expanded`, `sheet`, `toast`.
    - Navigation: `viewKey`, `back()`, `push(v)`, `replaceTop(v)`, `go(t)`, `openDay(n)`, `openActivities(areaId)`.
    - Sheets and toasts: `openSheet(s)`, `closeSheet()`, `showToast(text, day?, ms?)`.
  - **From `files.ts`:**
    - `saveFile(name, text, mime): Promise<'shared' | 'downloaded' | 'cancelled'>`
    - `pickTextFile(accept): Promise<string | null>`
  - **From `text.ts`:** `plural(n, one, many?)`, `versionMeta(v)`, `eurText(eur)`.
  - **From `ctx.ts`:** `dayCtx()`, and the computed values `summaries`, `allActs`, `planned`.
  - **From `icons.tsx`:** `P`, `TYPE_ICON`, `TINT`, `BADGE`, `Icon`.
  - **Components:** `Thumb({ a, size })`, `App`.
- **Android back button:**
  - While a screen or sheet is open, the app keeps one extra browser-history entry. Pressing back closes the sheet or goes back one screen.
  - On a main tab, back leaves the app.

- [ ] **Step 1: Write the failing test `src/ui/text.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import type { Version } from '../model/types';
import { eurText, plural, versionMeta } from './text';

describe('text helpers', () => {
  it('writes counts with the right word', () => {
    expect(plural(1, 'stop')).toBe('1 stop');
    expect(plural(3, 'stop')).toBe('3 stops');
    expect(plural(2, 'place')).toBe('2 places');
  });
  it('describes a version and the euro rate', () => {
    const v = { stops: [['a', 570, 60, 0], ['b', 700, 30, 0]], leave: 485, back: 1155 } as unknown as Version;
    expect(versionMeta(v)).toBe('2 stops · 08:05–19:15');
    expect(eurText(0.94)).toBe('€1 = CHF 0.94');
  });
});
```

Run: `npx vitest run src/ui/text.test.ts`
Expected: FAIL. Vitest can't resolve the import `./text`.

- [ ] **Step 2: Write `src/ui/text.ts`, `src/ui/ctx.ts` and `src/ui/uistate.ts`**

`src/ui/text.ts`:
```ts
import type { Version } from '../model/types';
import { fmt } from '../model/time';

export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const versionMeta = (v: Version): string => `${plural(v.stops.length, 'stop')} · ${fmt(v.leave)}–${fmt(v.back)}`;
export const eurText = (eur: number): string => `€1 = CHF ${eur.toFixed(2)}`;
```

`src/ui/ctx.ts`:
```ts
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
```

`src/ui/uistate.ts`:
```ts
import { signal } from '@preact/signals';
import type { Filter } from '../model/activities';

export type Tab = 'plan' | 'acts' | 'check' | 'more';
export type View = { s: 'day'; n: number } | { s: 'act'; id: string } | { s: 'add' };
export type Sheet = { kind: 'addto'; actId: string } | { kind: 'versions'; n: number } | { kind: 'mymaps' };
export interface Toast {
  text: string;
  day?: number;
}

export const tab = signal<Tab>('plan');
export const stack = signal<View[]>([]);
export const area = signal('basel');
export const filter = signal<Filter>('all');
export const search = signal('');
export const expanded = signal<string | null>(null);
export const sheet = signal<Sheet | null>(null);
export const toast = signal<Toast | null>(null);

export const viewKey = (v: View | undefined, t: Tab): string =>
  !v ? t : v.s === 'day' ? `day-${v.n}` : v.s === 'act' ? `act-${v.id}` : 'add';

// One extra history entry stands for "there is something to go back to",
// so Android's back button closes a sheet or leaves a screen.
let trapped = false;
let swallow = false;
const deep = (): boolean => stack.value.length > 0 || sheet.value != null;

function settle(): void {
  if (typeof history === 'undefined') return;
  if (deep() && !trapped) {
    history.pushState({ alps: 1 }, '');
    trapped = true;
  } else if (!deep() && trapped) {
    trapped = false;
    swallow = true;
    history.back();
  }
}

function stepBack(): void {
  if (sheet.value) sheet.value = null;
  else if (stack.value.length) {
    stack.value = stack.value.slice(0, -1);
    expanded.value = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (swallow) {
      swallow = false;
      return;
    }
    trapped = false;
    stepBack();
    settle();
  });
}

export function back(): void {
  stepBack();
  settle();
}

export function push(v: View): void {
  stack.value = [...stack.value, v];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function replaceTop(v: View): void {
  stack.value = [...stack.value.slice(0, -1), v];
}

export function go(t: Tab): void {
  tab.value = t;
  stack.value = [];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function openDay(n: number): void {
  toast.value = null;
  tab.value = 'plan';
  stack.value = [{ s: 'day', n }];
  sheet.value = null;
  expanded.value = null;
  settle();
}

export function openActivities(areaId: string): void {
  area.value = areaId;
  search.value = '';
  filter.value = 'all';
  go('acts');
}

export function openSheet(s: Sheet): void {
  sheet.value = s;
  settle();
}

export function closeSheet(): void {
  sheet.value = null;
  settle();
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function showToast(text: string, day?: number, ms = 4000): void {
  clearTimeout(timer);
  toast.value = { text, day };
  timer = setTimeout(() => {
    toast.value = null;
  }, ms);
}
```

Run: `npx vitest run src/ui/text.test.ts`
Expected: PASS, 2 tests.

- [ ] **Step 3: Write `src/ui/files.ts` and `src/ui/icons.tsx`**

`src/ui/files.ts`:
```ts
export async function saveFile(name: string, text: string, mime: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const file = new File([text], name, { type: mime });
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancelled';
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'downloaded';
}

export function pickTextFile(accept: string): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.style.display = 'none';
    input.onchange = () => {
      const f = input.files?.[0];
      input.remove();
      if (!f) return resolve(null);
      f.text().then(resolve, () => resolve(null));
    };
    document.body.append(input);
    input.click();
  });
}
```

`src/ui/icons.tsx`:

Every shape and colour here comes from the approved mock.
```tsx
import type { ActType, Status } from '../model/types';

export const P = {
  back: 'M15 5l-7 7 7 7',
  chev: 'M9 5l7 7-7 7',
  plus: 'M12 5v14M5 12h14',
  warn: 'M12 3l10 18H2zM12 10v5M12 18h.01',
  ext: 'M7 17L17 7M9 7h8v8',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  acts: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  check: 'M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
};

export const TYPE_ICON: Record<ActType, string> = {
  mountain: 'M3 19l6-10 4 6 3-4 5 8z',
  town: 'M4 20V10l8-6 8 6v10h-5v-6H9v6z',
  market: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-3.5-6-3.5-5 0M12 7c1.5-3.5 6-3.5 5 0',
  museum: 'M3 9l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18',
  water: 'M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0',
  fun: 'M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5',
  castle: 'M4 21V8h3v3h3V8h4v3h3V8h3v13zM10 21v-5h4v5',
  travel: 'M6 3h12v12H6zM6 9h12M9 18l-2 3M15 18l2 3M9 12.5h.01M15 12.5h.01',
  shop: 'M5 9h14l-1.5 11h-11zM9 9l3-5 3 5M9 13v3M15 13v3',
};

export const TINT: Record<ActType, [string, string]> = {
  mountain: ['#DCE8F5', '#1F4E86'],
  town: ['#F6E3E1', '#9B2C2C'],
  market: ['#FBEBD3', '#7A4A00'],
  museum: ['#E8E4F3', '#4D3B8C'],
  water: ['#D9EEF1', '#0E6470'],
  fun: ['#E2F0E5', '#23663A'],
  castle: ['#ECE6DF', '#5E4426'],
  travel: ['#E4E9F0', '#33475F'],
  shop: ['#F3EEDC', '#6B5A1E'],
};

export const BADGE: Record<Status, [string, string]> = {
  open: ['#E2F1E8', '#1B5E3B'],
  closed: ['#FBE4E4', '#9B1C1C'],
  unconfirmed: ['#FFF1D6', '#7A4A00'],
};

export function Icon({ d, size = 24, stroke = 2 }: { d: string; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={stroke}
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
```

- [ ] **Step 4: Write `src/ui/styles.css`**

The values come from the mock's inline styles. The only change is that every touch target is at least 44 px.

```css
:root {
  --navy: #0F2A4A; --red: #B4232C; --ink: #0E1C2F; --muted: #51627A; --bg: #EEF3F8;
  --line: #D9E3EE; --line2: #E4EBF2; --field: #C9D5E2; --blue: #1F4E86; --link: #1F5FA8; --soft: #F7FAFD;
  --warn-bg: #FFF1D6; --warn-fg: #7A4A00; --bad-bg: #FBE4E4; --bad-fg: #9B1C1C;
  --head: Outfit, system-ui, sans-serif; --body: Inter, system-ui, sans-serif;
  --safe-t: env(safe-area-inset-top, 0px); --safe-b: env(safe-area-inset-bottom, 0px);
}
* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--bg); }
body { color: var(--ink); font: 15px/1.4 var(--body); -webkit-tap-highlight-color: transparent; }
button, input, textarea { font: inherit; color: inherit; }
a { color: var(--link); }
#app { height: 100%; }
:focus-visible { outline: 3px solid #5B9BE0; outline-offset: 2px; }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.m0 { margin: 0; }
.col { display: flex; flex-direction: column; gap: 2px; }
.gap4 { gap: 4px; }
.gap8 { gap: 8px; }
.gap10 { gap: 10px; }
.b14 { font-weight: 600; font-size: 14px; }
.spread { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }

/* frame */
.app { height: 100dvh; max-width: 480px; margin: 0 auto; display: flex; flex-direction: column; position: relative; overflow: hidden; background: var(--bg); }
.screen { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: none; }
.screen::-webkit-scrollbar { display: none; }
.banner { flex: none; background: var(--bad-bg); color: var(--bad-fg); font-size: 14px; font-weight: 600; padding: calc(10px + var(--safe-t)) 16px 10px; }

/* headers */
.snow {
  color: #fff; background-color: var(--navy);
  background-image: radial-gradient(rgba(255,255,255,.24) 1px, transparent 1.6px), radial-gradient(rgba(255,255,255,.12) 1.3px, transparent 1.9px);
  background-size: 24px 24px, 37px 37px; background-position: 0 0, 12px 19px;
  padding: calc(18px + var(--safe-t)) 16px 16px; display: flex; flex-direction: column; gap: 6px;
}
.snow.tall { padding: calc(22px + var(--safe-t)) 18px 20px; }
.snow.sub { padding-top: calc(8px + var(--safe-t)); padding-bottom: 18px; }
.eyebrow { font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase; color: #C5D7EC; }
.h1 { margin: 0; font: 700 28px/1.1 var(--head); }
.h1.big { font-size: 32px; line-height: 1.05; }
.h1.mid { font-size: 27px; }
.h2 { margin: 0; font: 600 20px/1.25 var(--head); }
.h3 { margin: 0; font: 600 18px/1.25 var(--head); }
.lead { margin: 0; font-size: 14px; color: #D5E2F1; }
.muted { margin: 0; font-size: 14px; color: var(--muted); }
.small { font-size: 13px; color: var(--muted); }
.tiny { margin: 2px; font-size: 12px; color: var(--muted); }
.small-light { font-size: 12px; color: #C5D7EC; }
.warn-text { color: var(--warn-fg); }
.desc { margin: 0; font-size: 15px; line-height: 1.5; }
.icon-btn { all: unset; cursor: pointer; width: 44px; height: 44px; margin-left: -10px; display: flex; align-items: center; justify-content: center; border-radius: 22px; }
.body { padding: 16px; display: flex; flex-direction: column; gap: 12px; }
.body.wide { gap: 14px; }
.body.pad-fab { padding-bottom: 96px; }

/* shared pieces */
.tap { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; }
.card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 14px; display: flex; flex-direction: column; gap: 8px; }
.btn { all: unset; box-sizing: border-box; cursor: pointer; min-height: 46px; border-radius: 12px; padding: 0 14px; display: flex; align-items: center; justify-content: center; gap: 8px; font-weight: 600; font-size: 15px; text-align: center; text-decoration: none; }
.btn.primary { background: var(--red); color: #fff; }
.btn.big { min-height: 50px; border-radius: 14px; font-size: 16px; }
.btn.outline { border: 1.5px solid var(--blue); color: var(--blue); }
.btn.ghost { border: 1px solid rgba(255,255,255,.45); color: #fff; min-height: 44px; font-size: 14px; }
.btn.link { color: var(--blue); }
.btn.dashed { border: 2px dashed #9FB3C9; color: var(--blue); min-height: 48px; border-radius: 14px; }
.btn.dark { background: var(--navy); color: #fff; padding: 0 18px; }
.btn.route { min-height: 44px; font-size: 14px; }
.row { display: flex; gap: 8px; }
.row > * { flex: 1; }
.chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.chip { background: rgba(255,255,255,.12); border-radius: 8px; padding: 4px 9px; font-size: 13px; }
.badges { display: flex; flex-wrap: wrap; gap: 6px; }
.badge { font-size: 12px; font-weight: 600; border-radius: 6px; padding: 2px 8px; }
.badge.lg { font-size: 13px; padding: 3px 9px; }
.badge.planned { background: #DCE8F5; color: var(--blue); }
.warn-pill { align-self: flex-start; margin-top: 3px; font-size: 12px; font-weight: 600; color: var(--warn-fg); background: var(--warn-bg); border-radius: 6px; padding: 2px 8px; }
.warn { display: flex; gap: 6px; align-items: flex-start; font-size: 13px; line-height: 1.35; color: var(--warn-fg); background: var(--warn-bg); border-radius: 8px; padding: 5px 8px; }
.warn svg { flex: none; margin-top: 1px; }
.field { width: 100%; border: 1px solid var(--field); border-radius: 10px; font-size: 15px; font-weight: 400; color: var(--ink); background: #fff; }
input.field { height: 46px; padding: 0 12px; }
textarea.field { min-height: 72px; padding: 10px 12px; resize: vertical; background: var(--soft); }
.link-row { min-height: 44px; display: flex; align-items: center; justify-content: space-between; gap: 8px; border-top: 1px solid var(--line2); font-weight: 600; font-size: 14px; text-decoration: none; color: var(--blue); }

/* plan */
.total-box { margin-top: 10px; background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.2); border-radius: 14px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.total-box b { font: 700 24px var(--head); }
.warn-sum { text-align: right; font-size: 13px; color: #D5E2F1; }
.day-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; display: flex; gap: 14px; align-items: center; }
.day-card .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.day-card .title { font-size: 16px; font-weight: 600; line-height: 1.25; }
.day-card > svg { flex: none; color: var(--muted); }
.date-tile { flex: none; width: 52px; height: 58px; border-radius: 12px; background: var(--red); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.date-tile .wd { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .08em; }
.date-tile .dd { font: 700 24px/1 var(--head); }
.kicker { font-size: 12px; font-weight: 600; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; }

/* day */
.route-row { display: flex; gap: 8px; margin-top: 8px; }
.route-row .routes { flex: 1; display: flex; flex-direction: column; gap: 6px; }
.ver-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 3px; }
.ver-card .label { font-size: 12px; font-weight: 700; color: var(--red); text-transform: uppercase; letter-spacing: .08em; }
.ver-card .title { font: 600 18px var(--head); }
.ver-card .meta { font-size: 13px; font-weight: 600; color: var(--blue); }
.big-num { font: 700 20px var(--head); }
.tl { display: flex; flex-direction: column; }
.tl-row { display: grid; grid-template-columns: 48px minmax(0, 1fr); column-gap: 10px; }
.tl-time { font-weight: 600; font-size: 14px; font-variant-numeric: tabular-nums; text-align: right; padding-top: 12px; }
.tl-time.end { padding-top: 2px; color: var(--muted); }
.tl-start { border-left: 3px dashed #9FB3C9; padding: 0 0 14px 12px; font-size: 14px; color: var(--muted); }
.tl-end { padding-left: 15px; font-size: 14px; color: var(--muted); }
.tl-stop { border-left: 3px solid #2D6CB5; padding: 0 0 12px 12px; display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.tl-stop.has-warn { border-left-color: #D9962B; }
.stop-card { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
.has-warn .stop-card { border-color: #E8B25A; }
.stop-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.stop-name { font-weight: 600; font-size: 15px; line-height: 1.3; }
.stop-cost { flex: none; font-weight: 600; font-size: 13px; }
.editor { background: var(--soft); border: 1px solid var(--line); border-radius: 14px; padding: 8px 12px; display: flex; flex-direction: column; gap: 4px; }
.ed-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 44px; }
.stepper { display: flex; align-items: center; gap: 4px; }
.stepper b { width: 56px; text-align: center; font-variant-numeric: tabular-nums; font-size: 14px; }
.step { all: unset; box-sizing: border-box; cursor: pointer; min-width: 44px; height: 44px; border-radius: 10px; background: #fff; border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 13px; }
.step:disabled { opacity: .4; cursor: default; }
.step.danger { background: var(--bad-bg); color: var(--bad-fg); border-color: var(--bad-bg); }
.pill { font-size: 13px; font-weight: 600; color: #fff; background: var(--muted); border-radius: 999px; padding: 5px 12px; }
.pill.on { background: #2D6CB5; }
.ed-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; padding: 2px 0 4px; }

/* activities */
.search { display: flex; align-items: center; gap: 8px; background: #fff; border-radius: 12px; padding: 0 12px; height: 44px; color: var(--muted); }
.search input { all: unset; flex: 1; min-width: 0; height: 44px; color: var(--ink); font-size: 15px; }
.hscroll { display: flex; gap: 8px; overflow-x: auto; margin: 0 -16px; padding: 0 16px 2px; scrollbar-width: none; }
.hscroll::-webkit-scrollbar { display: none; }
.area-chip { all: unset; cursor: pointer; flex: none; height: 44px; padding: 0 14px; border-radius: 999px; background: rgba(255,255,255,.14); color: #fff; font-size: 14px; font-weight: 600; display: flex; align-items: center; }
.area-chip[aria-pressed="true"] { background: var(--red); }
.filter, .choice { all: unset; cursor: pointer; flex: none; height: 44px; padding: 0 12px; border-radius: 10px; border: 1px solid var(--field); background: #fff; color: var(--ink); font-size: 13px; font-weight: 600; display: flex; align-items: center; }
.filter[aria-pressed="true"], .choice[aria-pressed="true"] { background: var(--navy); border-color: var(--navy); color: #fff; }
.list-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; padding: 2px 2px 0; }
.act-card { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 10px; display: flex; gap: 12px; align-items: flex-start; }
.act-card .txt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.act-card .name { font-weight: 600; font-size: 15px; line-height: 1.3; }
.thumb { flex: none; display: flex; align-items: center; justify-content: center; object-fit: cover; }
.thumb.card { width: 68px; height: 68px; border-radius: 12px; }
.thumb.hero { width: 100%; height: 210px; }
.fab { position: absolute; right: 16px; bottom: calc(80px + var(--safe-b)); z-index: 5; min-height: 50px; padding: 0 18px; border-radius: 25px; box-shadow: 0 6px 18px rgba(15,42,74,.3); }

/* activity */
.hero { position: relative; }
.hero .icon-btn { position: absolute; left: 12px; top: calc(12px + var(--safe-t)); margin: 0; background: rgba(255,255,255,.92); color: var(--ink); }
.credit { position: absolute; left: 12px; bottom: 10px; max-width: calc(100% - 24px); font-size: 11px; background: rgba(255,255,255,.92); color: var(--ink); border-radius: 6px; padding: 2px 8px; text-decoration: none; }
.facts { padding: 4px 14px; gap: 0; }
.fact { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 10px; padding: 10px 0; border-top: 1px solid var(--line2); }
.fact:first-child { border-top: 0; }
.fact > span:first-child { font-size: 13px; color: var(--muted); }
.fact > span:last-child { font-size: 14px; }

/* forms */
.form-label { display: flex; flex-direction: column; gap: 6px; font-weight: 600; font-size: 14px; }
.hint { font-weight: 400; font-size: 13px; color: var(--muted); }
.grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.choices { display: flex; flex-wrap: wrap; gap: 6px; }
.error { margin: 0; color: var(--bad-fg); font-weight: 600; font-size: 14px; }

/* checklist and more */
.bar { height: 8px; border-radius: 4px; background: rgba(255,255,255,.2); overflow: hidden; }
.bar > div { height: 8px; border-radius: 4px; background: #fff; }
.check-item { display: flex; gap: 12px; align-items: flex-start; background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; cursor: pointer; min-height: 44px; }
.check-item input { flex: none; width: 22px; height: 22px; margin: 0; accent-color: var(--red); }
.check-item .txt { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.check-item.done .text { color: var(--muted); text-decoration: line-through; }
.add-row { display: flex; gap: 8px; margin-top: 4px; }
.add-row .grow { flex: 1; min-width: 0; }
.set-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 8px 0; }
.set-row .stepper b { width: 110px; }
details.card > summary { cursor: pointer; min-height: 44px; display: flex; align-items: center; }
.credits { margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }

/* bottom bar, sheet, toast */
.tabs { flex: none; height: calc(66px + var(--safe-b)); padding-bottom: var(--safe-b); background: #fff; border-top: 1px solid var(--line); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.tabs button { all: unset; cursor: pointer; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; color: var(--muted); font-size: 12px; font-weight: 500; }
.tabs button[aria-current="page"] { color: var(--red); font-weight: 700; }
.sheet-wrap { position: absolute; inset: 0; z-index: 20; display: flex; flex-direction: column; justify-content: flex-end; }
.sheet-scrim { all: unset; position: absolute; inset: 0; background: rgba(10,22,38,.5); cursor: pointer; }
.sheet { position: relative; background: #fff; border-radius: 22px 22px 0 0; padding: 10px 16px calc(20px + var(--safe-b)); display: flex; flex-direction: column; gap: 8px; max-height: 80%; overflow-y: auto; }
.grip { align-self: center; width: 40px; height: 4px; border-radius: 2px; background: var(--field); }
.sheet-opt { all: unset; box-sizing: border-box; cursor: pointer; width: 100%; min-height: 56px; border: 1px solid var(--line); border-radius: 14px; padding: 8px 14px; display: flex; flex-direction: column; justify-content: center; gap: 2px; }
.sheet-opt .b { font-weight: 600; }
.steps { margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
.toast-slot { position: absolute; left: 12px; right: 12px; bottom: calc(78px + var(--safe-b)); z-index: 30; pointer-events: none; }
.toast { pointer-events: auto; background: var(--navy); color: #fff; border-radius: 14px; padding: 8px 8px 8px 14px; min-height: 52px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 8px 24px rgba(15,42,74,.35); font-size: 14px; }
.toast-btn { all: unset; cursor: pointer; flex: none; height: 44px; padding: 0 12px; border-radius: 10px; background: rgba(255,255,255,.14); font-weight: 600; font-size: 14px; display: flex; align-items: center; }
```

- [ ] **Step 5: Write the parts `Thumb.tsx`, `BottomBar.tsx`, `ToastHost.tsx` and `SheetHost.tsx`**

`src/ui/parts/Thumb.tsx`:
```tsx
import type { Activity } from '../../model/types';
import { Icon, TINT, TYPE_ICON } from '../icons';

export function Thumb({ a, size }: { a: Activity; size: 'card' | 'hero' }) {
  if (a.photo) {
    return <img class={`thumb ${size}`} src={`${import.meta.env.BASE_URL}${a.photo.file}`} alt="" loading="lazy" decoding="async" />;
  }
  const [bg, fg] = TINT[a.type];
  return (
    <span class={`thumb ${size}`} style={{ background: bg, color: fg }}>
      <Icon d={TYPE_ICON[a.type]} size={size === 'hero' ? 76 : 30} stroke={size === 'hero' ? 1.4 : 1.8} />
    </span>
  );
}
```

`src/ui/parts/BottomBar.tsx`:
```tsx
import { go, tab, type Tab } from '../uistate';
import { Icon, P } from '../icons';

const TABS: [Tab, string, string][] = [
  ['plan', 'Plan', P.plan],
  ['acts', 'Activities', P.acts],
  ['check', 'Checklist', P.check],
  ['more', 'More', P.more],
];

export function BottomBar() {
  return (
    <nav class="tabs" aria-label="Main">
      {TABS.map(([id, label, icon]) => (
        <button key={id} aria-current={tab.value === id ? 'page' : undefined} onClick={() => go(id)}>
          <Icon d={icon} />
          {label}
        </button>
      ))}
    </nav>
  );
}
```

`src/ui/parts/ToastHost.tsx`:
```tsx
import { openDay, toast } from '../uistate';

export function ToastHost() {
  const t = toast.value;
  return (
    <div class="toast-slot" role="status" aria-live="polite">
      {t && (
        <div class="toast">
          <span>{t.text}</span>
          {t.day != null && <button class="toast-btn" onClick={() => openDay(t.day!)}>Open Day {t.day}</button>}
        </div>
      )}
    </div>
  );
}
```

`src/ui/parts/SheetHost.tsx`:
```tsx
import { trip } from '../../data';
import { fmt, suggestStart } from '../../model/time';
import { versionsFor } from '../../model/plan';
import { buildKml, kmlDays } from '../../model/kml';
import { lookup, state } from '../../store/store';
import { addToDay, applyVersion } from '../../store/actions';
import { closeSheet, sheet, showToast } from '../uistate';
import { versionMeta } from '../text';
import { saveFile } from '../files';

function AddToSheet({ actId }: { actId: string }) {
  const name = lookup(actId)?.name ?? 'This place';
  return (
    <>
      <h2 class="h2" id="sheet-title">Add to which day?</h2>
      <p class="muted">{name} goes at the end of the day. You can move it after.</p>
      {trip.days.map((d) => (
        <button key={d.n} class="sheet-opt" onClick={() => {
          const t = addToDay(d.n, actId);
          closeSheet();
          showToast(`Added to Day ${d.n} at ${fmt(t)}`, d.n);
        }}>
          <span class="b">Day {d.n} · {d.date}</span>
          <span class="small">{d.title} · would start {fmt(suggestStart(state.value.plans[d.n].stops))}</span>
        </button>
      ))}
    </>
  );
}

function VersionSheet({ n }: { n: number }) {
  return (
    <>
      <h2 class="h2" id="sheet-title">Switch Day {n} to another version</h2>
      <p class="muted">This replaces the day’s stops and times. Notes stay.</p>
      {versionsFor(n, trip.versions, state.value.plans).map((v) => (
        <button key={v.id} class="sheet-opt" onClick={() => {
          applyVersion(n, v);
          closeSheet();
          showToast(`Day ${n} now uses ${v.label}: ${v.title}`);
        }}>
          <span class="b">{v.label} · {v.title}</span>
          <span class="small">{versionMeta(v)}</span>
        </button>
      ))}
    </>
  );
}

function MyMapsSheet() {
  const download = async () => {
    const kml = buildKml('Christmas in the Alps', kmlDays(trip.days, state.value.plans, lookup));
    const r = await saveFile('christmas-alps.kml', kml, 'application/vnd.google-earth.kml+xml');
    closeSheet();
    if (r !== 'cancelled') showToast(r === 'shared' ? 'Map file shared' : 'Map file saved to Downloads');
  };
  return (
    <>
      <h2 class="h2" id="sheet-title">Whole trip to Google My Maps</h2>
      <ol class="steps">
        <li>Download the trip map file below.</li>
        <li>On a computer, open google.com/mymaps and create a new map.</li>
        <li>Click Import and choose the file. Each day comes in with its own colour.</li>
        <li>On your phone: Google Maps → Saved → Maps → Christmas in the Alps.</li>
      </ol>
      <button class="btn primary" onClick={download}>Download christmas-alps.kml</button>
    </>
  );
}

export function SheetHost() {
  const s = sheet.value;
  if (!s) return null;
  return (
    <div class="sheet-wrap">
      <button class="sheet-scrim" aria-label="Close" onClick={closeSheet} />
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div class="grip" />
        {s.kind === 'addto' && <AddToSheet actId={s.actId} />}
        {s.kind === 'versions' && <VersionSheet n={s.n} />}
        {s.kind === 'mymaps' && <MyMapsSheet />}
        <button class="btn link" onClick={closeSheet}>Cancel</button>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Write the stub screens, `App.tsx` and `main.tsx`**

Each stub only shows its heading. Tasks 19–22 replace them.

`src/ui/screens/PlanScreen.tsx`:
```tsx
export function PlanScreen() {
  return <header class="snow tall"><h1 class="h1 big">Christmas in the Alps</h1></header>;
}
```

`src/ui/screens/ActivitiesScreen.tsx`:
```tsx
export function ActivitiesScreen() {
  return <header class="snow"><h1 class="h1">Activities</h1></header>;
}
```

`src/ui/screens/ChecklistScreen.tsx`:
```tsx
export function ChecklistScreen() {
  return <header class="snow"><h1 class="h1">Checklist</h1></header>;
}
```

`src/ui/screens/MoreScreen.tsx`:
```tsx
export function MoreScreen() {
  return <header class="snow"><h1 class="h1">More</h1></header>;
}
```

`src/ui/screens/DayScreen.tsx`:
```tsx
export function DayScreen({ n }: { n: number }) {
  return <header class="snow sub"><h1 class="h1 mid">Day {n}</h1></header>;
}
```

`src/ui/screens/ActivityScreen.tsx`:
```tsx
export function ActivityScreen({ id }: { id: string }) {
  return <header class="snow sub"><h1 class="h1 mid">{id}</h1></header>;
}
```

`src/ui/screens/AddOwnScreen.tsx`:
```tsx
export function AddOwnScreen() {
  return <header class="snow sub"><h1 class="h1 mid">Add your own activity</h1></header>;
}
```

`src/ui/App.tsx`:
```tsx
import { storageProblem } from '../store/store';
import { stack, tab, viewKey } from './uistate';
import { BottomBar } from './parts/BottomBar';
import { SheetHost } from './parts/SheetHost';
import { ToastHost } from './parts/ToastHost';
import { PlanScreen } from './screens/PlanScreen';
import { DayScreen } from './screens/DayScreen';
import { ActivitiesScreen } from './screens/ActivitiesScreen';
import { ActivityScreen } from './screens/ActivityScreen';
import { AddOwnScreen } from './screens/AddOwnScreen';
import { ChecklistScreen } from './screens/ChecklistScreen';
import { MoreScreen } from './screens/MoreScreen';

function Current() {
  const top = stack.value.at(-1);
  if (top?.s === 'day') return <DayScreen n={top.n} />;
  if (top?.s === 'act') return <ActivityScreen id={top.id} />;
  if (top?.s === 'add') return <AddOwnScreen />;
  switch (tab.value) {
    case 'acts': return <ActivitiesScreen />;
    case 'check': return <ChecklistScreen />;
    case 'more': return <MoreScreen />;
    default: return <PlanScreen />;
  }
}

export function App() {
  return (
    <div class="app">
      {storageProblem.value && <div class="banner" role="alert">{storageProblem.value}</div>}
      <main class="screen" key={viewKey(stack.value.at(-1), tab.value)}>
        <Current />
      </main>
      <BottomBar />
      <SheetHost />
      <ToastHost />
    </div>
  );
}
```

`src/main.tsx` (fonts and the service worker come in Task 24):
```tsx
import { render } from 'preact';
import './ui/styles.css';
import { App } from './ui/App';
import { boot } from './store/store';

void boot().then(() => render(<App />, document.getElementById('app')!));
```

Run: `npm run build`
Expected: `tsc` reports no errors, and Vite writes `dist/`.

- [ ] **Step 7: Set up Playwright and write the smoke test**

`playwright.config.ts`:
```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:4173/christmas-alps/',
    browserName: 'chromium',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    locale: 'en-GB',
    timezoneId: 'Europe/Zurich',
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://localhost:4173/christmas-alps/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
```

`tests/e2e/helpers.ts`:
```ts
import { expect, type Page } from '@playwright/test';

export async function tapTab(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name }).click();
}

export async function openDay(page: Page, n: number): Promise<void> {
  await tapTab(page, 'Plan');
  await page.getByRole('button').filter({ hasText: `Day ${n} ·` }).first().click();
  await expect(page.getByText(new RegExp(`^Day ${n} · `))).toBeVisible();
}

export async function useVersion(page: Page, label: string): Promise<void> {
  await page.getByRole('button').filter({ hasText: label }).filter({ hasText: 'Use this' }).click();
}

export const toMin = (s: string | null): number => {
  const m = /(\d\d):(\d\d)/.exec(s ?? '');
  if (!m) throw new Error(`No time in "${s}"`);
  return Number(m[1]) * 60 + Number(m[2]);
};
```

`tests/e2e/smoke.spec.ts`:
```ts
import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('opens on the plan, and every tab works', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
  for (const [name, heading] of [['Activities', 'Activities'], ['Checklist', 'Checklist'], ['More', 'More'], ['Plan', 'Christmas in the Alps']]) {
    await tapTab(page, name);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name })).toHaveAttribute('aria-current', 'page');
  }
});
```

Run: `npx playwright install chromium && npx playwright test tests/e2e/smoke.spec.ts`
Expected: `1 passed`.

- [ ] **Step 8: Commit**

```bash
git add src/ui src/main.tsx playwright.config.ts tests/e2e
git commit -m "feat(ui): app shell, navigation, sheets, toasts and styles"
```

### Task 19: Plan screen

**Model:** Sonnet

**Files:**
- Create: `src/ui/parts/DayCard.tsx`
- Modify: `src/ui/screens/PlanScreen.tsx` (replace the stub)
- Test: `tests/e2e/plan.spec.ts`

**Interfaces:**
- Consumes: `summaries` (Task 18), `dayInfo` (Task 17), `push`, `plural`, `money`, `fmt`, `Icon`, `P`.
- Produces: `DayCard({ s: DaySummary })`.

- [ ] **Step 1: Write the failing test `tests/e2e/plan.spec.ts`**

```ts
import { expect, test } from '@playwright/test';

test('shows the trip header and five unplanned days', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByText('22–26 December 2026 · 7 people · 1 car')).toBeVisible();
  await expect(page.getByText('Tickets per person so far')).toBeVisible();
  await expect(page.getByText('CHF 0', { exact: true })).toBeVisible();
  await expect(page.getByText('No clashes')).toBeVisible();
  for (const n of [1, 2, 3, 4, 5]) {
    await expect(page.getByRole('button').filter({ hasText: `Day ${n} · Not planned yet` })).toBeVisible();
  }
  await expect(page.getByRole('button').filter({ hasText: 'Farm → the Alps → Basel' })).toContainText('3 ready-made versions to start from');
});

test('a day card opens its day', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button').filter({ hasText: 'Day 3 ·' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Day 3|Farm ⇄ Chamonix/ })).toBeVisible();
});
```

Run: `npx playwright test tests/e2e/plan.spec.ts`
Expected: FAIL. The stub has no day cards.

- [ ] **Step 2: Write `src/ui/parts/DayCard.tsx`**

```tsx
import type { DaySummary } from '../../model/day';
import { fmt } from '../../model/time';
import { money } from '../../model/costs';
import { dayInfo } from '../../data';
import { push } from '../uistate';
import { plural } from '../text';
import { Icon, P } from '../icons';

export function DayCard({ s }: { s: DaySummary }) {
  const d = dayInfo(s.n);
  const has = s.stops.length > 0;
  return (
    <button class="tap day-card" onClick={() => push({ s: 'day', n: s.n })}>
      <span class="date-tile"><span class="wd">{d.wd}</span><span class="dd">{d.dd}</span></span>
      <span class="txt">
        <span class="kicker">Day {s.n} · {s.version}</span>
        <span class="title">{d.title}</span>
        <span class="small">{has ? s.versionTitle : '3 ready-made versions to start from'}</span>
        <span class="small">
          {has ? `${plural(s.stops.length, 'stop')} · ${fmt(s.leave)}–${fmt(s.back)} · CHF ${money(s.total)} per person` : 'Not planned yet'}
        </span>
        {s.warnCount > 0 && <span class="warn-pill">{plural(s.warnCount, 'warning')}</span>}
      </span>
      <Icon d={P.chev} size={20} />
    </button>
  );
}
```

- [ ] **Step 3: Replace `src/ui/screens/PlanScreen.tsx`**

```tsx
import { money } from '../../model/costs';
import { summaries } from '../ctx';
import { plural } from '../text';
import { DayCard } from '../parts/DayCard';

export function PlanScreen() {
  const sums = summaries.value;
  const total = sums.reduce((x, s) => x + s.total, 0);
  const warns = sums.reduce((x, s) => x + s.warnCount, 0);
  return (
    <>
      <header class="snow tall">
        <span class="eyebrow">22–26 December 2026 · 7 people · 1 car</span>
        <h1 class="h1 big">Christmas in the Alps</h1>
        <p class="lead">Farm flat in Waltrigen for 4 nights, car back in Basel on the 27th</p>
        <div class="total-box">
          <div class="col"><span class="small-light">Tickets per person so far</span><b>CHF {money(total)}</b></div>
          <span class="warn-sum">{warns ? `${plural(warns, 'warning')} to check` : 'No clashes'}</span>
        </div>
      </header>
      <div class="body">
        <h2 class="h2">Your five days</h2>
        {sums.map((s) => <DayCard key={s.n} s={s} />)}
        <p class="small m0">Tap a day to plan it. Start from one of your ready-made versions or add activities one by one.</p>
      </div>
    </>
  );
}
```

- [ ] **Step 4: Run the tests to make sure they pass**

Run: `npx playwright test tests/e2e/plan.spec.ts tests/e2e/smoke.spec.ts`
Expected: `3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/parts/DayCard.tsx src/ui/screens/PlanScreen.tsx tests/e2e/plan.spec.ts
git commit -m "feat(ui): plan screen with day cards and trip total"
```

### Task 20: Day screen and stop editor

**Model:** Sonnet

**Files:**
- Create: `src/ui/parts/StopRow.tsx`
- Modify: `src/ui/screens/DayScreen.tsx` (replace the stub)
- Test: `tests/e2e/day.spec.ts`

**Interfaces:**
- Consumes:
  - Data and summaries: `summaries`, `dayInfo`, `trip`.
  - Model: `versionsFor`, `findVersion`, `noPassText`, `money`, `fmt`.
  - Actions: `applyVersion`, `changeStop`, `moveStopAt`, `removeStopUid`, `setNote`.
  - Navigation and text: `back`, `push`, `openSheet`, `openActivities`, `showToast`, `expanded`, `versionMeta`, `eurText`.
- Produces: `StopRow({ n, v: StopView, i, count })`.

- [ ] **Step 1: Write the failing test `tests/e2e/day.spec.ts`**

```ts
import { expect, test } from '@playwright/test';
import { openDay, toMin, useVersion } from './helpers';

test('copy a version in, edit a stop, and keep it after a reload', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 2);
  await expect(page.getByRole('heading', { level: 2, name: 'Start from a ready-made version' })).toBeVisible();
  await useVersion(page, 'Version 1');
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Version 1$/)).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Day 2 now uses Version 1');

  const route = page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first();
  await expect(route).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/dir\/\?api=1&travelmode=driving&origin=Waltrigen/);

  const leaveBefore = toMin(await page.getByText(/^Leave \d\d:\d\d$/).textContent());
  await page.locator('.stop-card').first().click();
  await page.getByRole('button', { name: '15 minutes earlier' }).click();
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Version 1, edited$/)).toBeVisible();
  expect(toMin(await page.getByText(/^Leave \d\d:\d\d$/).textContent())).toBe(leaveBefore - 15);

  await page.getByLabel('Day notes').fill('Park at the valley station');
  await page.reload();
  await expect(page.getByRole('button').filter({ hasText: 'Day 2 · Version 1, edited' })).toBeVisible();
  await openDay(page, 2);
  await expect(page.getByLabel('Day notes')).toHaveValue('Park at the valley station');
});

test('Day 5 offers the options that go with the Day 4 version', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 4);
  await useVersion(page, 'Version 2');
  await openDay(page, 5);
  await expect(page.getByText('These 3 options go with Day 4 Version 2.')).toBeVisible();
  await expect(page.getByRole('button').filter({ hasText: 'Use this' })).toHaveCount(3);
  await expect(page.getByRole('button').filter({ hasText: 'Option 1' })).toBeVisible();
});

test('the Versions sheet switches version, and back closes things', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 3);
  await useVersion(page, 'Version 1');
  await page.getByRole('button', { name: 'Versions' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Versions' }).click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Version 2 ·' }).click();
  await expect(page.getByText(/^Day 3 · Thu 24 Dec · Version 2$/)).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
});

test('removing every stop empties the day', async ({ page }) => {
  await page.goto('./');
  await openDay(page, 1);
  await useVersion(page, 'Version 3');
  while (await page.locator('.stop-card').count()) {
    await page.locator('.stop-card').first().click();
    await page.getByRole('button', { name: 'Remove' }).click();
  }
  await expect(page.getByText(/^Day 1 · Tue 22 Dec · Not planned yet$/)).toBeVisible();
});
```

Run: `npx playwright test tests/e2e/day.spec.ts`
Expected: FAIL. The stub screen has no versions.

- [ ] **Step 2: Write `src/ui/parts/StopRow.tsx`**

```tsx
import type { StopView } from '../../model/day';
import { changeStop, moveStopAt, removeStopUid } from '../../store/actions';
import { expanded, push, showToast } from '../uistate';
import { Icon, P } from '../icons';

export function StopRow({ n, v, i, count }: { n: number; v: StopView; i: number; count: number }) {
  const open = expanded.value === v.uid;
  return (
    <div class="tl-row">
      <span class="tl-time">{v.time}</span>
      <div class={`tl-stop${v.warns.length ? ' has-warn' : ''}`}>
        {v.walkNote && <span class="small">Walk from the previous stop</span>}
        <button class="tap stop-card" aria-expanded={open} onClick={() => { expanded.value = open ? null : v.uid; }}>
          <span class="stop-head"><span class="stop-name">{v.name}</span><span class="stop-cost">{v.cost}</span></span>
          <span class="small">{v.meta}</span>
          {v.warns.map((w) => <span key={w} class="warn"><Icon d={P.warn} size={15} stroke={2.2} />{w}</span>)}
        </button>
        {open && (
          <div class="editor">
            <div class="ed-row">
              <span class="muted">Start</span>
              <div class="stepper">
                <button class="step" aria-label="15 minutes earlier" onClick={() => changeStop(n, v.uid, 'earlier')}>−15</button>
                <b>{v.time}</b>
                <button class="step" aria-label="15 minutes later" onClick={() => changeStop(n, v.uid, 'later')}>+15</button>
              </div>
            </div>
            <div class="ed-row">
              <span class="muted">Time there</span>
              <div class="stepper">
                <button class="step" aria-label="15 minutes shorter" disabled={v.dur <= 15} onClick={() => changeStop(n, v.uid, 'shorter')}>−15</button>
                <b>{v.durText}</b>
                <button class="step" aria-label="15 minutes longer" disabled={v.dur >= 720} onClick={() => changeStop(n, v.uid, 'longer')}>+15</button>
              </div>
            </div>
            {i > 0 && (
              <button class="tap ed-row" onClick={() => changeStop(n, v.uid, 'walk')}>
                <span class="muted">Get there by</span>
                <span class={`pill${v.walking ? ' on' : ''}`}>{v.walking ? 'Walking' : 'Driving'}</span>
              </button>
            )}
            <div class="ed-grid">
              <button class="step" disabled={i === 0} onClick={() => moveStopAt(n, i, -1)}>Move up</button>
              <button class="step" disabled={i === count - 1} onClick={() => moveStopAt(n, i, 1)}>Down</button>
              <button class="step" disabled={!v.known} onClick={() => push({ s: 'act', id: v.act })}>Details</button>
              <button class="step danger" onClick={() => {
                removeStopUid(n, v.uid);
                expanded.value = null;
                showToast(`Removed ${v.name}`);
              }}>Remove</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Replace `src/ui/screens/DayScreen.tsx`**

```tsx
import { dayInfo, trip } from '../../data';
import { fmt } from '../../model/time';
import { money, noPassText } from '../../model/costs';
import { findVersion, versionsFor } from '../../model/plan';
import { state } from '../../store/store';
import { applyVersion, setNote } from '../../store/actions';
import { summaries } from '../ctx';
import { back, openActivities, openSheet, showToast } from '../uistate';
import { eurText, versionMeta } from '../text';
import { Icon, P } from '../icons';
import { StopRow } from '../parts/StopRow';

function versionNote(n: number): string {
  if (n !== 5) return 'Copied in with all their times. You can change everything afterwards.';
  const d4 = findVersion(trip.versions, 4, state.value.plans[4].tpl);
  return d4
    ? `These 3 options go with Day 4 ${d4.label}.`
    : 'Day 4 has no version yet, so these are the 3 options that go with Day 4 Version 1.';
}

export function DayScreen({ n }: { n: number }) {
  const d = dayInfo(n);
  const s = summaries.value[n - 1];
  const has = s.stops.length > 0;
  const { eur, details, notes } = state.value;
  return (
    <>
      <header class="snow sub">
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
        <span class="eyebrow">Day {n} · {d.date} · {s.version}</span>
        <h1 class="h1 mid">{d.title}</h1>
        <span class="lead">{s.versionTitle}</span>
        <div class="chips">
          <span class="chip">Leave {fmt(s.leave)}</span>
          <span class="chip">Back {fmt(s.back)}</span>
          <span class="chip">Sunset {fmt(d.sunset)}</span>
        </div>
        {has && (
          <div class="route-row">
            <div class="routes">
              {s.routes.map((r) => (
                <a key={r.url} class="btn primary route" href={r.url} target="_blank" rel="noopener">
                  <Icon d={P.pin} size={18} />{r.label}
                </a>
              ))}
            </div>
            <button class="btn ghost" onClick={() => openSheet({ kind: 'versions', n })}>Versions</button>
          </div>
        )}
      </header>
      <div class="body wide">
        {!has && (
          <div class="col gap10">
            <h2 class="h2">Start from a ready-made version</h2>
            <p class="muted">{versionNote(n)}</p>
            {versionsFor(n, trip.versions, state.value.plans).map((v) => (
              <button key={v.id} class="tap ver-card" onClick={() => {
                applyVersion(n, v);
                showToast(`Day ${n} now uses ${v.label}: ${v.title}`);
              }}>
                <span class="label">{v.label}</span>
                <span class="title">{v.title}</span>
                <span class="muted">{v.desc}</span>
                <span class="meta">{versionMeta(v)} · Use this</span>
              </button>
            ))}
          </div>
        )}
        {has && (
          <div class="tl">
            <div class="tl-row"><span class="tl-time end">{fmt(s.leave)}</span><span class="tl-start">Leave {d.from}</span></div>
            {s.stops.map((v, i) => <StopRow key={v.uid} n={n} v={v} i={i} count={s.stops.length} />)}
            <div class="tl-row"><span class="tl-time end">{fmt(s.back)}</span><span class="tl-end">Arrive {d.to}</span></div>
          </div>
        )}
        {s.dayWarns.map((w) => <span key={w} class="warn"><Icon d={P.warn} size={15} stroke={2.2} />{w}</span>)}
        <button class="btn dashed" onClick={() => openActivities(d.area)}><Icon d={P.plus} size={18} stroke={2.4} />Add activity</button>
        {has && (
          <div class="card gap4">
            <div class="spread"><h3 class="h3">Cost per person</h3><b class="big-num">CHF {money(s.total)}</b></div>
            <p class="small m0">Tickets only, no parking or fuel. Euro prices at {eurText(eur)}.</p>
            {s.noPass > 0 && <p class="small m0 warn-text">{noPassText(s.noPass, details.noPassName)}</p>}
          </div>
        )}
        <div class="card">
          <label for={`note-${n}`} class="h3">Day notes</label>
          <textarea id={`note-${n}`} class="field" value={notes[n]} placeholder="Parking, who drives, anything to remember…"
            onInput={(e) => setNote(n, e.currentTarget.value)} />
        </div>
        <div class="card gap4">
          <h3 class="h3">Check this morning</h3>
          {d.checks.map((c) => (
            <a key={c.url} class="link-row" href={c.url} target="_blank" rel="noopener">{c.label}<Icon d={P.ext} size={16} /></a>
          ))}
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 4: Run the tests to make sure they pass**

Run: `npx playwright test tests/e2e/day.spec.ts`
Expected: `4 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/parts/StopRow.tsx src/ui/screens/DayScreen.tsx tests/e2e/day.spec.ts
git commit -m "feat(ui): day screen with versions, timeline, stop editor and route links"
```

### Task 21: Activities, activity detail and Add your own

**Model:** Sonnet

**Files:**
- Create: `src/ui/parts/ActivityCard.tsx`
- Modify: `src/ui/screens/ActivitiesScreen.tsx`, `src/ui/screens/ActivityScreen.tsx`, `src/ui/screens/AddOwnScreen.tsx` (replace the stubs)
- Test: `tests/e2e/activities.spec.ts`

**Interfaces:**
- Consumes:
  - Model: `filterActs`, `statusText`, `plannedText`, `blankForm`, `OwnForm`, `Filter`, `actMapsUrl`.
  - Data and store: `areaById`, `trip`, `lookup`, `saveOwn`.
  - UI: `allActs`, `planned`, `area`, `filter`, `search`, `push`, `back`, `replaceTop`, `openSheet`, `showToast`, `Thumb`, `BADGE`.
- Produces: `ActivityCard({ a })`.

- [ ] **Step 1: Write the failing test `tests/e2e/activities.spec.ts`**

```ts
import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('find a place, add it to a day, and see it planned', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  await page.getByRole('searchbox').fill('Lion');
  const card = page.locator('.act-card').first();
  const name = (await card.locator('.name').textContent())!;
  await card.click();
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
  await page.getByRole('button', { name: 'Add to a day' }).click();
  await page.getByRole('dialog').getByRole('button').filter({ hasText: 'Day 2 · Wed 23 Dec' }).click();
  await expect(page.getByRole('status')).toContainText('Added to Day 2 at 10:00');
  await expect(page.getByText('In Day 2', { exact: true })).toBeVisible();
  await page.getByRole('status').getByRole('button', { name: 'Open Day 2' }).click();
  await expect(page.locator('.stop-card').filter({ hasText: name })).toBeVisible();
  await expect(page.getByText(/^Day 2 · Wed 23 Dec · Your own plan$/)).toBeVisible();
});

test('area chips and filters narrow the list', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  const areas = page.getByRole('group', { name: 'Areas' });
  await areas.getByRole('button', { name: 'Lucerne', exact: true }).click();
  await expect(areas.getByRole('button', { name: 'Lucerne', exact: true })).toHaveAttribute('aria-pressed', 'true');
  const count = async () => Number((await page.getByText(/^\d+ places?$/).textContent())!.split(' ')[0]);
  const all = await count();
  await page.getByRole('group', { name: 'Filters' }).getByRole('button', { name: 'Free' }).click();
  expect(await count()).toBeLessThan(all);
  await expect(page.locator('.act-card').filter({ hasText: /^.*Closed on/ })).toHaveCount(0);
});

test('add your own activity with a Maps link', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Activities');
  await page.getByRole('button', { name: 'Add your own' }).click();
  await page.getByRole('button', { name: 'Save activity' }).click();
  await expect(page.getByRole('alert')).toHaveText('Give it a name first.');
  await page.getByLabel('Name').fill('Fondue evening');
  await page.getByRole('group', { name: 'Area' }).getByRole('button', { name: 'Grindelwald', exact: true }).click();
  await page.getByLabel('Price per person, CHF').fill('32.50');
  const link = 'https://www.google.com/maps/place/Fondue/@46.62,8.03,15z';
  await page.getByLabel('Google Maps link').fill(link);
  await page.getByRole('button', { name: 'Save activity' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Fondue evening' })).toBeVisible();
  await expect(page.getByText('Added by you')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Open in Google Maps' })).toHaveAttribute('href', link);
  await expect(page.getByRole('status')).toContainText('Saved in Grindelwald');
});
```

Run: `npx playwright test tests/e2e/activities.spec.ts`
Expected: FAIL. The stubs have no list.

- [ ] **Step 2: Write `src/ui/parts/ActivityCard.tsx`**

```tsx
import type { Activity } from '../../model/types';
import { plannedText, statusText } from '../../model/activities';
import { areaById } from '../../data';
import { planned } from '../ctx';
import { push } from '../uistate';
import { BADGE } from '../icons';
import { Thumb } from './Thumb';

export function ActivityCard({ a }: { a: Activity }) {
  const days = planned.value.get(a.id);
  const [bg, fg] = BADGE[a.status];
  return (
    <button class="tap act-card" onClick={() => push({ s: 'act', id: a.id })}>
      <Thumb a={a} size="card" />
      <span class="txt">
        <span class="name">{a.name}</span>
        <span class="small">{a.price}{a.est ? ' (check)' : ''} · {a.durText}</span>
        {a.hours && <span class="small">{a.hours}</span>}
        <span class="badges">
          <span class="badge" style={{ background: bg, color: fg }}>{statusText(a, areaById(a.area))}</span>
          {days && <span class="badge planned">{plannedText(days)}</span>}
        </span>
      </span>
    </button>
  );
}
```

- [ ] **Step 3: Replace `src/ui/screens/ActivitiesScreen.tsx`**

```tsx
import { filterActs, type Filter } from '../../model/activities';
import { areaById, trip } from '../../data';
import { allActs, planned } from '../ctx';
import { area, filter, push, search } from '../uistate';
import { plural } from '../text';
import { Icon, P } from '../icons';
import { ActivityCard } from '../parts/ActivityCard';

const FILTERS: [Filter, string][] = [['all', 'All'], ['free', 'Free'], ['open', 'Open on the day'], ['notplanned', 'Not planned yet']];

export function ActivitiesScreen() {
  const q = search.value.trim();
  const list = filterActs(allActs.value, { area: area.value, filter: filter.value, search: search.value }, planned.value);
  return (
    <>
      <header class="snow">
        <h1 class="h1">Activities</h1>
        <label class="search">
          <Icon d={P.search} size={18} stroke={2.2} />
          <span class="vh">Search activities</span>
          <input type="search" value={search.value} placeholder="Search all places" onInput={(e) => { search.value = e.currentTarget.value; }} />
        </label>
        <div class="hscroll" role="group" aria-label="Areas">
          {trip.areas.map((a) => (
            <button key={a.id} class="area-chip" aria-pressed={a.id === area.value && !q} onClick={() => { area.value = a.id; search.value = ''; }}>
              {a.name}
            </button>
          ))}
        </div>
      </header>
      <div class="body pad-fab">
        <div class="hscroll" role="group" aria-label="Filters">
          {FILTERS.map(([id, label]) => (
            <button key={id} class="filter" aria-pressed={filter.value === id} onClick={() => { filter.value = id; }}>{label}</button>
          ))}
        </div>
        <div class="list-head">
          <span class="b14">{q ? `Results for “${q}”` : areaById(area.value)?.when}</span>
          <span class="small">{plural(list.length, 'place')}</span>
        </div>
        {list.map((a) => <ActivityCard key={a.id} a={a} />)}
        {!list.length && <p class="muted">Nothing matches. Try another filter or area.</p>}
      </div>
      <button class="btn primary fab" onClick={() => push({ s: 'add' })}><Icon d={P.plus} size={18} stroke={2.4} />Add your own</button>
    </>
  );
}
```

- [ ] **Step 4: Replace `src/ui/screens/ActivityScreen.tsx`**

```tsx
import { plannedText, statusText } from '../../model/activities';
import { actMapsUrl } from '../../model/maps';
import { areaById } from '../../data';
import { lookup } from '../../store/store';
import { planned } from '../ctx';
import { back, openSheet } from '../uistate';
import { BADGE, Icon, P } from '../icons';
import { Thumb } from '../parts/Thumb';

export function ActivityScreen({ id }: { id: string }) {
  const a = lookup(id);
  if (!a) {
    return (
      <>
        <header class="snow sub">
          <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
          <h1 class="h1 mid">Unknown place</h1>
        </header>
        <div class="body"><p class="muted">This place is no longer in the app’s data. You can remove it from your day.</p></div>
      </>
    );
  }
  const ar = areaById(a.area);
  const days = planned.value.get(a.id);
  const [bg, fg] = BADGE[a.status];
  return (
    <>
      <div class="hero">
        <Thumb a={a} size="hero" />
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} size={22} stroke={2.2} /></button>
        {a.photo && (
          <a class="credit" href={a.photo.page} target="_blank" rel="noopener">Photo: {a.photo.author} · {a.photo.licence}</a>
        )}
      </div>
      <div class="body">
        <span class="kicker">{ar?.name} · {ar?.when}</span>
        <h1 class="h1 mid">{a.name}</h1>
        <div class="badges">
          <span class="badge lg" style={{ background: bg, color: fg }}>{statusText(a, ar)}</span>
          {days && <span class="badge lg planned">{plannedText(days)}</span>}
        </div>
        <p class="desc">{a.desc}</p>
        <div class="card facts">
          <div class="fact"><span>Price</span><span class="b14">{a.price}{a.est ? ' (check)' : ''}</span></div>
          {a.student && <div class="fact"><span>Students</span><span>{a.student}</span></div>}
          <div class="fact"><span>Time needed</span><span>{a.durText}</span></div>
          <div class="fact"><span>Hours</span><span>{a.hours}</span></div>
          {a.note && <div class="fact"><span>Note</span><span>{a.note}</span></div>}
        </div>
        <button class="btn primary big" onClick={() => openSheet({ kind: 'addto', actId: a.id })}>
          <Icon d={P.plus} size={18} stroke={2.4} />Add to a day
        </button>
        <div class="row">
          <a class="btn outline" href={actMapsUrl(a)} target="_blank" rel="noopener">Open in Google Maps</a>
          {a.book && <a class="btn outline" href={a.book} target="_blank" rel="noopener">Book or official page</a>}
        </div>
        {a.src && <a class="small" href={a.src} target="_blank" rel="noopener">Where this information comes from</a>}
      </div>
    </>
  );
}
```

- [ ] **Step 5: Replace `src/ui/screens/AddOwnScreen.tsx`**

```tsx
import { useState } from 'preact/hooks';
import { blankForm, type OwnForm } from '../../model/activities';
import { areaById, trip } from '../../data';
import { saveOwn } from '../../store/actions';
import { area, back, filter, replaceTop, search, showToast } from '../uistate';
import { Icon, P } from '../icons';

export function AddOwnScreen() {
  const [form, setForm] = useState<OwnForm>(() => blankForm(area.value));
  const [err, setErr] = useState('');
  const set = (k: keyof OwnForm) => (e: Event) => {
    setForm({ ...form, [k]: (e.currentTarget as HTMLInputElement).value });
    setErr('');
  };
  const save = () => {
    const r = saveOwn(form);
    if (typeof r === 'string') {
      setErr(r);
      return;
    }
    area.value = r.area;
    search.value = '';
    filter.value = 'all';
    replaceTop({ s: 'act', id: r.id });
    showToast(`Saved in ${areaById(r.area)?.name ?? 'your list'}`);
  };
  return (
    <>
      <header class="snow sub">
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
        <h1 class="h1 mid">Add your own activity</h1>
        <span class="lead">For anything that isn’t in the list yet</span>
      </header>
      <div class="body wide">
        <label class="form-label">Name
          <input class="field" value={form.name} placeholder="e.g. Fondue at Chalet du Lac" onInput={set('name')} />
        </label>
        <div class="form-label">
          <span id="own-area">Area</span>
          <div class="choices" role="group" aria-labelledby="own-area">
            {trip.areas.map((a) => (
              <button key={a.id} class="choice" aria-pressed={form.area === a.id} onClick={() => setForm({ ...form, area: a.id })}>{a.name}</button>
            ))}
          </div>
        </div>
        <div class="grid2">
          <label class="form-label">Price per person, CHF
            <input class="field" inputMode="decimal" value={form.price} placeholder="Empty if free" onInput={set('price')} />
          </label>
          <label class="form-label">Time there, min
            <input class="field" inputMode="numeric" value={form.dur} onInput={set('dur')} />
          </label>
        </div>
        <label class="form-label">Google Maps link
          <input class="field" type="url" value={form.link} placeholder="Paste from Share → Copy link" onInput={set('link')} />
          <span class="hint">In Google Maps, open the place, tap Share, then Copy link.</span>
        </label>
        <label class="form-label">Notes
          <textarea class="field" value={form.note} placeholder="Hours, booking, anything useful" onInput={set('note')} />
        </label>
        {err && <p class="error" role="alert">{err}</p>}
        <button class="btn primary big" onClick={save}>Save activity</button>
      </div>
    </>
  );
}
```

- [ ] **Step 6: Run the tests to make sure they pass**

Run: `npx playwright test tests/e2e/activities.spec.ts`
Expected: `3 passed`.

- [ ] **Step 7: Commit**

```bash
git add src/ui/parts/ActivityCard.tsx src/ui/screens/ActivitiesScreen.tsx src/ui/screens/ActivityScreen.tsx src/ui/screens/AddOwnScreen.tsx tests/e2e/activities.spec.ts
git commit -m "feat(ui): activities list, detail, add to day and own activities"
```

### Task 22: Checklist and More

**Model:** Sonnet

**Files:**
- Modify: `src/ui/screens/ChecklistScreen.tsx`, `src/ui/screens/MoreScreen.tsx` (replace the stubs)
- Test: `tests/e2e/checklist-more.spec.ts`

**Interfaces:**
- Consumes:
  - Store and actions: `toggleCheck`, `addCheck`, `changeEur`, `setDetails`, `replaceAll`, `initialState`.
  - Model: `toBackup`, `parseBackup`.
  - UI: `saveFile`, `pickTextFile`, `openSheet`, `showToast`, `eurText`.

- [ ] **Step 1: Write the failing test `tests/e2e/checklist-more.spec.ts`**

In this test, the phone's share sheet is turned off, so files always download and Playwright can catch them.

```ts
import { readFileSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { openDay, tapTab, useVersion } from './helpers';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'canShare', { value: undefined, configurable: true });
  });
});

test('tick and add checklist items, kept after a reload', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'Checklist');
  await expect(page.getByText('0 of 17 done')).toBeVisible();
  await page.getByRole('checkbox').first().check();
  await expect(page.getByText('1 of 17 done')).toBeVisible();
  await page.getByLabel('New task').fill('Buy snow chains');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(page.getByText('1 of 18 done')).toBeVisible();
  await page.reload();
  await tapTab(page, 'Checklist');
  await expect(page.getByText('1 of 18 done')).toBeVisible();
  await expect(page.getByText('Buy snow chains')).toBeVisible();
});

test('euro rate and the farm address change the app', async ({ page }) => {
  await page.goto('./');
  await tapTab(page, 'More');
  await page.getByRole('button', { name: 'Higher rate' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  await page.getByLabel('Farm address').fill('Example Lane 1, 3463 Häusernmoos');
  await openDay(page, 2);
  await useVersion(page, 'Version 1');
  await expect(page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first())
    .toHaveAttribute('href', /origin=Example%20Lane%201%2C%203463%20H%C3%A4usernmoos/);
});

test('back up, restore, and refuse a bad file', async ({ page }, info) => {
  await page.goto('./');
  await tapTab(page, 'More');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Back up' }).click()]);
  expect(dl.suggestedFilename()).toBe('trip-backup.json');
  const saved = info.outputPath('trip-backup.json');
  await dl.saveAs(saved);
  expect(JSON.parse(readFileSync(saved, 'utf8'))).toMatchObject({ app: 'christmas-alps', schema: 1 });

  await page.getByRole('button', { name: 'Higher rate' }).click();
  await expect(page.getByText('€1 = CHF 0.95')).toBeVisible();
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore' }).click()]);
  await chooser.setFiles(saved);
  await expect(page.getByRole('status')).toContainText('Backup restored');
  await expect(page.getByText('€1 = CHF 0.94')).toBeVisible();

  const bad = info.outputPath('bad.json');
  writeFileSync(bad, '{"app":"other"}');
  const [chooser2] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Restore' }).click()]);
  await chooser2.setFiles(bad);
  await expect(page.getByRole('status')).toContainText('Nothing changed. This file isn’t a Christmas Alps backup.');
});

test('exports the trip for My Maps', async ({ page }, info) => {
  await page.goto('./');
  await openDay(page, 1);
  await useVersion(page, 'Version 1');
  await tapTab(page, 'More');
  await page.getByRole('button', { name: 'Export whole trip for My Maps' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download christmas-alps.kml' }).click()]);
  expect(dl.suggestedFilename()).toBe('christmas-alps.kml');
  const file = info.outputPath('trip.kml');
  await dl.saveAs(file);
  const kml = readFileSync(file, 'utf8');
  expect(kml.match(/<Folder>/g)).toHaveLength(5);
  expect(kml).toContain('<Folder><name>Day 1 · Tue 22 Dec · Basel → the farm</name><Placemark>');
});
```

Run: `npx playwright test tests/e2e/checklist-more.spec.ts`
Expected: FAIL. The stubs have no controls.

- [ ] **Step 2: Replace `src/ui/screens/ChecklistScreen.tsx`**

```tsx
import { useState } from 'preact/hooks';
import { state } from '../../store/store';
import { addCheck, toggleCheck } from '../../store/actions';

export function ChecklistScreen() {
  const [text, setText] = useState('');
  const checks = state.value.checks;
  const done = checks.filter((c) => c.done).length;
  const pct = Math.round((done * 100) / Math.max(1, checks.length));
  const add = (e: Event) => {
    e.preventDefault();
    if (addCheck(text)) setText('');
  };
  return (
    <>
      <header class="snow">
        <h1 class="h1">Checklist</h1>
        <span class="lead">{done} of {checks.length} done</span>
        <div class="bar" role="progressbar" aria-label="Done" aria-valuemin={0} aria-valuemax={checks.length} aria-valuenow={done}>
          <div style={{ width: `${pct}%` }} />
        </div>
      </header>
      <div class="body gap8">
        {checks.map((c) => (
          <label key={c.id} class={`check-item${c.done ? ' done' : ''}`}>
            <input type="checkbox" checked={c.done} onChange={() => toggleCheck(c.id)} />
            <span class="txt"><span class="text">{c.text}</span><span class="tiny m0">{c.when}</span></span>
          </label>
        ))}
        <form class="add-row" onSubmit={add}>
          <label class="grow">
            <span class="vh">New task</span>
            <input class="field" value={text} placeholder="Add a task" onInput={(e) => setText(e.currentTarget.value)} />
          </label>
          <button class="btn dark" type="submit">Add</button>
        </form>
      </div>
    </>
  );
}
```

- [ ] **Step 3: Replace `src/ui/screens/MoreScreen.tsx`**

```tsx
import { trip } from '../../data';
import { parseBackup, toBackup } from '../../model/backup';
import { initialState, state } from '../../store/store';
import { changeEur, replaceAll, setDetails } from '../../store/actions';
import { openSheet, showToast } from '../uistate';
import { pickTextFile, saveFile } from '../files';
import { eurText } from '../text';

export function MoreScreen() {
  const s = state.value;
  const credits = trip.acts.filter((a) => a.photo);
  const backup = async () => {
    const r = await saveFile('trip-backup.json', toBackup(state.value), 'application/json');
    if (r !== 'cancelled') showToast(r === 'shared' ? 'Backup shared' : 'Backup saved to Downloads');
  };
  const restore = async () => {
    const text = await pickTextFile('.json,application/json');
    if (text == null) return;
    const r = parseBackup(text, initialState());
    if (!r.ok) {
      showToast(`Nothing changed. ${r.error}`, undefined, 7000);
      return;
    }
    replaceAll(r.state);
    showToast('Backup restored');
  };
  return (
    <>
      <header class="snow"><h1 class="h1">More</h1></header>
      <div class="body">
        <section class="card">
          <h2 class="h3">Google Maps</h2>
          <p class="muted">Put the whole trip, every day with its own colour, into Google My Maps. It then shows in the Maps app under Saved → Maps.</p>
          <button class="btn primary" onClick={() => openSheet({ kind: 'mymaps' })}>Export whole trip for My Maps</button>
        </section>
        <section class="card">
          <h2 class="h3">Trip details</h2>
          <p class="muted">Kept only on this phone and in your backup file.</p>
          <label class="form-label">Farm address
            <input class="field" autocomplete="off" value={s.details.farmAddress} placeholder="Street and number, from the host"
              onInput={(e) => setDetails({ farmAddress: e.currentTarget.value })} />
            <span class="hint">Every route uses it once it’s filled in.</span>
          </label>
          <label class="form-label">Name of the person without the Mont Blanc pass
            <input class="field" autocomplete="off" value={s.details.noPassName}
              onInput={(e) => setDetails({ noPassName: e.currentTarget.value })} />
          </label>
          <label class="form-label">Booking notes
            <textarea class="field" value={s.details.bookingNotes} onInput={(e) => setDetails({ bookingNotes: e.currentTarget.value })} />
          </label>
        </section>
        <section class="card">
          <h2 class="h3">Your data</h2>
          <p class="muted">Your plan is saved only on this phone. Keep a backup file in case Chrome’s data is cleared.</p>
          <div class="row">
            <button class="btn outline" onClick={backup}>Back up</button>
            <button class="btn outline" onClick={restore}>Restore</button>
          </div>
        </section>
        <section class="card">
          <div class="set-row">
            <span>Euro rate</span>
            <div class="stepper">
              <button class="step" aria-label="Lower rate" disabled={s.eur <= 0.5} onClick={() => changeEur(-0.01)}>−</button>
              <b>{eurText(s.eur)}</b>
              <button class="step" aria-label="Higher rate" disabled={s.eur >= 1.5} onClick={() => changeEur(0.01)}>+</button>
            </div>
          </div>
        </section>
        <details class="card">
          <summary class="h3">Photo credits ({credits.length})</summary>
          <ul class="credits">
            {credits.map((a) => (
              <li key={a.id}><a href={a.photo!.page} target="_blank" rel="noopener">{a.name}</a>: {a.photo!.author}, {a.photo!.licence}</li>
            ))}
          </ul>
        </details>
        <p class="tiny">Works offline once installed. Prices and hours from your trip guide, checked {trip.checkedOn}.</p>
      </div>
    </>
  );
}
```

- [ ] **Step 4: Run every test**

Run: `npx playwright test && npm test`
Expected: every Playwright test and every Vitest test passes.

- [ ] **Step 5: Commit**

```bash
git add src/ui/screens/ChecklistScreen.tsx src/ui/screens/MoreScreen.tsx tests/e2e/checklist-more.spec.ts
git commit -m "feat(ui): checklist, trip details, backup/restore, euro rate, My Maps export"
```

**Milestone 2 check:** open `npm run dev` at 390×844 in Chrome DevTools. Plan a day, edit a stop, open its route link, and compare each screen with the mock side by side.

---

## Milestone 3 (by 16 Dec): photos, offline, My Maps test, publishing

### Task 23: Photos from Wikimedia Commons

**Model:** Opus writes the code, and Haiku picks the photos in Step 6. Opus decides every photo Haiku marks "unsure".

**Files:**
- Create: `scripts/lib/photos.ts`, `scripts/photos.ts`, `data-src/photo-picks.json`, `public/photos/<id>.jpg`
- Modify: `.gitignore` (add `data-src/cache/previews/`)
- Test: `scripts/lib/photos.test.ts`
- Output: `data-src/cache/photo-candidates.json`, `data-src/cache/photos.json`, then `src/data/trip.json` rebuilt

**Interfaces:**
- Consumes: `getJson`, `loadJson`, `saveJson`, `sleep`, `UA` (Task 14); `PHOTOS_PATH`, `PhotoCredits` (Task 15); `trip.json`.
- Produces:
  - `interface Candidate { title; preview; page; author; licence }`
  - `stripHtml(s)`, `licenceOk(l)`, `searchText(q)`
  - `toCandidate(page): Candidate | null`
- What gets a photo: every activity except `travel` and `shop` types and own activities. Places without a good photo keep the coloured tile.

- [ ] **Step 1: Write the failing test `scripts/lib/photos.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { licenceOk, searchText, stripHtml, toCandidate } from './photos';

const page = (o: Record<string, unknown> = {}, meta: Record<string, string> = {}) => ({
  title: 'File:Kapellbruecke.jpg',
  imageinfo: [{
    thumburl: 'https://upload.wikimedia.org/thumb/330px-K.jpg', url: 'https://upload.wikimedia.org/K.jpg',
    descriptionurl: 'https://commons.wikimedia.org/wiki/File:Kapellbruecke.jpg', width: 4000, height: 3000, mime: 'image/jpeg',
    extmetadata: {
      LicenseShortName: { value: meta.licence ?? 'CC BY-SA 4.0' },
      Artist: { value: meta.artist ?? '<a href="//commons.wikimedia.org/wiki/User:Ann">Ann B.</a>' },
    },
    ...o,
  }],
});

describe('photo helpers', () => {
  it('strips HTML from credits', () => {
    expect(stripHtml('<a href="x">Ann &amp; Bo</a>  <span>(talk)</span>')).toBe('Ann & Bo (talk)');
  });
  it('accepts only free licences', () => {
    for (const l of ['CC0', 'Public domain', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0 de']) expect(licenceOk(l), l).toBe(true);
    for (const l of ['', 'GFDL', 'CC BY-NC 2.0', 'All rights reserved']) expect(licenceOk(l), l).toBe(false);
  });
  it('turns a Maps search text into a Commons search', () => {
    expect(searchText('Kapellbrücke, Luzern')).toBe('Kapellbrücke Luzern');
  });
  it('keeps big, freely licensed photos with an author', () => {
    expect(toCandidate(page())).toEqual({
      title: 'File:Kapellbruecke.jpg', preview: 'https://upload.wikimedia.org/thumb/330px-K.jpg',
      page: 'https://commons.wikimedia.org/wiki/File:Kapellbruecke.jpg', author: 'Ann B.', licence: 'CC BY-SA 4.0',
    });
  });
  it('drops small photos, other file types, unfree licences and missing authors', () => {
    expect(toCandidate(page({ width: 640 }))).toBeNull();
    expect(toCandidate(page({ mime: 'image/svg+xml' }))).toBeNull();
    expect(toCandidate(page({}, { licence: 'CC BY-NC 2.0' }))).toBeNull();
    expect(toCandidate(page({}, { artist: ' ' }))).toBeNull();
  });
});
```

Run: `npx vitest run scripts/lib/photos.test.ts`
Expected: FAIL. Vitest can't resolve the import `./photos`.

- [ ] **Step 2: Write `scripts/lib/photos.ts`**

```ts
export interface Candidate {
  title: string;
  preview: string;
  page: string;
  author: string;
  licence: string;
}

export interface ApiPage {
  title: string;
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    width: number;
    height: number;
    mime: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
}

export const stripHtml = (s: string): string =>
  s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim();

export const licenceOk = (l: string): boolean => /^(cc0|public domain|cc by(-sa)? \d(\.\d)?( [a-z]{2})?)$/i.test(l.trim());

export const searchText = (q: string): string => q.replace(/,/g, ' ').replace(/\s+/g, ' ').trim();

export function toCandidate(p: ApiPage): Candidate | null {
  const ii = p.imageinfo?.[0];
  if (!ii || !/^image\/(jpeg|png)$/.test(ii.mime) || ii.width < 800) return null;
  const meta = ii.extmetadata ?? {};
  const licence = stripHtml(meta.LicenseShortName?.value ?? '');
  const author = stripHtml(meta.Artist?.value ?? '') || stripHtml(meta.Credit?.value ?? '');
  if (!licenceOk(licence) || !author) return null;
  return { title: p.title, preview: ii.thumburl ?? ii.url, page: ii.descriptionurl, author, licence };
}
```

Run: `npx vitest run scripts/lib/photos.test.ts`
Expected: PASS, 5 tests.

- [ ] **Step 3: Write the command `scripts/photos.ts`**

It has two modes:
- `candidates` finds up to 4 photos per place and saves small previews.
- `fetch` downloads the chosen photos at 800 px wide, at most 60 KB each.

```ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import type { TripData } from '../src/model/types';
import { PHOTOS_PATH, type PhotoCredits } from './lib/build';
import { getJson, loadJson, saveJson, sleep, UA } from './lib/http';
import { searchText, toCandidate, type ApiPage, type Candidate } from './lib/photos';

const CANDIDATES = 'data-src/cache/photo-candidates.json';
const PREVIEWS = 'data-src/cache/previews';
const PICKS = 'data-src/photo-picks.json';
const API = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|Credit';

const trip = JSON.parse(readFileSync('src/data/trip.json', 'utf8')) as TripData;
const wanted = trip.acts.filter((a) => a.type !== 'travel' && a.type !== 'shop');

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function candidates(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  mkdirSync(PREVIEWS, { recursive: true });
  for (const a of wanted) {
    if (all[a.id]) continue;
    const r = await getJson<{ query?: { pages: ApiPage[] } }>(
      `${API}&iiurlwidth=330&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(searchText(a.q))}`,
    );
    const list = (r.query?.pages ?? []).map(toCandidate).filter((c): c is Candidate => c != null).slice(0, 4);
    for (const [k, c] of list.entries()) {
      writeFileSync(`${PREVIEWS}/${a.id}-${k}.jpg`, await download(c.preview));
      await sleep(300);
    }
    all[a.id] = list;
    saveJson(CANDIDATES, all);
    await sleep(1000);
  }
  const none = wanted.filter((a) => !all[a.id]?.length).length;
  console.log(`${wanted.length} places; ${wanted.length - none} have candidates; previews in ${PREVIEWS}.`);
}

async function fetchPicks(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  const picks = loadJson<Record<string, number | null>>(PICKS, {});
  const credits: PhotoCredits = {};
  mkdirSync('public/photos', { recursive: true });
  let bytes = 0;
  for (const [id, k] of Object.entries(picks)) {
    if (k == null) continue;
    const c = all[id]?.[k];
    if (!c) throw new Error(`${id}: pick ${k} is not a candidate`);
    const r = await getJson<{ query: { pages: ApiPage[] } }>(`${API}&iiurlwidth=960&titles=${encodeURIComponent(c.title)}`);
    const url = r.query.pages[0]?.imageinfo?.[0]?.thumburl;
    if (!url) throw new Error(`${id}: no 960 px version of ${c.title}`);
    const src = await download(url);
    let out = Buffer.alloc(0);
    for (const q of [70, 62, 54, 46]) {
      out = await sharp(src).rotate().resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: q, mozjpeg: true }).toBuffer();
      if (out.length <= 60_000) break;
    }
    writeFileSync(`public/photos/${id}.jpg`, out);
    bytes += out.length;
    credits[id] = { file: `photos/${id}.jpg`, author: c.author, licence: c.licence, page: c.page };
    await sleep(1000);
  }
  saveJson(PHOTOS_PATH, credits);
  console.log(`${Object.keys(credits).length} photos, ${(bytes / 1e6).toFixed(1)} MB in public/photos.`);
}

const mode = process.argv[2];
if (mode === 'candidates') await candidates();
else if (mode === 'fetch') await fetchPicks();
else console.error('Use: npm run data:photos -- candidates | fetch');
```

- [ ] **Step 4: Ignore the previews in git**

Add this line to `.gitignore`:
```
data-src/cache/previews/
```

- [ ] **Step 5: Find the candidates**

Run: `npm run data:photos -- candidates` (about 8 minutes)
Expected: `N places; M have candidates; previews in data-src/cache/previews.` M should be at least 80% of N.

- [ ] **Step 6: Have Haiku pick the photos**

Split the place ids in `data-src/cache/photo-candidates.json` into 4 roughly equal groups, keeping each area together. Dispatch 4 Haiku subagents in parallel. Give each one this brief, with its own group number `G` and its own list of ids:

> You choose one photo per place for a trip app. For each id in this list: <ids>, read `F:/Trip plan/data-src/cache/photo-candidates.json` for the place's candidates and look at each preview image `F:/Trip plan/data-src/cache/previews/<id>-<k>.jpg` with the Read tool. The place's name is in `F:/Trip plan/src/data/trip.json` (acts[].name).
> Pick the index k of the photo that clearly shows that place.
> Prefer landscape photos of the place itself, ideally in winter or with neutral light.
> Reject maps, diagrams, logos, old engravings, interiors that don't identify the place, close-up faces, and photos of a different place.
> If none fits, use null.
> Write `F:/Trip plan/data-src/cache/photo-picks-G.json` as `{ "<id>": k or null }`, and `F:/Trip plan/data-src/cache/photo-unsure-G.json` as a list of ids you were not sure about. Change no other file. Reply with how many you picked, how many were null, and how many you were unsure about.

When all 4 are done, merge them:

Run: `node -e "const fs=require('fs');const p={};for(const f of fs.readdirSync('data-src/cache').filter(f=>/^photo-picks-\d\.json$/.test(f)))Object.assign(p,JSON.parse(fs.readFileSync('data-src/cache/'+f)));fs.writeFileSync('data-src/photo-picks.json',JSON.stringify(Object.fromEntries(Object.entries(p).sort()),null,1)+'\n');console.log(Object.keys(p).length,'picks')"`
Expected: one pick (a number or `null`) for every place that has candidates.

Then look at every id in the `photo-unsure-*.json` files and its previews yourself, and correct `data-src/photo-picks.json` where needed. Delete the `photo-picks-*.json` and `photo-unsure-*.json` working files.

- [ ] **Step 7: Download the photos and rebuild the data**

Run: `npm run data:photos -- fetch && npm run data:build && npx vitest run src/data/trip.test.ts`
Expected:
- `N photos, X MB in public/photos.` with X at most about 8.
- Then `Wrote src/data/trip.json: 166 activities, 21 versions, 5 days.`
- Then 3 tests pass.

If `data:build` reports a private word in a photo credit, set that place's pick to another candidate or to `null` and run this step again.

- [ ] **Step 8: Commit**

```bash
git add .gitignore scripts/lib/photos.ts scripts/lib/photos.test.ts scripts/photos.ts data-src/photo-picks.json data-src/cache/photo-candidates.json data-src/cache/photos.json public/photos src/data/trip.json
git commit -m "feat(data): Wikimedia photos with credits"
```

### Task 24: Offline use and installing on the phone

**Model:** Sonnet

**Files:**
- Create: `public/icon.svg`, `scripts/make-icons.ts`, `public/icon-192.png`, `public/icon-512.png`, `public/icon-maskable-512.png`
- Modify: `vite.config.ts`, `src/main.tsx`
- Test: `tests/e2e/offline.spec.ts`

**Interfaces:**
- Consumes: the vite-plugin-pwa virtual module `virtual:pwa-register`. Its types come from `vite-plugin-pwa/client` in `tsconfig.json`.
- Produces: `dist/manifest.webmanifest` and `dist/sw.js`, which precache every built file, including all photos and the fonts.

- [ ] **Step 1: Write the failing test `tests/e2e/offline.spec.ts`**

```ts
import { expect, test } from '@playwright/test';
import { tapTab } from './helpers';

test('installs as an app and works offline', async ({ page, context }) => {
  await page.goto('./');
  const manifest = await (await page.request.get('manifest.webmanifest')).json();
  expect(manifest).toMatchObject({ name: 'Christmas in the Alps', display: 'standalone', start_url: '.' });
  expect(manifest.icons.map((i: { purpose?: string }) => i.purpose ?? 'any')).toContain('maskable');

  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Christmas in the Alps' })).toBeVisible();
  expect(await page.evaluate(async () => (await document.fonts.load('600 16px Outfit')).length)).toBeGreaterThan(0);
  await tapTab(page, 'Activities');
  const img = page.locator('.act-card img').first();
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});
```

Run: `npx playwright test tests/e2e/offline.spec.ts`
Expected: FAIL. The manifest request returns the HTML page, so `.json()` throws.

- [ ] **Step 2: Draw the icon and make the PNGs**

`public/icon.svg`:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="112" fill="#0F2A4A"/>
  <circle cx="368" cy="150" r="40" fill="#B4232C"/>
  <path d="M56 400 206 170l70 104 50-66 130 192z" fill="#C5D7EC"/>
  <path d="M206 170l-42 64 42-18 42 18z" fill="#FFFFFF"/>
</svg>
```

`scripts/make-icons.ts`:
```ts
import { readFileSync } from 'node:fs';
import sharp from 'sharp';

const svg = readFileSync('public/icon.svg');
await sharp(svg).resize(192, 192).png().toFile('public/icon-192.png');
await sharp(svg).resize(512, 512).png().toFile('public/icon-512.png');
const art = await sharp(svg).resize(360, 360).png().toBuffer();
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0F2A4A' } })
  .composite([{ input: art, gravity: 'center' }])
  .png()
  .toFile('public/icon-maskable-512.png');
console.log('Wrote public/icon-192.png, icon-512.png, icon-maskable-512.png');
```

Run: `npm run icons`
Expected: `Wrote public/icon-192.png, icon-512.png, icon-maskable-512.png`

- [ ] **Step 3: Replace `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.BASE ?? '/christmas-alps/',
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icon.svg'],
      manifest: {
        id: 'christmas-alps',
        name: 'Christmas in the Alps',
        short_name: 'Alps trip',
        description: 'Day-by-day planner for the 22–26 December 2026 trip.',
        lang: 'en',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#EEF3F8',
        theme_color: '#0F2A4A',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
```

- [ ] **Step 4: Replace `src/main.tsx` to add the fonts and the service worker**

Only the latin subsets are loaded. They cover every character the app uses, including ü, é and €. Arrows such as → fall back to the phone's own font.

```tsx
import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/outfit/latin-500.css';
import '@fontsource/outfit/latin-600.css';
import '@fontsource/outfit/latin-700.css';
import './ui/styles.css';
import { App } from './ui/App';
import { boot } from './store/store';

registerSW({ immediate: true });
void boot().then(() => render(<App />, document.getElementById('app')!));
```

- [ ] **Step 5: Build, then run the offline test and every other test**

Run: `npm run build`
Expected: the output ends with a `PWA` block that lists `precache` and the entry count, plus `files generated dist/sw.js`.

Run: `npx playwright test`
Expected: every test passes, including `offline.spec.ts`.

- [ ] **Step 6: Commit**

```bash
git add public/icon.svg public/icon-192.png public/icon-512.png public/icon-maskable-512.png scripts/make-icons.ts vite.config.ts src/main.tsx tests/e2e/offline.spec.ts
git commit -m "feat(pwa): installable app that works offline with fonts and photos"
```

### Task 25: Whole-trip check and size budget

**Model:** Sonnet

**Files:**
- Test: `tests/e2e/journey.spec.ts`

- [ ] **Step 1: Write `tests/e2e/journey.spec.ts`**

```ts
import { expect, test } from '@playwright/test';
import { openDay, tapTab, useVersion } from './helpers';

const PICKS = [[1, 'Version 1'], [2, 'Version 1'], [3, 'Version 1'], [4, 'Version 1'], [5, 'Option 1']] as const;

test('plan the whole trip from ready-made versions', async ({ page }) => {
  await page.goto('./');
  for (const [n, label] of PICKS) {
    await openDay(page, n);
    await useVersion(page, label);
    await expect(page.getByRole('link', { name: /Open route in Google Maps|Route part 1 of/ }).first()).toBeVisible();
  }
  await tapTab(page, 'Plan');
  for (const [n, label] of PICKS) {
    await expect(page.getByRole('button').filter({ hasText: `Day ${n} · ${label}` })).toBeVisible();
  }
  const total = Number((await page.locator('.total-box b').textContent())!.replace(/[^\d]/g, ''));
  expect(total).toBeGreaterThan(100);
  const cards = await page.locator('.day-card').allTextContents();
  const sum = cards.reduce((x, t) => x + Number(/CHF ([\d,]+) per person/.exec(t)![1].replace(/,/g, '')), 0);
  expect(Math.abs(sum - total)).toBeLessThanOrEqual(5);

  await page.reload();
  await expect(page.getByRole('button').filter({ hasText: 'Day 5 · Option 1' })).toBeVisible();
});

test('every button on the main screens has a name', async ({ page }) => {
  await page.goto('./');
  for (const tab of ['Plan', 'Activities', 'Checklist', 'More']) {
    await tapTab(page, tab);
    for (const b of await page.getByRole('button').all()) {
      const name = ((await b.textContent()) ?? '').trim() || (await b.getAttribute('aria-label')) || '';
      expect(name, `a button on ${tab}`).not.toBe('');
    }
  }
});
```

- [ ] **Step 2: Run everything and check the size and privacy of the build**

Run: `npm test && npx playwright test`
Expected: every test passes.

Run: `npm run build && du -sh dist && npm run check:private`
Expected:
- `dist` is at most about 10 MB.
- Then `No private text in N files.` This includes every file in `dist/`.

- [ ] **Step 3: Commit**

```bash
git add tests/e2e/journey.spec.ts
git commit -m "test(e2e): whole-trip journey and button names"
```

### Task 26: Check that My Maps makes one layer per day

**Model:** Opus. The user does the import in Step 2.

**Files (only if the fallback is needed):**
- Modify: `src/model/kml.ts`, `src/model/kml.test.ts`, `src/ui/parts/SheetHost.tsx`, `tests/e2e/checklist-more.spec.ts`

- [ ] **Step 1: Make a test file**

Run `npm run build && npm run preview`, then open `http://localhost:4173/christmas-alps/` in Chrome. Copy Version 1 into Days 1–4 and Option 1 into Day 5. In More, export the whole trip for My Maps. The file lands in Downloads as `christmas-alps.kml`.

- [ ] **Step 2: Ask the user to import it**

The import goes into the user's own Google account, so they do it themselves. Send:

> The My Maps file is in your Downloads folder (`christmas-alps.kml`). Could you open google.com/mymaps, create a new map, click Import and choose that file? Then tell me: does each day show as its own layer with its own colour, or is everything in one layer?

- [ ] **Step 3: If each day is its own layer, note it and stop here**

Add a line to the spec, in section 5 under "To test early": "Tested 16 Dec: each day imports as its own layer." Then commit:
```bash
git add docs/superpowers/specs/2026-12-09-alps-trip-app-design.md
git commit -m "docs: My Maps imports one layer per day"
```

- [ ] **Step 4: If everything lands in one layer, switch to one file per day**

Add this test to `src/model/kml.test.ts`, and add `dayFiles` to the import from `./kml`:
```ts
describe('dayFiles', () => {
  it('makes one file per day, for importing as separate layers', () => {
    const files = dayFiles(days);
    expect(files.map((f) => f.name)).toEqual(['christmas-alps-day-1.kml', 'christmas-alps-day-2.kml']);
    expect(files[1].kml.match(/<Folder>/g)).toHaveLength(1);
    expect(files[1].kml).toContain('<Document><name>Day 2 · Wed 23 Dec</name>');
  });
});
```

Run: `npx vitest run src/model/kml.test.ts`
Expected: FAIL, because `dayFiles` doesn't exist yet.

Add this to the end of `src/model/kml.ts`:
```ts
export const dayFiles = (days: KmlDay[]): { name: string; kml: string }[] =>
  days.map((d) => ({ name: `christmas-alps-day-${d.n}.kml`, kml: buildKml(`Day ${d.n} · ${d.date}`, [d]) }));
```

Run: `npx vitest run src/model/kml.test.ts`
Expected: PASS, 6 tests.

In `src/ui/parts/SheetHost.tsx`:
- Change the kml import to `import { dayFiles, kmlDays } from '../../model/kml';`.
- Replace `MyMapsSheet` with:
```tsx
function MyMapsSheet() {
  const one = async (n: number) => {
    const f = dayFiles(kmlDays(trip.days, state.value.plans, lookup))[n - 1];
    const r = await saveFile(f.name, f.kml, 'application/vnd.google-earth.kml+xml');
    if (r !== 'cancelled') showToast(`Day ${n} map file ${r === 'shared' ? 'shared' : 'saved to Downloads'}`);
  };
  return (
    <>
      <h2 class="h2" id="sheet-title">Whole trip to Google My Maps</h2>
      <ol class="steps">
        <li>Download the 5 day files below.</li>
        <li>On a computer, open google.com/mymaps and create a new map.</li>
        <li>Import Day 1 into the first layer. For each other day, click Add layer, then Import its file.</li>
        <li>On your phone: Google Maps → Saved → Maps → Christmas in the Alps.</li>
      </ol>
      {trip.days.map((d) => (
        <button key={d.n} class="btn outline" onClick={() => one(d.n)}>Download Day {d.n} · {d.date}</button>
      ))}
    </>
  );
}
```

In `tests/e2e/checklist-more.spec.ts`, replace the last test with:
```ts
test('exports each day for My Maps', async ({ page }, info) => {
  await page.goto('./');
  await openDay(page, 1);
  await useVersion(page, 'Version 1');
  await tapTab(page, 'More');
  await page.getByRole('button', { name: 'Export whole trip for My Maps' }).click();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download Day 1 · Tue 22 Dec' }).click()]);
  expect(dl.suggestedFilename()).toBe('christmas-alps-day-1.kml');
  const file = info.outputPath('day1.kml');
  await dl.saveAs(file);
  expect(readFileSync(file, 'utf8')).toContain('<Folder><name>Day 1 · Tue 22 Dec · Basel → the farm</name><Placemark>');
});
```

Run: `npm test && npx playwright test tests/e2e/checklist-more.spec.ts`
Expected: everything passes.

Ask the user to import the 5 files as separate layers and confirm it works. Then commit:
```bash
git add src/model/kml.ts src/model/kml.test.ts src/ui/parts/SheetHost.tsx tests/e2e/checklist-more.spec.ts
git commit -m "feat(maps): one My Maps file per day, imported as separate layers"
```

### Task 27: Publish on GitHub Pages

**Model:** Sonnet. Ask the user before Step 3.

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Write `.github/workflows/deploy.yml`**

```yaml
name: Deploy
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
      - run: npm run build
        env:
          BASE: /christmas-alps/
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: test, build and publish to GitHub Pages"
```

- [ ] **Step 2: Check that nothing private would go out**

Run: `npm run build && npm run check:private && git status --short`
Expected: `No private text in N files.`, then an empty `git status` (everything is committed).

- [ ] **Step 3: Ask the user**

Send:

> Everything is committed and the privacy check passed. The app's code and trip data, without names, booking numbers or the house address, would become public at github.com/HARISPAARTAN/christmas-alps, and the app would be at https://harispaartan.github.io/christmas-alps/.

> Should I create the public repository HARISPAARTAN/christmas-alps and push the code to it?

Go on only after a clear yes.

- [ ] **Step 4: Create the repository, push and turn on Pages**

Run:
```bash
gh repo create HARISPAARTAN/christmas-alps --public --source . --remote origin --description "Christmas Alps trip planner: installable offline web app"
git push -u origin main
gh api -X POST repos/HARISPAARTAN/christmas-alps/pages -f build_type=workflow
gh workflow run deploy.yml
gh run watch "$(gh run list --workflow deploy.yml --limit 1 --json databaseId -q '.[0].databaseId')" --exit-status
```
Expected:
- The pre-push hook prints `No private text in N files.` before the push goes through.
- The run ends with `✓ build` and `✓ deploy`.

- [ ] **Step 5: Check the live app**

Run: `curl -s -o /dev/null -w "%{http_code}\n" https://harispaartan.github.io/christmas-alps/ && curl -s https://harispaartan.github.io/christmas-alps/manifest.webmanifest | head -c 120`
Expected: `200`, then the start of the manifest with `"name":"Christmas in the Alps"`.

Then check the live site by hand:
1. Open https://harispaartan.github.io/christmas-alps/ in desktop Chrome, with DevTools in device mode at 390×844.
2. Tap through all four tabs and open one day and one activity.
3. In DevTools → Application → Service workers, the worker should be "activated and is running".
4. Tick Offline and reload. The app should still open.

### Task 28: Phone test and final review

**Model:** Opus

- [ ] **Step 1: Review the whole app against the spec**

Use superpowers:requesting-code-review. Ask the reviewer to check, without trusting this plan's own claims:
- the whole repository against `docs/superpowers/specs/2026-12-09-alps-trip-app-design.md`, section by section;
- the warning texts and rules (spec 4.2);
- Leave and Back (spec 4.4);
- the cost rules (spec 4.5);
- the route links (spec 5);
- privacy (spec 6.3);
- the error cases (spec 9).

Fix every confirmed problem with a test first, then run `npm test && npx playwright test`. Commit and push, so the pre-push privacy check runs again.

- [ ] **Step 2: Give the user the phone checklist**

Send the user this list and ask them to report anything that doesn't work:

1. On the Android phone, open https://harispaartan.github.io/christmas-alps/ in Chrome. Then use ⋮ → Add to Home screen (or Install app).
2. Open it from the home screen. It should be full screen, with the navy icon.
3. In More → Trip details, type the farm address and the name of the person without the Mont Blanc pass.
4. Plan each day: pick a version, change a time, add an activity. Check the warnings make sense.
5. On each day, tap "Open route in Google Maps". The route should start and end at the farm (Day 1 starts at the airport, and Day 5 ends there) and go through the stops in order.
6. Turn on airplane mode, close the app completely and open it again. Your plans and the photos should still be there.
7. In More, tap Back up. The file `trip-backup.json` should appear in Downloads. Then Restore it.
8. Press the phone's back button on a day and on a sheet. Each press should go back one step.

- [ ] **Step 3: Fix what the phone test finds and publish again**

For each problem: write a failing test, fix it, run `npm test && npx playwright test`, then commit and push. The site updates itself, and installed apps pick up the new version the next time they're opened.

**Milestone 3 check, by 16 Dec:**
- the app is live;
- the phone test is passed or its fixes are pushed;
- the user has installed the app on their phone by 18 Dec.
