import { dayInfo, trip } from '../../data';
import { fmt } from '../../model/time';
import { money, noPassText } from '../../model/costs';
import { findVersion, versionsFor } from '../../model/plan';
import { state } from '../../store/store';
import { applyVersion, setNote } from '../../store/actions';
import { summaries } from '../ctx';
import { back, openActivities, openSheet, showToast } from '../uistate';
import { eurText, versionMeta } from '../text';
import { Icon, P } from '../icons';
import { StopRow } from '../parts/StopRow';

function versionNote(n: number): string {
  if (n !== 5) return 'Copied in with all their times. You can change everything afterwards.';
  const d4 = findVersion(trip.versions, 4, state.value.plans[4].tpl);
  const opts = versionsFor(5, trip.versions, state.value.plans);
  if (d4 && opts.some((v) => v.after === d4.id)) return `These ${opts.length} options go with Day 4 ${d4.label}.`;
  const why = d4 ? `Day 4 ${d4.label} has no options of its own` : 'Day 4 has no version yet';
  return `${why}, so these are the ${opts.length} options that go with Day 4 Version 1.`;
}

export function DayScreen({ n }: { n: number }) {
  const d = dayInfo(n);
  const s = summaries.value[n - 1];
  const has = s.stops.length > 0;
  const { eur, details, notes } = state.value;
  return (
    <>
      <header class="snow sub">
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
        <span class="eyebrow">Day {n} · {d.date} · {s.version}</span>
        <h1 class="h1 mid">{d.title}</h1>
        <span class="lead">{s.versionTitle}</span>
        <div class="chips">
          <span class="chip">Leave {fmt(s.leave)}</span>
          <span class="chip">Back {fmt(s.back)}</span>
          <span class="chip">Sunset {fmt(d.sunset)}</span>
        </div>
        {has && (
          <div class="route-row">
            <div class="routes">
              {s.routes.map((r) => (
                <a key={r.url} class="btn primary route" href={r.url} target="_blank" rel="noopener">
                  <Icon d={P.pin} size={18} />{r.label}
                </a>
              ))}
            </div>
            <button class="btn ghost" onClick={() => openSheet({ kind: 'versions', n })}>Versions</button>
          </div>
        )}
      </header>
      <div class="body wide">
        {!has && (
          <div class="col gap10">
            <h2 class="h2">Start from a ready-made version</h2>
            <p class="muted">{versionNote(n)}</p>
            {versionsFor(n, trip.versions, state.value.plans).map((v) => (
              <button key={v.id} class="tap ver-card" onClick={() => {
                applyVersion(n, v);
                showToast(`Day ${n} now uses ${v.label}: ${v.title}`);
              }}>
                <span class="label">{v.label}</span>
                <span class="title">{v.title}</span>
                <span class="muted">{v.desc}</span>
                <span class="meta">{versionMeta(v)} · Use this</span>
              </button>
            ))}
          </div>
        )}
        {has && (
          <div class="tl">
            <div class="tl-row"><span class="tl-time end">{fmt(s.leave)}</span><span class="tl-start">Leave {d.from}</span></div>
            {s.stops.map((v, i) => <StopRow key={v.uid} n={n} v={v} i={i} count={s.stops.length} />)}
            <div class="tl-row"><span class="tl-time end">{fmt(s.back)}</span><span class="tl-end">Arrive {d.to}</span></div>
          </div>
        )}
        {s.dayWarns.map((w) => <span key={w} class="warn"><Icon d={P.warn} size={15} stroke={2.2} />{w}</span>)}
        <button class="btn dashed" onClick={() => openActivities(d.area)}><Icon d={P.plus} size={18} stroke={2.4} />Add activity</button>
        {has && (
          <div class="card gap4">
            <div class="spread"><h3 class="h3">Cost per person</h3><b class="big-num">CHF {money(s.total)}</b></div>
            <p class="small m0">Tickets only, no parking or fuel. Euro prices at {eurText(eur)}.</p>
            {s.noPass > 0 && <p class="small m0 warn-text">{noPassText(s.noPass, details.noPassName)}</p>}
          </div>
        )}
        <div class="card">
          <label for={`note-${n}`} class="h3">Day notes</label>
          <textarea id={`note-${n}`} class="field" value={notes[n] ?? ''} placeholder="Parking, who drives, anything to remember…"
            onInput={(e) => setNote(n, e.currentTarget.value)} />
        </div>
        <div class="card gap4">
          <h3 class="h3">Check this morning</h3>
          {d.checks.map((c) => (
            <a key={c.url} class="link-row" href={c.url} target="_blank" rel="noopener">{c.label}<Icon d={P.ext} size={16} /></a>
          ))}
        </div>
      </div>
    </>
  );
}
