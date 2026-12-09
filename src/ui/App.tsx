import { storageProblem } from '../store/store';
import { stack, tab, viewKey } from './uistate';
import { BottomBar } from './parts/BottomBar';
import { SheetHost } from './parts/SheetHost';
import { ToastHost } from './parts/ToastHost';
import { PlanScreen } from './screens/PlanScreen';
import { DayScreen } from './screens/DayScreen';
import { ActivitiesScreen } from './screens/ActivitiesScreen';
import { ActivityScreen } from './screens/ActivityScreen';
import { AddOwnScreen } from './screens/AddOwnScreen';
import { ChecklistScreen } from './screens/ChecklistScreen';
import { MoreScreen } from './screens/MoreScreen';

function Current() {
  const top = stack.value.at(-1);
  if (top?.s === 'day') return <DayScreen n={top.n} />;
  if (top?.s === 'act') return <ActivityScreen id={top.id} />;
  if (top?.s === 'add') return <AddOwnScreen />;
  switch (tab.value) {
    case 'acts': return <ActivitiesScreen />;
    case 'check': return <ChecklistScreen />;
    case 'more': return <MoreScreen />;
    default: return <PlanScreen />;
  }
}

export function App() {
  return (
    <div class="app">
      {storageProblem.value && <div class="banner" role="alert">{storageProblem.value}</div>}
      <main class="screen" key={viewKey(stack.value.at(-1), tab.value)}>
        <Current />
      </main>
      <BottomBar />
      <SheetHost />
      <ToastHost />
    </div>
  );
}
