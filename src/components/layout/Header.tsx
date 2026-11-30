/**
 * Airmen Mess — top header bar (Office Management style):
 * mobile hamburger + active page title on the left, user chip on the right.
 * Brand, navigation, Install App and Settings live in the Sidebar.
 */

import React from 'react';
import { LogOut, Menu, User as UserIcon } from 'lucide-react';
import { CURRENT_USER_KEY, loadCurrentUser, type CurrentUser } from '../../utils/userStore';
import { loadProfile, subscribeProfile, type MessProfile } from '../../services/profile';

const AUTH_STORAGE_KEY = 'airmenmess_auth_v1';

export function logoutSession(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
  localStorage.removeItem(CURRENT_USER_KEY);
  window.location.reload();
}

interface HeaderProps {
  title: string;
  onOpenMobileSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({ title, onOpenMobileSidebar }) => {
  const [currentUser] = React.useState<CurrentUser | null>(() => loadCurrentUser());
  const [profile, setProfile] = React.useState<MessProfile>(() => loadProfile());

  React.useEffect(() => subscribeProfile(() => setProfile(loadProfile())), []);

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 backdrop-blur-md px-4 py-2.5 no-print">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700/60 cursor-pointer"
            title="Open Menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 truncate">
              {profile.messName} · {profile.base}
            </p>
            <h1 className="font-extrabold text-base tracking-tight text-slate-900 dark:text-slate-100 truncate">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {currentUser && (
            <div
              title={`Signed in as ${currentUser.rank ? `${currentUser.rank} ` : ''}${currentUser.name} (${currentUser.bdNo})`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700/60"
            >
              <UserIcon className="w-3.5 h-3.5 text-teal-600 dark:text-teal-300 shrink-0" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 hidden sm:inline max-w-[140px] truncate">
                {currentUser.rank ? `${currentUser.rank} ` : ''}
                {currentUser.name}
              </span>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 sm:hidden max-w-[70px] truncate">
                {currentUser.name}
              </span>
            </div>
          )}
          <button
            onClick={logoutSession}
            aria-label="Logout"
            title="Logout"
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800/80 hover:bg-red-500/15 text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-300 border border-slate-300 dark:border-slate-700/60 hover:border-red-500/40 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
