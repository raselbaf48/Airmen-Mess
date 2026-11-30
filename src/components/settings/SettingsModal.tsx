/**
 * Airmen Mess — Settings, modelled on the Office Management app:
 * a two-step hub (option grid → dedicated page with Back button).
 * Options: App Theme, User Management (same-to-same Office
 * UserManagementTab), Security & Passcode, Login History, and
 * Data Management. Office Profile was removed at the user's request.
 * Everything runs on Airmen Mess's local data (localStorage), and the
 * whole modal is light + dark optimized like Office Management.
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Settings,
  Palette,
  ShieldCheck,
  Lock,
  History,
  Database,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  Download,
  Upload,
  Trash2,
  Monitor,
  Sun,
  Moon,
  Check,
} from 'lucide-react';
import type { MessData } from '../../types';
import { loadProfile, saveProfile } from '../../services/profile';
import { MESS_DATA_KEY } from '../../services/messStorage';
import { FUND_KEY, loadFundEntries, saveFundEntries } from '../../services/fundStorage';
import {
  MASTER_ID,
  getMasterPin,
  setMasterPin,
  changeUserPin,
  loadLogins,
  clearLogins,
  loadCurrentUser,
} from '../../utils/userStore';
import { UserManagement } from './UserManagement';

export type ThemePref = 'system' | 'light' | 'dark';
export const THEME_KEY = 'airmenmess_theme_v1';

export function loadThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === 'light' || v === 'dark' || v === 'system') return v;
  } catch {
    // ignore
  }
  return 'dark';
}

type Section = 'theme' | 'users' | 'security' | 'history' | 'data';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  messData: MessData;
  onMessDataChange: (data: MessData) => void;
  theme: ThemePref;
  onThemeChange: (theme: ThemePref) => void;
}

const inputCls =
  'w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60';
const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  messData,
  onMessDataChange,
  theme,
  onThemeChange,
}) => {
  const [section, setSection] = useState<Section | null>(null);

  // Security state
  const currentUser = loadCurrentUser();
  const isMaster = currentUser?.bdNo === MASTER_ID;
  const [secCurrent, setSecCurrent] = useState('');
  const [secNew, setSecNew] = useState('');
  const [secConfirm, setSecConfirm] = useState('');
  const [secError, setSecError] = useState('');
  const [secSuccess, setSecSuccess] = useState('');

  // History state
  const [historyTick, setHistoryTick] = useState(0);
  const logins = useMemo(() => {
    void historyTick;
    return [...loadLogins()].reverse();
  }, [historyTick]);

  // Data state
  const [dataMsg, setDataMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleOpen = (next: Section) => {
    if (next === 'security') {
      setSecCurrent('');
      setSecNew('');
      setSecConfirm('');
      setSecError('');
      setSecSuccess('');
    }
    if (next === 'data') {
      setDataMsg('');
      setConfirmReset(false);
    }
    setSection(next);
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    setSecError('');
    setSecSuccess('');
    if (!currentUser) {
      setSecError('You are not logged in.');
      return;
    }
    if (secNew.length < 4) {
      setSecError('New PIN must be at least 4 characters.');
      return;
    }
    if (secNew !== secConfirm) {
      setSecError('New PIN and Confirm PIN do not match.');
      return;
    }
    if (isMaster) {
      if (secCurrent !== getMasterPin()) {
        setSecError('Current Master PIN is incorrect.');
        return;
      }
      setMasterPin(secNew);
      setSecSuccess('Master PIN updated. Use the new PIN at the Master portal from now on.');
    } else {
      const res = changeUserPin(currentUser.bdNo, secCurrent, secNew);
      if (!res.success) {
        setSecError(res.message);
        return;
      }
      setSecSuccess('Your PIN has been updated.');
    }
    setSecCurrent('');
    setSecNew('');
    setSecConfirm('');
  };

  const handleExport = () => {
    const payload = {
      app: 'airmen-mess',
      exportedAt: new Date().toISOString(),
      messData,
      fundEntries: loadFundEntries(),
      profile: loadProfile(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `airmen-mess-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDataMsg('Backup downloaded.');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const importedMess: MessData | undefined = parsed?.messData ?? parsed;
        if (!importedMess || !Array.isArray(importedMess.months)) {
          setDataMsg('Import failed: this file does not contain Airmen Mess bill data.');
          return;
        }
        onMessDataChange(importedMess);
        if (Array.isArray(parsed?.fundEntries)) {
          saveFundEntries(parsed.fundEntries);
        }
        if (parsed?.profile) {
          saveProfile({ ...loadProfile(), ...parsed.profile });
        }
        setDataMsg('Backup imported. Reload the app if the Fund page does not refresh.');
      } catch {
        setDataMsg('Import failed: invalid JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(MESS_DATA_KEY);
      localStorage.removeItem(FUND_KEY);
    } catch {
      // ignore
    }
    window.location.reload();
  };

  const sections: Array<{
    id: Section;
    label: string;
    description: string;
    icon: React.ReactNode;
    color: string;
  }> = [
    { id: 'theme', label: 'App Theme', description: 'Switch between System, Light & Dark appearance', icon: <Palette className="w-5 h-5" />, color: 'text-indigo-600 bg-indigo-100 dark:bg-indigo-950/80 dark:text-indigo-400' },
    { id: 'users', label: 'User Management', description: 'Manage accounts, roles, permissions & PIN resets', icon: <ShieldCheck className="w-5 h-5" />, color: 'text-purple-600 bg-purple-100 dark:bg-purple-950/80 dark:text-purple-400' },
    { id: 'security', label: 'Security & Passcode', description: 'Update your login PIN and account security controls', icon: <Lock className="w-5 h-5" />, color: 'text-amber-600 bg-amber-100 dark:bg-amber-950/80 dark:text-amber-400' },
    { id: 'history', label: 'Login History', description: 'Recent user login activity logs on this device', icon: <History className="w-5 h-5" />, color: 'text-sky-600 bg-sky-100 dark:bg-sky-950/80 dark:text-sky-400' },
    { id: 'data', label: 'Data Management', description: 'Backup, restore or reset the mess data', icon: <Database className="w-5 h-5" />, color: 'text-teal-600 bg-teal-100 dark:bg-teal-950/80 dark:text-teal-400' },
  ];
  const activeMeta = section ? sections.find((s) => s.id === section) : null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-md p-0 sm:p-8 no-print">
      <div className="w-full max-w-4xl h-full sm:h-[85vh] bg-slate-50 dark:bg-slate-900 border-0 sm:border border-slate-200 dark:border-slate-700 sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {!section ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 sm:px-8 py-4 sm:py-5 border-b border-slate-200 dark:border-slate-700/60 bg-white dark:bg-[#1e293b] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Settings className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-tight">Settings</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">Choose an option to configure</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition cursor-pointer shrink-0" title="Close Settings">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 sm:p-7">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 max-w-3xl mx-auto">
                {sections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleOpen(sec.id)}
                    className="group w-full flex items-center gap-4 p-4 rounded-2xl bg-white dark:bg-[#1e293b] hover:bg-slate-50 dark:hover:bg-slate-800/90 border border-slate-200/90 dark:border-slate-700/70 hover:border-emerald-400/70 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-md transition cursor-pointer text-left active:scale-[0.99]"
                  >
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${sec.color}`}>{sec.icon}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm sm:text-[15px] font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{sec.label}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{sec.description}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-[#1e293b]">
            <div className="flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 border-b border-slate-200 dark:border-slate-700/60 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setSection(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm transition cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" /> <span>Back</span>
                </button>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate leading-tight">{activeMeta?.label}</h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">{activeMeta?.description}</p>
                </div>
              </div>
              <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition cursor-pointer shrink-0" title="Close Settings">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50 dark:bg-slate-900">
              <div className={section === 'users' ? 'max-w-none' : 'max-w-2xl mx-auto'}>
                {/* User Management — same-to-same Office Management */}
                {section === 'users' && <UserManagement />}

                {/* App Theme */}
                {section === 'theme' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Theme preference is saved on this device and applies to the whole app — sidebar, tables, cards and modals.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(
                        [
                          { id: 'system', label: 'System (Default)', subtitle: 'Matches device light/dark mode automatically', icon: Monitor },
                          { id: 'dark', label: 'Dark Mode', subtitle: 'Deep slate appearance for low-light environments', icon: Moon },
                          { id: 'light', label: 'Light Mode', subtitle: 'Crisp high-contrast daylight appearance', icon: Sun },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const selected = theme === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onThemeChange(opt.id)}
                            className={`flex flex-col items-start gap-3 p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                              selected
                                ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-md shadow-emerald-500/10'
                                : 'border-slate-200 dark:border-slate-700/70 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-600'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selected ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                                <Icon className="w-5 h-5" />
                              </div>
                              {selected && (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                  <Check className="w-3 h-3" /> Active
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-bold text-slate-900 dark:text-white">{opt.label}</div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{opt.subtitle}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Security & Passcode */}
                {section === 'security' && (
                  <form onSubmit={handleChangePin} className="space-y-4 bg-white dark:bg-[#1e293b] border border-slate-200 dark:border-slate-700 rounded-2xl p-5">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {isMaster
                        ? 'You are signed in as Master Owner — this updates the Master PIN used at the login portal.'
                        : `Signed in as ${currentUser?.rank ?? ''} ${currentUser?.name ?? ''} (${currentUser?.bdNo ?? ''}) — this updates your login PIN.`}
                    </p>
                    <div>
                      <label className={labelCls}>Current PIN</label>
                      <input type="password" value={secCurrent} onChange={(e) => setSecCurrent(e.target.value)} className={inputCls} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelCls}>New PIN</label>
                        <input type="password" value={secNew} onChange={(e) => setSecNew(e.target.value)} className={inputCls} />
                      </div>
                      <div>
                        <label className={labelCls}>Confirm New PIN</label>
                        <input type="password" value={secConfirm} onChange={(e) => setSecConfirm(e.target.value)} className={inputCls} />
                      </div>
                    </div>
                    {secError && (
                      <p className="text-xs font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-500/10 border border-red-300 dark:border-red-500/30 rounded-lg px-3 py-2">{secError}</p>
                    )}
                    {secSuccess && (
                      <p className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 rounded-lg px-3 py-2">
                        <CheckCircle2 className="w-4 h-4" /> {secSuccess}
                      </p>
                    )}
                    <div className="flex justify-end">
                      <button type="submit" className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer">
                        Update PIN
                      </button>
                    </div>
                  </form>
                )}

                {/* Login History */}
                {section === 'history' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{logins.length} record{logins.length === 1 ? '' : 's'} on this device</p>
                      <button
                        type="button"
                        onClick={() => { clearLogins(); setHistoryTick((t) => t + 1); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-300 border border-red-300 dark:border-red-500/30 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Clear History
                      </button>
                    </div>
                    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white dark:bg-[#1e293b]">
                      {logins.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-slate-500">No login records yet.</p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs min-w-[480px]">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                <th className="py-2.5 px-3">BD No</th>
                                <th className="py-2.5 px-3">Name</th>
                                <th className="py-2.5 px-3">Time</th>
                                <th className="py-2.5 px-3 text-center">Result</th>
                              </tr>
                            </thead>
                            <tbody>
                              {logins.map((log, i) => (
                                <tr key={i} className="border-t border-slate-100 dark:border-slate-700/60">
                                  <td className="py-2 px-3 font-mono text-slate-600 dark:text-slate-300">{log.bdNo}</td>
                                  <td className="py-2 px-3 text-slate-800 dark:text-slate-200">{log.name}</td>
                                  <td className="py-2 px-3 text-slate-500 dark:text-slate-400">
                                    {new Date(log.at).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                  </td>
                                  <td className="py-2 px-3 text-center">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${log.success ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-red-100 dark:bg-red-500/15 text-red-700 dark:text-red-300'}`}>
                                      {log.success ? 'Success' : 'Failed'}
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Data Management */}
                {section === 'data' && (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Backup includes all mess bills, the Room &amp; Washroom Fund ledger and the mess profile. Users and login history stay on this device only.
                    </p>
                    {dataMsg && (
                      <p className="text-xs font-semibold text-teal-700 dark:text-teal-200 bg-teal-50 dark:bg-teal-500/10 border border-teal-300 dark:border-teal-500/30 rounded-lg px-3 py-2">{dataMsg}</p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={handleExport}
                        className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-teal-500/50 transition text-left cursor-pointer"
                      >
                        <Download className="w-5 h-5 text-teal-600 dark:text-teal-300 shrink-0" />
                        <span>
                          <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">Export Backup</span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">Download a JSON backup file</span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => importRef.current?.click()}
                        className="flex items-center gap-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-teal-500/50 transition text-left cursor-pointer"
                      >
                        <Upload className="w-5 h-5 text-teal-600 dark:text-teal-300 shrink-0" />
                        <span>
                          <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">Import Backup</span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400">Restore from a JSON backup file</span>
                        </span>
                      </button>
                      <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
                    </div>
                    <div className="rounded-2xl border border-red-300 dark:border-red-500/30 bg-red-50 dark:bg-red-500/5 p-4 space-y-3">
                      <div className="text-sm font-bold text-red-600 dark:text-red-300">Reset All Data</div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Deletes all mess bills and fund entries on this device and restores the original sheet data. This cannot be undone — export a backup first.
                      </p>
                      {!confirmReset ? (
                        <button
                          type="button"
                          onClick={() => setConfirmReset(true)}
                          className="px-3 py-2 text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-300 border border-red-300 dark:border-red-500/30 rounded-lg transition cursor-pointer"
                        >
                          Reset to Original Data…
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleReset}
                            className="px-3 py-2 text-xs font-bold bg-red-600 hover:bg-red-500 text-white rounded-lg transition cursor-pointer"
                          >
                            Yes, Reset Everything
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmReset(false)}
                            className="px-3 py-2 text-xs font-semibold bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-100 rounded-lg transition cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
