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
