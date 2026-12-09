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
