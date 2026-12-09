import { useState } from 'preact/hooks';
import { state } from '../../store/store';
import { addCheck, toggleCheck } from '../../store/actions';

export function ChecklistScreen() {
  const [text, setText] = useState('');
  const checks = state.value.checks;
  const done = checks.filter((c) => c.done).length;
  const pct = Math.round((done * 100) / Math.max(1, checks.length));
  const add = (e: Event) => {
    e.preventDefault();
    if (addCheck(text)) setText('');
  };
  return (
    <>
      <header class="snow">
        <h1 class="h1">Checklist</h1>
        <span class="lead">{done} of {checks.length} done</span>
        <div class="bar" role="progressbar" aria-label="Done" aria-valuemin={0} aria-valuemax={checks.length} aria-valuenow={done}>
          <div style={{ width: `${pct}%` }} />
        </div>
      </header>
      <div class="body gap8">
        {checks.map((c) => (
          <label key={c.id} class={`check-item${c.done ? ' done' : ''}`}>
            <input type="checkbox" checked={c.done} onChange={() => toggleCheck(c.id)} />
            <span class="txt"><span class="text">{c.text}</span><span class="tiny m0">{c.when}</span></span>
          </label>
        ))}
        <form class="add-row" onSubmit={add}>
          <label class="grow">
            <span class="vh">New task</span>
            <input class="field" value={text} placeholder="Add a task" onInput={(e) => setText(e.currentTarget.value)} />
          </label>
          <button class="btn dark" type="submit">Add</button>
        </form>
      </div>
    </>
  );
}
