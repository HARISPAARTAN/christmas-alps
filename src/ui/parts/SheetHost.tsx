import { trip } from '../../data';
import { fmt, suggestStart } from '../../model/time';
import { versionsFor } from '../../model/plan';
import { buildKml, kmlDays } from '../../model/kml';
import { lookup, state } from '../../store/store';
import { addToDay, applyVersion, restorePlan } from '../../store/actions';
import { closeSheet, sheet, showToast } from '../uistate';
import { versionMeta } from '../text';
import { saveFile } from '../files';

function AddToSheet({ actId }: { actId: string }) {
  const name = lookup(actId)?.name ?? 'This place';
  return (
    <>
      <h2 class="h2" id="sheet-title">Add to which day?</h2>
      <p class="muted">{name} goes at the end of the day. You can move it after.</p>
      {trip.days.map((d) => (
        <button key={d.n} class="sheet-opt" onClick={() => {
          const t = addToDay(d.n, actId);
          closeSheet();
          showToast(`Added to Day ${d.n} at ${fmt(t)}`, d.n);
        }}>
          <span class="b">Day {d.n} · {d.date}</span>
          <span class="small">{d.title} · would start {fmt(suggestStart(state.value.plans[d.n].stops))}</span>
        </button>
      ))}
    </>
  );
}

function VersionSheet({ n }: { n: number }) {
  return (
    <>
      <h2 class="h2" id="sheet-title">Switch Day {n} to another version</h2>
      <p class="muted">This replaces the day’s stops and times. Notes stay.</p>
      {versionsFor(n, trip.versions, state.value.plans).map((v) => (
        <button key={v.id} class="sheet-opt" onClick={() => {
          const prev = state.value.plans[n];
          applyVersion(n, v);
          closeSheet();
          const text = `Day ${n} now uses ${v.label}: ${v.title}`;
          if (prev.stops.length) {
            showToast(text, undefined, 8000, () => {
              restorePlan(n, prev);
              showToast(`Day ${n} is back as it was`);
            });
          } else showToast(text);
        }}>
          <span class="b">{v.label} · {v.title}</span>
          <span class="small">{versionMeta(v)}</span>
        </button>
      ))}
    </>
  );
}

function MyMapsSheet() {
  const download = async () => {
    const kml = buildKml('Christmas in the Alps', kmlDays(trip.days, state.value.plans, lookup));
    const r = await saveFile('christmas-alps.kml', kml, 'application/vnd.google-earth.kml+xml');
    closeSheet();
    if (r !== 'cancelled') showToast(r === 'shared' ? 'Map file shared' : 'Map file saved to Downloads');
  };
  return (
    <>
      <h2 class="h2" id="sheet-title">Whole trip to Google My Maps</h2>
      <ol class="steps">
        <li>Download the trip map file below.</li>
        <li>On a computer, open google.com/mymaps and create a new map.</li>
        <li>Click Import and choose the file. Each day comes in with its own colour.</li>
        <li>On your phone: Google Maps → Saved → Maps → Christmas in the Alps.</li>
      </ol>
      <button class="btn primary" onClick={download}>Download christmas-alps.kml</button>
    </>
  );
}

export function SheetHost() {
  const s = sheet.value;
  if (!s) return null;
  return (
    <div class="sheet-wrap">
      <button class="sheet-scrim" aria-label="Close" onClick={closeSheet} />
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
        <div class="grip" />
        {s.kind === 'addto' && <AddToSheet actId={s.actId} />}
        {s.kind === 'versions' && <VersionSheet n={s.n} />}
        {s.kind === 'mymaps' && <MyMapsSheet />}
        <button class="btn link" onClick={closeSheet}>Cancel</button>
      </div>
    </div>
  );
}
