/**
 * Airmen Mess — monthly mess bill for Block 182, Room 05, BAF Base ZHR.
 * Layout modelled on the Office Management app: left sidebar with
 * Dashboard, Parade State, Nominal Roll, Fund (Room & Washroom Fund) and
 * Combined Bill, plus a Settings hub with the same options.
 * Local-first: access is gated by the login portal (master + approved
 * members); the bill data itself is one shared dataset for the room.
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Header, logoutSession } from './components/layout/Header';
import { Sidebar, TAB_TITLES, type AppTab } from './components/layout/Sidebar';
import { MessModule } from './components/mess/MessModule';
import { DashboardView } from './components/views/DashboardView';
import { ParadeStateView } from './components/views/ParadeStateView';
import { NominalRollView } from './components/views/NominalRollView';
import { FundView } from './components/views/FundView';
import { DownloadsView } from './components/views/DownloadsView';
import { SettingsModal, loadThemePref, THEME_KEY, type ThemePref } from './components/settings/SettingsModal';
import { LoginGate } from './components/auth/LoginGate';
import type { MessData } from './types';
import { loadMessData, saveMessData } from './services/messStorage';
import { activeMonthOf, monthStats, uniqueMembers } from './utils/messStats';

export const AUTH_STORAGE_KEY = 'airmenmess_auth_v1';

const MainShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [data, setData] = useState<MessData>(() => loadMessData());
  const [theme, setTheme] = useState<ThemePref>(() => loadThemePref());

  // Persist every mess-data change (single shared dataset for the room)
  useEffect(() => {
    saveMessData(data);
  }, [data]);

  const handleThemeChange = useCallback((next: ThemePref) => {
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // storage unavailable
    }
  }, []);

  const effectiveDark =
    theme === 'dark' ||
    (theme === 'system' &&
      !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches));

  // Class-based dark mode (same mechanism as Office Management):
  // the `dark` class on <html> drives every `dark:` variant in the app.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveDark);
  }, [effectiveDark]);

  const memberCount = useMemo(() => uniqueMembers(data).length, [data]);
  const dueCount = useMemo(() => {
    const month = activeMonthOf(data);
    return month ? monthStats(month).dueCount : 0;
  }, [data]);

  return (
    <div className="min-h-screen transition-colors bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        memberCount={memberCount}
        dueCount={dueCount}
        onOpenSettings={() => setSettingsOpen(true)}
        onLogout={logoutSession}
      />

      <div className={`flex min-h-screen flex-col transition-[padding] duration-300 ${collapsed ? 'lg:pl-[72px]' : 'lg:pl-64'}`}>
        <Header title={TAB_TITLES[activeTab]} onOpenMobileSidebar={() => setMobileOpen(true)} />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-6xl mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardView data={data} onChange={setData} onOpenBill={() => setActiveTab('combined-bill')} onOpenFund={() => setActiveTab('fund')} />
          )}
          {activeTab === 'parade-state' && <ParadeStateView data={data} onChange={setData} />}
          {activeTab === 'nominal' && <NominalRollView data={data} onChange={setData} />}
          {activeTab === 'fund' && <FundView />}
          {activeTab === 'combined-bill' && <MessModule data={data} onChange={setData} />}
          {activeTab === 'downloads' && <DownloadsView />}
        </main>
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        messData={data}
        onMessDataChange={setData}
        theme={theme}
        onThemeChange={handleThemeChange}
      />
    </div>
  );
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    () => localStorage.getItem(AUTH_STORAGE_KEY) === '1'
  );

  const handleAuthenticated = useCallback(() => {
    localStorage.setItem(AUTH_STORAGE_KEY, '1');
    setIsAuthenticated(true);
  }, []);

  if (!isAuthenticated) {
    return <LoginGate onAuthenticated={handleAuthenticated} />;
  }

  return <MainShell />;
}
