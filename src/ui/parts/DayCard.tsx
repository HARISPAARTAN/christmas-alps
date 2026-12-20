import type { DaySummary } from '../../model/day';
import { fmt } from '../../model/time';
import { money } from '../../model/costs';
import { versionsFor } from '../../model/plan';
import { dayInfo, trip } from '../../data';
import { state } from '../../store/store';
import { push } from '../uistate';
import { plural } from '../text';
import { Icon, P } from '../icons';

export function DayCard({ s }: { s: DaySummary }) {
  const d = dayInfo(s.n);
  const has = s.stops.length > 0;
  return (
    <button class="tap day-card" onClick={() => push({ s: 'day', n: s.n })}>
      <span class="date-tile"><span class="wd">{d.wd}</span><span class="dd">{d.dd}</span></span>
      <span class="txt">
        <span class="kicker">Day {s.n} · {s.version}</span>
        <span class="title">{d.title}</span>
        <span class="small">{has ? s.versionTitle : `${versionsFor(s.n, trip.versions, state.value.plans).length} ready-made versions to start from`}</span>
        <span class="small">
          {has ? `${plural(s.stops.length, 'stop')} · ${fmt(s.leave)}–${fmt(s.back)} · CHF ${money(s.total)} per person` : 'Not planned yet'}
        </span>
        {s.warnCount > 0 && <span class="warn-pill">{plural(s.warnCount, 'warning')}</span>}
      </span>
      <Icon d={P.chev} size={20} />
    </button>
  );
}
