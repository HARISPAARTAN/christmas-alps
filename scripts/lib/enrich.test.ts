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
