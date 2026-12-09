import { plannedText, statusText } from '../../model/activities';
import { actMapsUrl } from '../../model/maps';
import { areaById } from '../../data';
import { lookup } from '../../store/store';
import { planned } from '../ctx';
import { back, openSheet } from '../uistate';
import { BADGE, Icon, P } from '../icons';
import { Thumb } from '../parts/Thumb';

export function ActivityScreen({ id }: { id: string }) {
  const a = lookup(id);
  if (!a) {
    return (
      <>
        <header class="snow sub">
          <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} stroke={2.2} /></button>
          <h1 class="h1 mid">Unknown place</h1>
        </header>
        <div class="body"><p class="muted">This place is no longer in the app’s data. You can remove it from your day.</p></div>
      </>
    );
  }
  const ar = areaById(a.area);
  const days = planned.value.get(a.id);
  const [bg, fg] = BADGE[a.status];
  return (
    <>
      <div class="hero">
        <Thumb a={a} size="hero" />
        <button class="icon-btn" aria-label="Back" onClick={back}><Icon d={P.back} size={22} stroke={2.2} /></button>
        {a.photo && (
          <a class="credit" href={a.photo.page} target="_blank" rel="noopener">Photo: {a.photo.author} · {a.photo.licence}</a>
        )}
      </div>
      <div class="body">
        <span class="kicker">{ar?.name} · {ar?.when}</span>
        <h1 class="h1 mid">{a.name}</h1>
        <div class="badges">
          <span class="badge lg" style={{ background: bg, color: fg }}>{statusText(a, ar)}</span>
          {days && <span class="badge lg planned">{plannedText(days)}</span>}
        </div>
        <p class="desc">{a.desc}</p>
        <div class="card facts">
          <div class="fact"><span>Price per person</span><span class="b14">{a.price}{a.est ? ' (check)' : ''}</span></div>
          {a.student && <div class="fact"><span>Students</span><span>{a.student}</span></div>}
          <div class="fact"><span>Time needed</span><span>{a.durText}</span></div>
          <div class="fact"><span>Hours</span><span>{a.hours}</span></div>
          {a.note && <div class="fact"><span>Note</span><span>{a.note}</span></div>}
        </div>
        <button class="btn primary big" onClick={() => openSheet({ kind: 'addto', actId: a.id })}>
          <Icon d={P.plus} size={18} stroke={2.4} />Add to a day
        </button>
        <div class="row">
          <a class="btn outline" href={actMapsUrl(a)} target="_blank" rel="noopener">Open in Google Maps</a>
          {a.book && <a class="btn outline" href={a.book} target="_blank" rel="noopener">Book or official page</a>}
        </div>
        {a.src && <a class="small" href={a.src} target="_blank" rel="noopener">Where this information comes from</a>}
      </div>
    </>
  );
}
