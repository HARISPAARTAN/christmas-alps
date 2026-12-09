import { parse, type HTMLElement } from 'node-html-parser';
import { parseClock } from '../../src/model/time';
import { slug } from './slug';
import type { Extracted, RawAct, RawGroup, RawPanel, RawStop } from './raw';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const after = (all: string, head: string) => (head && all.startsWith(head) ? all.slice(head.length).trim() : all);

function readAct(li: HTMLElement, group: number): RawAct {
  const name = clean(li.querySelector('.atop b')?.text ?? '');
  let time = '';
  let hours = '';
  const extras: string[] = [];
  for (const sp of li.querySelectorAll('.amore > span')) {
    const label = clean(sp.querySelector('b')?.text ?? '');
    const all = clean(sp.text);
    if (label === 'Time') time = after(all, label);
    else if (label === 'Hours') hours = after(all, label);
    else extras.push(all);
  }
  const avb = li.querySelector('.avb');
  const status = avb?.classList.contains('bad') ? 'closed' : avb?.classList.contains('wait') ? 'unconfirmed' : 'open';
  const notes = li.querySelectorAll('.avn').map((n) => clean(n.text)).filter(Boolean);
  const book = li.querySelector('a.bk')?.getAttribute('href');
  const src = li.querySelector('a.src')?.getAttribute('href');
  return {
    id: slug(name),
    group,
    name,
    desc: clean(li.querySelector('.adesc')?.text ?? ''),
    price: clean(li.querySelector('.atop .price')?.text ?? ''),
    est: !!li.querySelector('.atop .est'),
    time,
    hours,
    extras,
    status,
    statusText: clean(avb?.text ?? ''),
    bookText: clean(li.querySelector('.avt')?.text ?? ''),
    ...(book ? { book } : {}),
    ...(src ? { src } : {}),
    ...(notes.length ? { note: notes.join(' · ') } : {}),
    inPlans: li.querySelectorAll('.vts a.vt').map((a) => (a.getAttribute('href') ?? '').replace(/^#/, '')).filter(Boolean),
  };
}

function readPanel(sec: HTMLElement): RawPanel | null {
  const id = sec.getAttribute('id') ?? '';
  const m = /^d(\d)-p-([a-z]\d)$/.exec(id);
  if (!m) return null;
  const stops = sec.querySelectorAll('ol.tt > li.stop').map((li): RawStop => {
    const body = li.querySelector('.body');
    const name = clean(body?.querySelector('h4')?.text ?? '');
    return {
      t: parseClock(clean(li.querySelector('.t')?.text ?? '')),
      kind: li.classList.contains('leg') ? '~' : body?.getAttribute('data-n') ?? '?',
      name,
      text: after(clean(body?.text ?? ''), name),
    };
  });
  return {
    id,
    oldDay: Number(m[1]),
    key: m[2],
    eyebrow: clean(sec.querySelector('.phead .eyebrow')?.text ?? ''),
    title: clean(sec.querySelector('.phead h2')?.text ?? ''),
    intro: clean(sec.querySelector('.phead p')?.text ?? ''),
    stops,
  };
}

export function extract(html: string): Extracted {
  const root = parse(html);
  const groups: RawGroup[] = [];
  const acts: RawAct[] = [];
  root.querySelectorAll('#acts-list .agroup').forEach((g, index) => {
    groups.push({ index, title: clean(g.querySelector('h3')?.text ?? ''), date: clean(g.querySelector('.gdate')?.text ?? '') });
    for (const li of g.querySelectorAll('li.act')) acts.push(readAct(li, index));
  });
  const panels = root.querySelectorAll('section.panel').map(readPanel).filter((p): p is RawPanel => p !== null);
  return { groups, acts, panels };
}
