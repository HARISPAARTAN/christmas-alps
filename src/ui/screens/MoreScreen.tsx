import { trip } from '../../data';
import { parseBackup, toBackup } from '../../model/backup';
import { initialState, state } from '../../store/store';
import { changeEur, replaceAll, setDetails } from '../../store/actions';
import { openSheet, showToast } from '../uistate';
import { pickTextFile, saveFile } from '../files';
import { eurText } from '../text';

export function MoreScreen() {
  const s = state.value;
  const credits = trip.acts.filter((a) => a.photo);
  const backup = async () => {
    const r = await saveFile('trip-backup.json', toBackup(state.value), 'application/json');
    if (r !== 'cancelled') showToast(r === 'shared' ? 'Backup shared' : 'Backup saved to Downloads');
  };
  const restore = async () => {
    const text = await pickTextFile('.json,application/json');
    if (text == null) return;
    const r = parseBackup(text, initialState());
    if (!r.ok) {
      showToast(`Nothing changed. ${r.error}`, undefined, 7000);
      return;
    }
    const prev = state.value;
    replaceAll(r.state);
    showToast('Backup restored', undefined, 8000, () => {
      replaceAll(prev);
      showToast('Your plan is back as it was');
    });
  };
  return (
    <>
      <header class="snow"><h1 class="h1">More</h1></header>
      <div class="body">
        <section class="card">
          <h2 class="h3">Google Maps</h2>
          <p class="muted">Put the whole trip, every day with its own colour, into Google My Maps. It then shows in the Maps app under Saved → Maps.</p>
          <button class="btn primary" onClick={() => openSheet({ kind: 'mymaps' })}>Export whole trip for My Maps</button>
        </section>
        <section class="card">
          <h2 class="h3">Trip details</h2>
          <p class="muted">Kept only on this phone and in your backup file.</p>
          <label class="form-label">Farm address
            <input class="field" autocomplete="off" value={s.details.farmAddress} placeholder="Street and number, from the host"
              onInput={(e) => setDetails({ farmAddress: e.currentTarget.value })} />
            <span class="hint">Every route uses it once it’s filled in.</span>
          </label>
          <label class="form-label">Name of the person without the Mont Blanc pass
            <input class="field" autocomplete="off" value={s.details.noPassName}
              onInput={(e) => setDetails({ noPassName: e.currentTarget.value })} />
          </label>
          <label class="form-label">Booking notes
            <textarea class="field" value={s.details.bookingNotes} onInput={(e) => setDetails({ bookingNotes: e.currentTarget.value })} />
          </label>
        </section>
        <section class="card">
          <h2 class="h3">Your data</h2>
          <p class="muted">Your plan is saved only on this phone. Keep a backup file in case Chrome’s data is cleared.</p>
          <div class="row">
            <button class="btn outline" onClick={backup}>Back up</button>
            <button class="btn outline" onClick={restore}>Restore</button>
          </div>
        </section>
        <section class="card">
          <div class="set-row">
            <span>Euro rate</span>
            <div class="stepper">
              <button class="step" aria-label="Lower rate" disabled={s.eur <= 0.5} onClick={() => changeEur(-0.01)}>−</button>
              <b>{eurText(s.eur)}</b>
              <button class="step" aria-label="Higher rate" disabled={s.eur >= 1.5} onClick={() => changeEur(0.01)}>+</button>
            </div>
          </div>
        </section>
        <details class="card">
          <summary class="h3">Photo credits ({credits.length})</summary>
          <ul class="credits">
            {credits.map((a) => (
              <li key={a.id}><a href={a.photo!.page} target="_blank" rel="noopener">{a.name}</a>: {a.photo!.author}, {a.photo!.licence}</li>
            ))}
          </ul>
        </details>
        <p class="tiny">Works offline once installed. Prices and hours from your trip guide, checked {trip.checkedOn}.</p>
      </div>
    </>
  );
}
