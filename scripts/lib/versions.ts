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
