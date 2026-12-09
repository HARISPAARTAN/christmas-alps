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
