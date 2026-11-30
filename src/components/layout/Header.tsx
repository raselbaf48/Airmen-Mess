import React from 'react';
import { LogOut, User as UserIcon, Download } from 'lucide-react';
import { bafLogoSrc } from '../../assets/bafLogo';
import { CURRENT_USER_KEY, CurrentUser, loadCurrentUser } from '../../utils/userStore';
import { canInstallApp, promptInstallApp, subscribeInstallAvailability } from '../../utils/pwa';

const AUTH_STORAGE_KEY = 'airmenmess_auth_v1';

export const Header: React.FC = () => {
  const [currentUser] = React.useState<CurrentUser | null>(() => loadCurrentUser());

  // PWA install: show the button only while the browser offers installation.
  const [installable, setInstallable] = React.useState<boolean>(() => canInstallApp());
  React.useEffect(() => subscribeInstallAvailability(() => setInstallable(canInstallApp())), []);

  const handleLogout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 border-b border-slate-800 backdrop-blur-md px-4 py-2.5 transition-colors no-print">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5 select-none">
          <img
            src={bafLogoSrc}
            alt="Bangladesh Air Force"
            className="h-10 w-auto"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-teal-300 via-teal-100 to-white bg-clip-text text-transparent">
                Airmen Mess
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Airmen&apos;s Mess · BAF Base ZHR · Block 182, Room 05
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Install App (PWA) */}
          {installable && (
            <button
              onClick={() => { void promptInstallApp(); }}
              title="Install Airmen Mess as an app"
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-full transition shadow-lg shadow-teal-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          )}

          {/* Current login-gate user */}
          {currentUser && (
            <div
              title={`Signed in as ${currentUser.rank ? `${currentUser.rank} ` : ''}${currentUser.name} (${currentUser.bdNo})`}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/60"
            >
              <UserIcon className="w-3.5 h-3.5 text-teal-300 shrink-0" />
              <span className="text-xs font-medium text-slate-200 hidden sm:inline max-w-[140px] truncate">
                {currentUser.rank ? `${currentUser.rank} ` : ''}
                {currentUser.name}
              </span>
              <span className="text-xs font-medium text-slate-200 sm:hidden max-w-[70px] truncate">
                {currentUser.name}
              </span>
            </div>
          )}

          {/* Logout — back to the login gate */}
          <button
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-red-500/15 text-slate-300 hover:text-red-300 border border-slate-700/60 hover:border-red-500/40 transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
