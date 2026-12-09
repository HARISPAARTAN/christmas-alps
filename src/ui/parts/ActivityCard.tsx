import type { Activity } from '../../model/types';
import { plannedText, statusText } from '../../model/activities';
import { areaById } from '../../data';
import { planned } from '../ctx';
import { push } from '../uistate';
import { BADGE } from '../icons';
import { Thumb } from './Thumb';

export function ActivityCard({ a }: { a: Activity }) {
  const days = planned.value.get(a.id);
  const [bg, fg] = BADGE[a.status];
  return (
    <button class="tap act-card" onClick={() => push({ s: 'act', id: a.id })}>
      <Thumb a={a} size="card" />
      <span class="txt">
        <span class="name">{a.name}</span>
        <span class="small">{a.price}{a.est ? ' (check)' : ''} · {a.durText}</span>
        {a.hours && <span class="small">{a.hours}</span>}
        <span class="badges">
          <span class="badge" style={{ background: bg, color: fg }}>{statusText(a, areaById(a.area))}</span>
          {days && <span class="badge planned">{plannedText(days)}</span>}
        </span>
      </span>
    </button>
  );
}
