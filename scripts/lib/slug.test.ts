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
