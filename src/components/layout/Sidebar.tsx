/**
 * Airmen Mess — left sidebar, modelled on the Office Management app:
 * permanent collapsible sidebar on desktop, slide-in drawer on mobile,
 * grouped sections, Settings + Install App + user profile at the bottom.
 */

import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Layers,
  Wallet,
  Receipt,
  Settings,
  LogOut,
  User,
  X,
  PanelLeftClose,
  PanelLeft,
  Download,
  FolderDown,
} from 'lucide-react';
import { bafLogoSrc } from '../../assets/bafLogo';
import { loadProfile, subscribeProfile, type MessProfile } from '../../services/profile';
import { loadCurrentUser, type CurrentUser } from '../../utils/userStore';
import { canInstallApp, promptInstallApp, subscribeInstallAvailability } from '../../utils/pwa';

export type AppTab = 'dashboard' | 'parade-state' | 'nominal' | 'fund' | 'combined-bill' | 'downloads';

export const TAB_TITLES: Record<AppTab, string> = {
  dashboard: 'Dashboard',
  'parade-state': 'Parade State',
  nominal: 'Nominal Roll',
  fund: 'Fund — Room & Washroom Fund',
  'combined-bill': 'Combined Bill',
  downloads: 'Downloads',
};

interface SidebarProps {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  memberCount: number;
  dueCount: number;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  memberCount,
  dueCount,
  onOpenSettings,
  onLogout,
}) => {
  const [profile, setProfile] = React.useState<MessProfile>(() => loadProfile());
  const [currentUser] = React.useState<CurrentUser | null>(() => loadCurrentUser());
  const [installable, setInstallable] = React.useState<boolean>(() => canInstallApp());

  React.useEffect(() => subscribeProfile(() => setProfile(loadProfile())), []);
  React.useEffect(
    () => subscribeInstallAvailability(() => setInstallable(canInstallApp())),
    []
  );

  const handleSelect = (tab: AppTab) => {
    setActiveTab(tab);
    setMobileOpen(false);
    try {
      window.scrollTo({ top: 0 });
    } catch {
      // noop
    }
  };

  const renderNavButton = (
    tab: AppTab,
    icon: React.ReactNode,
    label: string,
    badge?: React.ReactNode,
    forceExpanded = false
  ) => {
    const isCollapsed = forceExpanded ? false : collapsed;
    const isActive = activeTab === tab;
    return (
      <button
        type="button"
        key={tab}
        onClick={() => handleSelect(tab)}
        title={label}
        className={`relative flex items-center ${
          isCollapsed
            ? 'w-10 h-10 mx-auto justify-center p-0'
            : 'w-full justify-between px-3 py-2.5'
        } rounded-xl text-xs font-bold transition active:scale-[0.98] cursor-pointer ${
          isActive
            ? 'bg-gradient-to-r from-[#059669] to-[#0d9488] text-white shadow-md shadow-emerald-600/25 border border-emerald-500/40'
            : 'bg-white dark:bg-[#084228]/50 text-slate-700 dark:text-emerald-100 hover:bg-emerald-50/80 dark:hover:bg-[#0b4a2d] hover:text-emerald-950 dark:hover:text-white border border-[#d6eadf] dark:border-[#0d5635]/50 hover:border-emerald-300 dark:hover:border-[#11643d]'
        }`}
      >
        <span className="flex items-center min-w-0">
          <span className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-600 dark:text-emerald-300'}`}>{icon}</span>
          {!isCollapsed && <span className="ml-3 truncate">{label}</span>}
        </span>
        {!isCollapsed && badge}
      </button>
    );
  };

  const sectionLabel = (text: string, isCollapsed: boolean) =>
    !isCollapsed ? (
      <div className="px-1.5 py-1 text-[11px] font-black uppercase tracking-widest text-[#059669] dark:text-emerald-200/55">
        {text}
      </div>
    ) : null;

  const renderContent = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    return (
      <div className="flex flex-col h-full overflow-hidden">
        {/* Brand header */}
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2.5 py-3 px-2 bg-[#e4f3eb] dark:bg-[#052818] border-b border-[#cde7d8] dark:border-[#0d4f31] shrink-0">
            <img src={bafLogoSrc} alt="Bangladesh Air Force" className="h-9 w-auto" />
            {!isMobileDrawer && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="hidden lg:flex items-center justify-center w-10 h-10 rounded-xl bg-white text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-[#d6eadf] hover:border-emerald-300 transition cursor-pointer"
                title="Expand Sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between h-16 px-3.5 bg-[#e4f3eb] dark:bg-[#052818] border-b border-[#cde7d8] dark:border-[#0d4f31] shrink-0">
            <div className="flex items-center space-x-2.5 min-w-0 overflow-hidden">
              <img src={bafLogoSrc} alt="Bangladesh Air Force" className="h-10 w-auto shrink-0" />
              <div className="leading-tight truncate">
                <div className="font-black text-sm tracking-wide text-slate-900 dark:text-white truncate">
                  {profile.messName}
                </div>
                <div className="text-[10px] font-bold text-[#059669] dark:text-amber-400 uppercase tracking-wider truncate">
                  {profile.base} · Block {profile.block}, Room {profile.room}
                </div>
              </div>
            </div>
            {!isMobileDrawer && (
              <button
                type="button"
                onClick={() => setCollapsed(true)}
                className="hidden lg:flex items-center justify-center shrink-0 w-8 h-8 rounded-lg bg-white/90 border border-[#d6eadf] text-slate-600 hover:text-emerald-700 hover:bg-white transition cursor-pointer"
                title="Collapse Sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
            {isMobileDrawer && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center shrink-0 w-8 h-8 rounded-lg bg-white/90 border border-[#d6eadf] text-slate-600 hover:text-slate-900 transition cursor-pointer"
                title="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-2 py-3 space-y-2.5' : 'px-3 py-4 space-y-4'}`}>
          <div>
            {sectionLabel('Overview', isCollapsed)}
            <div className={isCollapsed ? 'space-y-1.5' : 'mt-1.5 space-y-1.5'}>
              {renderNavButton('dashboard', <LayoutDashboard className="w-4 h-4" />, 'Dashboard', undefined, isMobileDrawer)}
              {renderNavButton('parade-state', <ClipboardList className="w-4 h-4" />, 'Parade State', undefined, isMobileDrawer)}
            </div>
          </div>

          <div className={isCollapsed ? 'pt-2.5 border-t border-[#cde7d8] dark:border-[#0d4f31]/60' : 'pt-2 border-t border-[#cde7d8]/80 dark:border-[#0d4f31]/40'}>
            {sectionLabel('Members', isCollapsed)}
            <div className={isCollapsed ? 'space-y-1.5' : 'mt-1.5 space-y-1.5'}>
              {renderNavButton(
                'nominal',
                <Layers className="w-4 h-4" />,
                'Nominal Roll',
                <span
                  className={`px-2 py-0.5 text-[10px] rounded-full font-black ${
                    activeTab === 'nominal' ? 'bg-white/25 text-white' : 'bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200'
                  }`}
                >
                  {memberCount}
                </span>,
                isMobileDrawer
              )}
            </div>
          </div>

          <div className={isCollapsed ? 'pt-2.5 border-t border-[#cde7d8] dark:border-[#0d4f31]/60' : 'pt-2 border-t border-[#cde7d8]/80 dark:border-[#0d4f31]/40'}>
            {sectionLabel('Mess Bill', isCollapsed)}
            <div className={isCollapsed ? 'space-y-1.5' : 'mt-1.5 space-y-1.5'}>
              {renderNavButton('fund', <Wallet className="w-4 h-4" />, 'Fund', undefined, isMobileDrawer)}
              {!isCollapsed && (
                <p className="px-3 text-[10px] text-slate-500 dark:text-emerald-200/50 -mt-0.5">Room &amp; Washroom Fund</p>
              )}
              {renderNavButton(
                'combined-bill',
                <Receipt className="w-4 h-4" />,
                'Combined Bill',
                dueCount > 0 ? (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] rounded-md font-bold ${
                      activeTab === 'combined-bill' ? 'bg-white/25 text-white' : 'bg-red-600 text-white'
                    }`}
                  >
                    {dueCount} Due
                  </span>
                ) : undefined,
                isMobileDrawer
              )}
            </div>
          </div>
        </div>

        {/* Current user */}
        {currentUser && !isCollapsed && (
          <div className="px-3 py-2 border-t border-[#cde7d8] dark:border-[#0d4f31] bg-[#e4f3eb]/60 dark:bg-[#052818] shrink-0">
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white dark:bg-[#083822]/70 border border-[#d6eadf] dark:border-[#0d5635]/60">
              <div className="flex items-center space-x-2.5 truncate">
                <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="truncate leading-tight">
                  <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {currentUser.rank ? `${currentUser.rank} ` : ''}
                    {currentUser.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 dark:text-emerald-300/80 truncate">{currentUser.bdNo}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer shrink-0 ml-2"
                title="Logout"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Downloads + Install + Settings */}
        <div className={`${isCollapsed ? 'px-2 py-2.5 space-y-2' : 'px-3 py-2 space-y-2'} border-t border-[#cde7d8] dark:border-[#0d4f31] bg-[#e4f3eb]/60 dark:bg-[#052818] shrink-0`}>
          <button
            type="button"
            onClick={() => handleSelect('downloads')}
            className={`flex items-center ${
              isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full justify-start px-3 py-2.5 space-x-2.5'
            } rounded-xl text-xs font-bold transition active:scale-[0.98] cursor-pointer ${
              activeTab === 'downloads'
                ? 'bg-gradient-to-r from-[#059669] to-[#0d9488] text-white shadow-md shadow-emerald-600/25 border border-emerald-500/40'
                : 'bg-white dark:bg-[#083822]/70 border border-[#d6eadf] dark:border-[#0d5635]/60 text-slate-700 dark:text-emerald-100 hover:text-emerald-950 dark:hover:text-white hover:bg-emerald-50 dark:hover:bg-[#0b4a2d] hover:border-emerald-300'
            }`}
            title="Downloads"
          >
            <FolderDown className={`w-4 h-4 shrink-0 ${activeTab === 'downloads' ? 'text-white' : 'text-slate-600 dark:text-emerald-300'}`} />
            {!isCollapsed && <span>Downloads</span>}
          </button>
          {installable && (
            <button
              type="button"
              onClick={() => {
                void promptInstallApp();
              }}
              className={`flex items-center ${
                isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full justify-start px-3 py-2.5 space-x-2.5'
              } rounded-xl bg-white dark:bg-[#083822]/70 border border-[#d6eadf] dark:border-[#0d5635]/60 text-slate-700 hover:text-emerald-950 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-bold transition active:scale-[0.98] cursor-pointer`}
              title="Install App"
            >
              <Download className="w-4 h-4 text-slate-600 dark:text-emerald-300 shrink-0" />
              {!isCollapsed && <span>Install App</span>}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenSettings();
            }}
            className={`flex items-center ${
              isCollapsed ? 'w-10 h-10 mx-auto justify-center p-0' : 'w-full justify-start px-3 py-2.5 space-x-2.5'
            } rounded-xl bg-white dark:bg-[#083822]/70 border border-[#d6eadf] dark:border-[#0d5635]/60 text-slate-700 hover:text-emerald-950 hover:bg-emerald-50 hover:border-emerald-300 text-xs font-bold transition active:scale-[0.98] cursor-pointer`}
            title="Settings"
          >
            <Settings className="w-4 h-4 text-slate-600 dark:text-emerald-300 shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </button>
          {isCollapsed && (
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center w-10 h-10 mx-auto justify-center p-0 rounded-xl bg-white dark:bg-[#083822]/70 border border-[#d6eadf] dark:border-[#0d5635]/60 text-slate-700 hover:text-rose-600 hover:bg-rose-50 text-xs font-bold transition cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isCollapsed && (
          <div className="px-3 py-2 bg-[#dff0e7] dark:bg-[#042013] border-t border-[#cde7d8] dark:border-[#093c24] shrink-0">
            <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-emerald-300/60">
              <span className="font-semibold truncate">{profile.messName}</span>
              <span className="text-[10px] text-[#059669] font-mono font-bold">v2.0</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 hidden lg:flex flex-col bg-[#ebf7f1] dark:bg-[#083822] text-slate-800 dark:text-white border-r border-[#cde7d8] dark:border-[#0d4f31] transition-[width] duration-300 select-none no-print ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-50 lg:hidden no-print"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-[60] flex flex-col w-72 max-w-[85vw] bg-[#ebf7f1] dark:bg-[#083822] text-slate-800 dark:text-white border-r border-[#cde7d8] dark:border-[#0d4f31] shadow-xl select-none lg:hidden no-print transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderContent(true)}
      </aside>
    </>
  );
};
