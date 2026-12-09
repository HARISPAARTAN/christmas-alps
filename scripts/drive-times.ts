import { DRIVE_PATH, GEO_PATH, pairKey, type GeoCache, type LatLon } from './lib/geo';
import { getJson, loadJson, saveJson, sleep } from './lib/http';
import { buildVersions, withGeo } from './lib/build';
import { mergeActivities } from './lib/merge';
import { loadSources } from './lib/sources';

const src = loadSources();
const geo = loadJson<GeoCache>(GEO_PATH, {});
const drive = loadJson<Record<string, number>>(DRIVE_PATH, {});
const acts = withGeo(mergeActivities(src.ex, src.ov, src.en), geo);
const pairs = new Map<string, [LatLon, LatLon]>();
buildVersions({
  ov: src.ov, panels: src.ex.panels, vm: src.vm, acts: new Map(acts.map((a) => [a.id, a])),
  place: (q) => geo[q] ?? null,
  driveMin: (a, b) => {
    pairs.set(pairKey(a, b), [a, b]);
    return 0;
  },
});

let asked = 0;
for (const [key, [a, b]] of pairs) {
  if (drive[key] != null) continue;
  const url = `https://router.project-osrm.org/route/v1/driving/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`;
  const r = await getJson<{ code: string; routes?: { duration: number }[] }>(url);
  if (r.code !== 'Ok' || !r.routes?.length) throw new Error(`OSRM found no route for ${key}`);
  drive[key] = Math.round(r.routes[0].duration);
  saveJson(DRIVE_PATH, drive);
  asked++;
  await sleep(1100);
}
console.log(`${pairs.size} drives needed; asked OSRM ${asked} times; ${Object.keys(drive).length} cached in ${DRIVE_PATH}.`);
