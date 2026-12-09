import { filterActs, type Filter } from '../../model/activities';
import { areaById, trip } from '../../data';
import { allActs, planned } from '../ctx';
import { area, filter, push, search } from '../uistate';
import { plural } from '../text';
import { Icon, P } from '../icons';
import { ActivityCard } from '../parts/ActivityCard';

const FILTERS: [Filter, string][] = [['all', 'All'], ['free', 'Free'], ['open', 'Open on the day'], ['notplanned', 'Not planned yet']];

export function ActivitiesScreen() {
  const q = search.value.trim();
  const list = filterActs(allActs.value, { area: area.value, filter: filter.value, search: search.value }, planned.value);
  return (
    <>
      <header class="snow">
        <h1 class="h1">Activities</h1>
        <label class="search">
          <Icon d={P.search} size={18} stroke={2.2} />
          <span class="vh">Search activities</span>
          <input type="search" value={search.value} placeholder="Search all places" onInput={(e) => { search.value = e.currentTarget.value; }} />
        </label>
        <div class="hscroll" role="group" aria-label="Areas">
          {trip.areas.map((a) => (
            <button key={a.id} class="area-chip" aria-pressed={a.id === area.value && !q} onClick={() => { area.value = a.id; search.value = ''; }}>
              {a.name}
            </button>
          ))}
        </div>
      </header>
      <div class="body pad-fab">
        <div class="hscroll" role="group" aria-label="Filters">
          {FILTERS.map(([id, label]) => (
            <button key={id} class="filter" aria-pressed={filter.value === id} onClick={() => { filter.value = id; }}>{label}</button>
          ))}
        </div>
        <div class="list-head">
          <span class="b14">{q ? `Results for “${q}”` : areaById(area.value)?.when}</span>
          <span class="small">{plural(list.length, 'place')}</span>
        </div>
        {list.map((a) => <ActivityCard key={a.id} a={a} />)}
        {!list.length && <p class="muted">Nothing matches. Try another filter or area.</p>}
      </div>
      <button class="btn primary fab" onClick={() => push({ s: 'add' })}><Icon d={P.plus} size={18} stroke={2.4} />Add your own</button>
    </>
  );
}
