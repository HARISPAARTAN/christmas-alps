import { money } from '../../model/costs';
import { summaries } from '../ctx';
import { plural } from '../text';
import { DayCard } from '../parts/DayCard';

export function PlanScreen() {
  const sums = summaries.value;
  const total = sums.reduce((x, s) => x + s.total, 0);
  const warns = sums.reduce((x, s) => x + s.warnCount, 0);
  return (
    <>
      <header class="snow tall">
        <span class="eyebrow">22–26 December 2026 · 7 people · 1 car</span>
        <h1 class="h1 big">Christmas in the Alps</h1>
        <p class="lead">Farm flat in Waltrigen for 4 nights, car back in Basel on the 27th</p>
        <div class="total-box">
          <div class="col"><span class="small-light">Tickets per person so far</span><b>CHF {money(total)}</b></div>
          <span class="warn-sum">{warns ? `${plural(warns, 'warning')} to check` : 'No clashes'}</span>
        </div>
      </header>
      <div class="body">
        <h2 class="h2">Your five days</h2>
        {sums.map((s) => <DayCard key={s.n} s={s} />)}
        <p class="small m0">Tap a day to plan it. Start from one of your ready-made versions or add activities one by one.</p>
      </div>
    </>
  );
}
