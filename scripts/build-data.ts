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
