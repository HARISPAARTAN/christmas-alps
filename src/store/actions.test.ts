import { describe, expect, it, vi } from 'vitest';

vi.mock('./db', () => ({ loadRaw: async () => undefined, saveRaw: async () => undefined, saveAside: async () => undefined }));

import { validateState } from '../model/backup';
import { addToDay, replaceAll } from './actions';
import { initialState, state } from './store';

describe('addToDay late in the day', () => {
  it('keeps the new start in range and the state valid', () => {
    replaceAll(initialState());
    const first = addToDay(1, 'lindenhof');
    expect(first).toBe(600);
    replaceAll({ ...state.value, plans: { ...state.value.plans, 1: { ...state.value.plans[1], stops: [{ uid: 'late', act: 'lindenhof', t: 1380, dur: 60, walk: false }] } } });
    const t = addToDay(1, 'lindenhof');
    expect(t).toBeLessThanOrEqual(1425);
    expect(state.value.plans[1].stops.every((s) => s.t >= 0 && s.t <= 1439)).toBe(true);
    expect(validateState(state.value)).toBeNull();
  });
});
