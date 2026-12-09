import type { ActType, Cur } from '../../src/model/types';
import { roundUp } from '../../src/model/time';

export function parsePrice(text: string): { amt: number; cur: Cur; inPass: boolean } {
  const t = text.replace(/ /g, ' ');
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
