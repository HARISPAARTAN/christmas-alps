import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { loadOverrides } from './lib/overrides';
import { bestMatch, guessWalk, isNumbered, panelMeta, VERSION_MAP_PATH, type VersionMap } from './lib/versions';
import type { Extracted } from './lib/raw';

const ex = JSON.parse(readFileSync('data-src/private/extracted.json', 'utf8')) as Extracted;
const removed = new Set(loadOverrides().remove);
const acts = ex.acts.filter((a) => !removed.has(a.id));
const map: VersionMap = existsSync(VERSION_MAP_PATH) ? JSON.parse(readFileSync(VERSION_MAP_PATH, 'utf8')) : {};
let drafted = 0;
for (const p of ex.panels) {
  if (map[p.id]) continue;
  const inPlan = acts.filter((a) => a.inPlans.includes(`d${p.oldDay}-${p.key}`));
  const numbered = p.stops.flatMap((s, i) => (isNumbered(s.kind) ? [{ s, i }] : []));
  map[p.id] = {
    ...panelMeta(p),
    title: p.title,
    desc: '',
    draft: true,
    stops: numbered.map(({ s, i }, k) => {
      const near = bestMatch(s.name, inPlan);
      const pick = near && near.score >= 0.5 ? near : bestMatch(s.name, acts);
      return [pick && pick.score >= 0.5 ? pick.id : '?', k === 0 ? 0 : guessWalk(p.stops[i - 1])];
    }),
  };
  drafted++;
}
writeFileSync(VERSION_MAP_PATH, `${JSON.stringify(map, null, 1)}\n`);
console.log(`Drafted ${drafted} versions. Review every entry marked "draft": true.`);
