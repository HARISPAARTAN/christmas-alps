import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import type { TripData } from '../src/model/types';
import { PHOTOS_PATH, type PhotoCredits } from './lib/build';
import { getJson, loadJson, saveJson, sleep, UA } from './lib/http';
import { searchText, toCandidate, type ApiPage, type Candidate } from './lib/photos';

const CANDIDATES = 'data-src/cache/photo-candidates.json';
const PREVIEWS = 'data-src/cache/previews';
const PICKS = 'data-src/photo-picks.json';
const API = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|Credit';

const trip = JSON.parse(readFileSync('src/data/trip.json', 'utf8')) as TripData;
const wanted = trip.acts.filter((a) => a.type !== 'travel' && a.type !== 'shop');

async function download(url: string): Promise<Buffer> {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

async function candidates(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  mkdirSync(PREVIEWS, { recursive: true });
  for (const a of wanted) {
    if (all[a.id]) continue;
    const r = await getJson<{ query?: { pages: ApiPage[] } }>(
      `${API}&iiurlwidth=330&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(searchText(a.q))}`,
    );
    const list = (r.query?.pages ?? []).map(toCandidate).filter((c): c is Candidate => c != null).slice(0, 4);
    for (const [k, c] of list.entries()) {
      writeFileSync(`${PREVIEWS}/${a.id}-${k}.jpg`, await download(c.preview));
      await sleep(300);
    }
    all[a.id] = list;
    saveJson(CANDIDATES, all);
    await sleep(1000);
  }
  const none = wanted.filter((a) => !all[a.id]?.length).length;
  console.log(`${wanted.length} places; ${wanted.length - none} have candidates; previews in ${PREVIEWS}.`);
}

async function fetchPicks(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  const picks = loadJson<Record<string, number | null>>(PICKS, {});
  const credits: PhotoCredits = {};
  mkdirSync('public/photos', { recursive: true });
  let bytes = 0;
  for (const [id, k] of Object.entries(picks)) {
    if (k == null) continue;
    const c = all[id]?.[k];
    if (!c) throw new Error(`${id}: pick ${k} is not a candidate`);
    const r = await getJson<{ query: { pages: ApiPage[] } }>(`${API}&iiurlwidth=960&titles=${encodeURIComponent(c.title)}`);
    const url = r.query.pages[0]?.imageinfo?.[0]?.thumburl;
    if (!url) throw new Error(`${id}: no 960 px version of ${c.title}`);
    const src = await download(url);
    let out = Buffer.alloc(0);
    for (const q of [70, 62, 54, 46]) {
      out = await sharp(src).rotate().resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: q, mozjpeg: true }).toBuffer();
      if (out.length <= 60_000) break;
    }
    writeFileSync(`public/photos/${id}.jpg`, out);
    bytes += out.length;
    credits[id] = { file: `photos/${id}.jpg`, author: c.author, licence: c.licence, page: c.page };
    await sleep(1000);
  }
  saveJson(PHOTOS_PATH, credits);
  console.log(`${Object.keys(credits).length} photos, ${(bytes / 1e6).toFixed(1)} MB in public/photos.`);
}

const mode = process.argv[2];
if (mode === 'candidates') await candidates();
else if (mode === 'fetch') await fetchPicks();
else console.error('Use: npm run data:photos -- candidates | fetch');
