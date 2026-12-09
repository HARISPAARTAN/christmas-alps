import { centre, GEO_PATH, km, type GeoCache, type LatLon } from './lib/geo';
import { getJson, loadJson, saveJson, sleep } from './lib/http';
import { mergeActivities } from './lib/merge';
import { loadSources } from './lib/sources';

const REVIEW_PATH = 'data-src/cache/geo-review.json';
const { ex, ov, en } = loadSources();
const acts = mergeActivities(ex, ov, en);
const cache = loadJson<GeoCache>(GEO_PATH, {});
const dayPlaces = [...new Set(ov.days.flatMap((d) => [d.fromQ, d.toQ]))];
const wanted = new Set([...acts.filter((a) => a.lat == null).map((a) => a.q), ...dayPlaces]);

let asked = 0;
for (const q of wanted) {
  if (q in cache) continue;
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=ch,fr,de&q=${encodeURIComponent(q)}`;
  const hits = await getJson<{ lat: string; lon: string; display_name: string }[]>(url);
  cache[q] = hits[0] ? { lat: Number(hits[0].lat), lon: Number(hits[0].lon), label: hits[0].display_name } : null;
  saveJson(GEO_PATH, cache);
  asked++;
  await sleep(1100);
}

const where = (a: { q: string; lat?: number; lon?: number }): LatLon | null =>
  a.lat != null && a.lon != null ? { lat: a.lat, lon: a.lon } : cache[a.q] ?? null;
const problems: object[] = [];
const all: object[] = [];
for (const area of ov.areas) {
  const list = acts.filter((a) => a.area === area.id);
  const pts = list.map(where).filter((p): p is LatLon => p != null);
  const mid = pts.length ? centre(pts) : null;
  for (const a of list) {
    const p = where(a);
    const byHand = a.lat != null;
    const dist = p && mid ? Math.round(km(p, mid)) : null;
    all.push({ id: a.id, name: a.name, area: area.name, q: a.q, label: byHand ? 'checked by hand' : cache[a.q]?.label ?? null, km: dist });
    if (!p) problems.push({ id: a.id, q: a.q, problem: 'not found' });
    else if (!byHand && area.id !== 'far' && dist != null && dist > 40) {
      problems.push({ id: a.id, q: a.q, label: cache[a.q]?.label, problem: `${dist} km from the middle of ${area.name}` });
    }
  }
}
for (const q of dayPlaces) if (!cache[q]) problems.push({ q, problem: 'day start or end not found' });
saveJson(REVIEW_PATH, { problems, all });
console.log(`Asked Nominatim ${asked} times; ${Object.keys(cache).length} places cached; ${problems.length} problems in ${REVIEW_PATH}.`);
