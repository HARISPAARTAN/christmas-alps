import { readFileSync } from 'node:fs';
import { loadOverrides, type Overrides } from './overrides';
import { ENRICH_PATH, type EnrichFile } from './enrich';
import { VERSION_MAP_PATH, type VersionMap } from './versions';
import type { Extracted } from './raw';

export interface Sources {
  ex: Extracted;
  ov: Overrides;
  en: EnrichFile;
  vm: VersionMap;
}

export const EXTRACTED_PATH = 'data-src/private/extracted.json';

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T;

export const loadSources = (): Sources => ({
  ex: read<Extracted>(EXTRACTED_PATH),
  ov: loadOverrides(),
  en: read<EnrichFile>(ENRICH_PATH),
  vm: read<VersionMap>(VERSION_MAP_PATH),
});
