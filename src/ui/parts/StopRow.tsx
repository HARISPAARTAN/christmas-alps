import type { StopView } from '../../model/day';
import { changeStop, moveStopAt, removeStopUid } from '../../store/actions';
import { expanded, push, showToast } from '../uistate';
import { Icon, P } from '../icons';

export function StopRow({ n, v, i, count }: { n: number; v: StopView; i: number; count: number }) {
  const open = expanded.value === v.uid;
  return (
    <div class="tl-row">
      <span class="tl-time">{v.time}</span>
      <div class={`tl-stop${v.warns.length ? ' has-warn' : ''}`}>
        {v.walkNote && <span class="small">Walk from the previous stop</span>}
        <button class="tap stop-card" aria-expanded={open} onClick={() => { expanded.value = open ? null : v.uid; }}>
          <span class="stop-head"><span class="stop-name">{v.name}</span><span class="stop-cost">{v.cost}</span></span>
          <span class="small">{v.meta}</span>
          {v.warns.map((w) => <span key={w} class="warn"><Icon d={P.warn} size={15} stroke={2.2} />{w}</span>)}
        </button>
        {open && (
          <div class="editor">
            <div class="ed-row">
              <span class="muted">Start</span>
              <div class="stepper">
                <button class="step" aria-label={`15 minutes earlier: ${v.name}`} onClick={() => changeStop(n, v.uid, 'earlier')}>−15</button>
                <b>{v.time}</b>
                <button class="step" aria-label={`15 minutes later: ${v.name}`} onClick={() => changeStop(n, v.uid, 'later')}>+15</button>
              </div>
            </div>
            <div class="ed-row">
              <span class="muted">Time there</span>
              <div class="stepper">
                <button class="step" aria-label={`15 minutes shorter: ${v.name}`} disabled={v.dur <= 15} onClick={() => changeStop(n, v.uid, 'shorter')}>−15</button>
                <b>{v.durText}</b>
                <button class="step" aria-label={`15 minutes longer: ${v.name}`} disabled={v.dur >= 720} onClick={() => changeStop(n, v.uid, 'longer')}>+15</button>
              </div>
            </div>
            {i > 0 && (
              <button class="tap ed-row" onClick={() => changeStop(n, v.uid, 'walk')}>
                <span class="muted">Get there by</span>
                <span class={`pill${v.walking ? ' on' : ''}`}>{v.walking ? 'Walking' : 'Driving'}</span>
              </button>
            )}
            <div class="ed-grid">
              <button class="step" aria-label={`Move ${v.name} up`} disabled={i === 0} onClick={() => moveStopAt(n, i, -1)}>Move up</button>
              <button class="step" aria-label={`Move ${v.name} down`} disabled={i === count - 1} onClick={() => moveStopAt(n, i, 1)}>Down</button>
              <button class="step" disabled={!v.known} onClick={() => push({ s: 'act', id: v.act })}>Details</button>
              <button class="step danger" aria-label={`Remove ${v.name}`} onClick={() => {
                removeStopUid(n, v.uid);
                expanded.value = null;
                showToast(`Removed ${v.name}`);
              }}>Remove</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
