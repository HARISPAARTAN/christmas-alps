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
  it('never returns an empty list for Day 5', () => {
    expect(versionsFor(5, all, { 4: { ...emptyPlan(), tpl: 'zzz' } }).map((x) => x.id)).toEqual(['a1']);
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
