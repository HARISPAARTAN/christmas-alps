import { openDay, toast } from '../uistate';

export function ToastHost() {
  const t = toast.value;
  return (
    <div class="toast-slot" role="status" aria-live="polite">
      {t && (
        <div class="toast">
          <span>{t.text}</span>
          {t.undo && <button class="toast-btn" onClick={() => { const u = t.undo!; toast.value = null; u(); }}>Undo</button>}
          {t.day != null && <button class="toast-btn" onClick={() => openDay(t.day!)}>Open Day {t.day}</button>}
        </div>
      )}
    </div>
  );
}
