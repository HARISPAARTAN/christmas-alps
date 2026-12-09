import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { wordRe } from '../src/model/checks';

const DENY = 'data-src/private/denylist.txt';
if (!existsSync(DENY)) {
  console.error(`${DENY} is missing, so nothing can be checked.`);
  process.exit(2);
}
const res = readFileSync(DENY, 'utf8').split(/\r?\n/).map((w) => (w.trim() ? wordRe(w) : null));
const BINARY = /\.(png|jpe?g|webp|gif|ico|woff2?|ttf|zip)$/i;

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n).replace(/\\/g, '/');
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const listed = execSync('git ls-files -co --exclude-standard', { encoding: 'utf8' }).split('\n').filter(Boolean);
const files = [...new Set([...listed, ...(existsSync('dist') ? walk('dist') : [])])].filter((f) => existsSync(f) && !BINARY.test(f));
const hits: string[] = [];
for (const f of files) {
  const text = readFileSync(f, 'utf8');
  res.forEach((re, i) => { if (re?.test(text)) hits.push(`${f} (denylist line ${i + 1})`); });
}
if (hits.length) {
  console.error('Private text found. Remove it before pushing:');
  for (const h of hits) console.error(`  ${h}`);
  process.exit(1);
}
console.log(`No private text in ${files.length} files.`);
