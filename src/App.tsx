import { AppShell } from './components/AppShell';
import { DashboardTab } from './features/dashboard/DashboardTab';
import { MealsTab } from './features/meals/MealsTab';
import { ProgressTab } from './features/progress/ProgressTab';
import { SettingsModal } from './features/settings/SettingsModal';
import { AppProvider, useApp } from './state/AppContext';
import { TimerProvider } from './state/TimerContext';

function MainTabs() {
  const { activeTab } = useApp();
  return (
    <AppShell>
      {activeTab === 'dashboard' && <DashboardTab />}
      {activeTab === 'progress' && <ProgressTab />}
      {activeTab === 'meals' && <MealsTab />}
      {activeTab !== 'dashboard' && activeTab !== 'progress' && activeTab !== 'meals' && (
        <div className="rounded-2xl border border-[#DFE7E2] bg-white p-6 dark:border-[#21352D] dark:bg-[#121E19]">
          Đang xây dựng module: <strong>{activeTab}</strong>
        </div>
      )}
      <SettingsModal />
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <TimerProvider>
        <MainTabs />
      </TimerProvider>
    </AppProvider>
  );
}
