import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';
import type { TripData } from '../src/model/types';
import { PHOTOS_PATH, type PhotoCredits } from './lib/build';
import { loadJson, saveJson, sleep, UA } from './lib/http';
import { searchText, toCandidate, type ApiPage, type Candidate } from './lib/photos';

const CANDIDATES = 'data-src/cache/photo-candidates.json';
const PREVIEWS = 'data-src/cache/previews';
const PICKS = 'data-src/photo-picks.json';
const API = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiextmetadatafilter=LicenseShortName|Artist|Credit';

const trip = JSON.parse(readFileSync('src/data/trip.json', 'utf8')) as TripData;
const wanted = trip.acts.filter((a) => a.type !== 'travel' && a.type !== 'shop');

const MIN_GAP_MS = 1000;
const BACKOFF_S = [30, 60, 120, 240];
let lastRequest = 0;

// Every Wikimedia request goes through here: >= 1 s between requests, backoff on 429/503.
async function wikiFetch(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const gap = lastRequest + MIN_GAP_MS - Date.now();
    if (gap > 0) await sleep(gap);
    lastRequest = Date.now();
    const res = await fetch(url, { headers: { 'User-Agent': UA } });
    if (res.status !== 429 && res.status !== 503) {
      if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${new URL(url).host}`);
      return res;
    }
    if (attempt >= 5) throw new Error(`Wikimedia answered ${res.status} five times in a row for ${url}; giving up`);
    const header = Number(res.headers.get('retry-after'));
    const wait = res.headers.has('retry-after') && Number.isFinite(header) && header >= 0 ? header : BACKOFF_S[attempt - 1]!;
    console.log(`  ${res.status} from ${new URL(url).host}; waiting ${wait} s (try ${attempt} of 5)`);
    await sleep(wait * 1000);
  }
}

const getApi = async <T>(url: string): Promise<T> => (await (await wikiFetch(url)).json()) as T;
const download = async (url: string): Promise<Buffer> => Buffer.from(await (await wikiFetch(url)).arrayBuffer());

async function candidates(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  mkdirSync(PREVIEWS, { recursive: true });
  for (const a of wanted) {
    if (all[a.id]) continue;
    const r = await getApi<{ query?: { pages: ApiPage[] } }>(
      `${API}&iiurlwidth=330&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch=${encodeURIComponent(searchText(a.q))}`,
    );
    const list = (r.query?.pages ?? []).map(toCandidate).filter((c): c is Candidate => c != null).slice(0, 4);
    for (const [k, c] of list.entries()) {
      writeFileSync(`${PREVIEWS}/${a.id}-${k}.jpg`, await download(c.preview));
    }
    all[a.id] = list;
    saveJson(CANDIDATES, all);
  }
  const none = wanted.filter((a) => !all[a.id]?.length).length;
  console.log(`${wanted.length} places; ${wanted.length - none} have candidates; previews in ${PREVIEWS}.`);
}

async function fetchPicks(): Promise<void> {
  const all = loadJson<Record<string, Candidate[]>>(CANDIDATES, {});
  const picks = loadJson<Record<string, number | null>>(PICKS, {});
  const credits = loadJson<PhotoCredits>(PHOTOS_PATH, {});
  mkdirSync('public/photos', { recursive: true });
  let bytes = 0;
  for (const [id, k] of Object.entries(picks)) {
    if (k == null) continue;
    const file = `public/photos/${id}.jpg`;
    if (existsSync(file) && credits[id]) continue;
    const c = all[id]?.[k];
    if (!c) throw new Error(`${id}: pick ${k} is not a candidate`);
    const r = await getApi<{ query: { pages: ApiPage[] } }>(`${API}&iiurlwidth=960&titles=${encodeURIComponent(c.title)}`);
    const fresh = r.query.pages[0] ? toCandidate(r.query.pages[0]) : null;
    if (!fresh) {
      console.warn(`${id}: ${c.title} is no longer acceptable (licence, author or size); skipped, no photo`);
      continue;
    }
    const src = await download(fresh.preview);
    let out = Buffer.alloc(0);
    for (const q of [70, 62, 54, 46]) {
      out = await sharp(src).rotate().resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: q, mozjpeg: true }).toBuffer();
      if (out.length <= 60_000) break;
    }
    if (out.length > 60_000) console.warn(`${id}: still ${out.length} bytes at lowest quality (target 60000)`);
    writeFileSync(file, out);
    const meta = await sharp(file).metadata();
    if (meta.exif || meta.xmp) throw new Error(`${id}: ${file} still carries EXIF or XMP metadata`);
    bytes += out.length;
    credits[id] = { file: `photos/${id}.jpg`, author: fresh.author, licence: fresh.licence, page: fresh.page };
    saveJson(PHOTOS_PATH, credits);
  }
  saveJson(PHOTOS_PATH, credits);
  console.log(`${Object.keys(credits).length} photos with credits, ${(bytes / 1e6).toFixed(1)} MB written this run.`);
}

const mode = process.argv[2];
if (mode === 'candidates') await candidates();
else if (mode === 'fetch') await fetchPicks();
else {
  console.error('Use: npm run data:photos -- candidates | fetch');
  process.exitCode = 1;
}
