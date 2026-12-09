import { go, tab, type Tab } from '../uistate';
import { Icon, P } from '../icons';

const TABS: [Tab, string, string][] = [
  ['plan', 'Plan', P.plan],
  ['acts', 'Activities', P.acts],
  ['check', 'Checklist', P.check],
  ['more', 'More', P.more],
];

export function BottomBar() {
  return (
    <nav class="tabs" aria-label="Main">
      {TABS.map(([id, label, icon]) => (
        <button key={id} aria-current={tab.value === id ? 'page' : undefined} onClick={() => go(id)}>
          <Icon d={icon} />
          {label}
        </button>
      ))}
    </nav>
  );
}
