import { readFileSync, writeFileSync } from 'node:fs';
import { extract } from './lib/extract';

const out = extract(readFileSync('data-src/private/artifact.html', 'utf8'));
writeFileSync('data-src/private/extracted.json', JSON.stringify(out, null, 1));
const ids = new Set(out.acts.map((a) => a.id)).size;
console.log(`groups ${out.groups.length}, activities ${out.acts.length}, versions ${out.panels.length}, unique ids ${ids}`);
