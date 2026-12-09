import { useState } from 'preact/hooks';
import { blankForm, type OwnForm } from '../../model/activities';
import { areaById, trip } from '../../data';
import { saveOwn } from '../../store/actions';
import { area, back, filter, replaceTop, search, showToast } from '../uistate';
import { Icon, P } from '../icons';

export function AddOwnScreen() {
  const [form, setForm] = useState<OwnForm>(() => blankForm(area.value));
  const [err, setErr] = useState('');
  const set = (k: keyof OwnForm) => (e: Event) => {
    setForm({ ...form, [k]: (e.currentTarget as HTMLInputElement).value });
    setErr('');
  };
  const save = () => {
    const r = saveOwn(form);
    if (typeof r === 'string') {
      setErr(r);
      return;
    }
    area.value = r.area;
    search.value = '';
    filter.value = 'all';
    replaceTop({ s: 'act', id: r.id });
    showToast(`Saved in ${areaById(r.area)?.name ?? 'your list'}`);
  };
  return (
    <>
      <header class="snow sub">
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
        <h1 class="h1 mid">Add your own activity</h1>
        <span class="lead">For anything that isn’t in the list yet</span>
      </header>
      <div class="body wide">
        <label class="form-label">Name
          <input class="field" value={form.name} placeholder="e.g. Fondue at Chalet du Lac" onInput={set('name')} />
        </label>
        <div class="form-label">
          <span id="own-area">Area</span>
          <div class="choices" role="group" aria-labelledby="own-area">
            {trip.areas.map((a) => (
              <button key={a.id} class="choice" aria-pressed={form.area === a.id} onClick={() => setForm({ ...form, area: a.id })}>{a.name}</button>
            ))}
          </div>
        </div>
        <div class="grid2">
          <label class="form-label">Price per person, CHF
            <input class="field" inputMode="decimal" value={form.price} placeholder="Empty if free" onInput={set('price')} />
          </label>
          <label class="form-label">Time there, min
            <input class="field" inputMode="numeric" value={form.dur} onInput={set('dur')} />
          </label>
        </div>
        <label class="form-label">Google Maps link
          <input class="field" type="url" value={form.link} placeholder="Paste from Share → Copy link" onInput={set('link')} />
          <span class="hint">In Google Maps, open the place, tap Share, then Copy link.</span>
        </label>
        <label class="form-label">Notes
          <textarea class="field" value={form.note} placeholder="Hours, booking, anything useful" onInput={set('note')} />
        </label>
        {err && <p class="error" role="alert">{err}</p>}
        <button class="btn primary big" onClick={save}>Save activity</button>
      </div>
    </>
  );
}
