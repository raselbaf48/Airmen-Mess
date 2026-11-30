/**
 * Dashboard — modelled on Office Management's DashboardParadeState:
 * top banner (unit name + Active badge + date/strength line + month
 * filter), clickable KPI cards that open a detailed nominal-list modal
 * for that category, and two summary insight panels.
 * Light + dark optimized with the same `dark:` pattern as Office.
 */

import React, { useMemo, useState } from 'react';
import {
  Users,
  ShieldCheck,
  Plane,
  CheckCircle2,
  AlertCircle,
  Receipt,
  Wallet,
  Activity,
  Clock,
  Search,
  X,
  Filter,
} from 'lucide-react';
import type { MessData, MessMember } from '../../types';
import { memberTotal } from '../../types';
import { activeMonthOf, monthStats } from '../../utils/messStats';
import { formatTaka } from '../../utils/format';
import { loadProfile } from '../../services/profile';

type Category = 'TOTAL' | 'PRESENT' | 'TDY' | 'PAID' | 'DUE';

interface DashboardViewProps {
  data: MessData;
  onChange: (data: MessData) => void;
  onOpenBill: () => void;
  onOpenFund: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ data, onChange, onOpenBill, onOpenFund }) => {
  const profile = loadProfile();
  const activeMonth = activeMonthOf(data);
  const [categoryModal, setCategoryModal] = useState<{ title: string; category: Category } | null>(null);
  const [modalSearch, setModalSearch] = useState('');

  const stats = useMemo(
    () =>
      activeMonth
        ? monthStats(activeMonth)
        : { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0, tdyCount: 0, presentCount: 0 },
    [activeMonth]
  );

  const now = new Date();
  const dayName = now.toLocaleDateString('en-GB', { weekday: 'long' });
  const dateDisplay = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'long' });
  const yearDisplay = now.getFullYear();

  const membersOf = (category: Category): MessMember[] => {
    if (!activeMonth) return [];
    switch (category) {
      case 'TOTAL':
        return activeMonth.members;
      case 'PRESENT':
        return activeMonth.members.filter((m) => m.remarks.trim().toLowerCase() !== 'tdy');
      case 'TDY':
        return activeMonth.members.filter((m) => m.remarks.trim().toLowerCase() === 'tdy');
      case 'PAID':
        return activeMonth.members.filter((m) => m.remarks.trim().toLowerCase() === 'paid');
      case 'DUE':
        return activeMonth.members.filter(
          (m) => m.remarks.trim().toLowerCase() !== 'paid' && memberTotal(m, activeMonth.heads) > 0
        );
    }
  };

  const modalMembers = useMemo(() => {
    if (!categoryModal) return [];
    const q = modalSearch.trim().toLowerCase();
    return membersOf(categoryModal.category).filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.bdNo.includes(q) || m.trade.toLowerCase().includes(q)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryModal, modalSearch, activeMonth]);

  const openCategory = (title: string, category: Category) => {
    setModalSearch('');
    setCategoryModal({ title, category });
  };

  const kpiCard = (
    label: string,
    value: React.ReactNode,
    sub: string,
    icon: React.ReactNode,
    color: { border: string; text: string; bg: string },
    onClick?: () => void
  ) => (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-slate-900 border ${color.border} rounded-xl p-3.5 shadow-xs ${
        onClick ? 'cursor-pointer hover:shadow-md transition-all group active:scale-[0.98]' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className={`text-[11px] font-bold tracking-wider ${color.text}`}>{label}</span>
        <div className={`w-7 h-7 rounded-lg ${color.bg} flex items-center justify-center ${color.text} shrink-0`}>
          {icon}
        </div>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className={`text-2xl font-black ${color.text} truncate`}>{value}</span>
        <span className={`text-[10px] font-bold ${color.text} flex items-center space-x-0.5 shrink-0`}>
          <span>{sub}</span>
          {onClick && <span>→</span>}
        </span>
      </div>
    </div>
  );

  const slate = { border: 'border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600', text: 'text-slate-900 dark:text-slate-100', bg: 'bg-slate-100 dark:bg-slate-800' };
  const emerald = { border: 'border-emerald-200/80 dark:border-emerald-900/50 hover:border-emerald-500', text: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-950/60' };
  const cyan = { border: 'border-cyan-200/80 dark:border-cyan-900/50 hover:border-cyan-500', text: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-950/60' };
  const teal = { border: 'border-teal-200/80 dark:border-teal-900/50 hover:border-teal-500', text: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-100 dark:bg-teal-950/60' };
  const red = { border: 'border-red-200/80 dark:border-red-900/50 hover:border-red-500', text: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-950/60' };
  const sky = { border: 'border-sky-200/80 dark:border-sky-900/50 hover:border-sky-500', text: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-100 dark:bg-sky-950/60' };

  return (
    <div className="space-y-6">
      {/* Top Controls Banner */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">{profile.messName}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300">
              Active Mess
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {dayName}, {dateDisplay} {yearDisplay} • Room Strength: {stats.members} Members • {profile.base} · Block {profile.block}, Room {profile.room}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={activeMonth?.id ?? ''}
              onChange={(e) => onChange({ ...data, activeMonthId: e.target.value })}
              className="bg-transparent outline-none font-semibold cursor-pointer text-slate-900 dark:text-slate-100"
            >
              {data.months.map((m) => (
                <option key={m.id} value={m.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                  {m.label}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={onOpenBill}
            className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-3.5 py-2 rounded-lg shadow-xs transition-all cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            <span>Combined Bill</span>
          </button>
        </div>
      </div>

      {/* KPI Cards (click to open the category's nominal list) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpiCard('Total Str', stats.members, 'View', <Users className="w-3.5 h-3.5" />, slate, () => openCategory('Total Room Strength', 'TOTAL'))}
        {kpiCard('Present', stats.presentCount, 'Available', <ShieldCheck className="w-3.5 h-3.5" />, emerald, () => openCategory('Present Personnel', 'PRESENT'))}
        {kpiCard('TDY', stats.tdyCount, 'TDY', <Plane className="w-3.5 h-3.5" />, cyan, () => openCategory('TDY Personnel', 'TDY'))}
        {kpiCard('Bill Paid', stats.paidCount, 'Paid', <CheckCircle2 className="w-3.5 h-3.5" />, teal, () => openCategory('Bill Paid Personnel', 'PAID'))}
        {kpiCard('Bill Due', stats.dueCount, 'Due', <AlertCircle className="w-3.5 h-3.5" />, red, () => openCategory('Bill Due Personnel', 'DUE'))}
        {kpiCard('Total Bill', formatTaka(stats.totalBill), activeMonth?.label ?? '', <Receipt className="w-3.5 h-3.5" />, sky)}
      </div>

      {/* Insight panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-900 dark:text-slate-100 font-bold text-sm mb-3">
            <Activity className="w-4 h-4 text-emerald-600" />
            <span>Mess Bill Summary</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Total bill for <strong className="text-slate-900 dark:text-slate-100">{activeMonth?.label ?? '—'}</strong> is{' '}
            <strong className="text-sky-600 dark:text-sky-400">{formatTaka(stats.totalBill)}</strong>. Collected so far:{' '}
            <strong className="text-emerald-600 dark:text-emerald-400">{formatTaka(stats.collected)}</strong> from {stats.paidCount} members.
            Currently <strong className="text-red-600 dark:text-red-400">{formatTaka(stats.due)}</strong> is due from {stats.dueCount} members.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-700">
                  <th className="py-2 pr-3 font-bold">Month</th>
                  <th className="py-2 px-3 font-bold text-center">Members</th>
                  <th className="py-2 px-3 font-bold text-right">Total</th>
                  <th className="py-2 px-3 font-bold text-right">Collected</th>
                  <th className="py-2 pl-3 font-bold text-right">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.months.map((m) => {
                  const s = monthStats(m);
                  const isActive = activeMonth && m.id === activeMonth.id;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => onChange({ ...data, activeMonthId: m.id })}
                      className={`cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 ${isActive ? 'font-bold text-slate-900 dark:text-slate-100' : 'text-slate-600 dark:text-slate-300'}`}
                    >
                      <td className="py-2 pr-3">{m.label}</td>
                      <td className="py-2 px-3 text-center">{s.members}</td>
                      <td className="py-2 px-3 text-right font-mono">{s.totalBill.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-600 dark:text-emerald-400">{s.collected.toLocaleString('en-IN')}</td>
                      <td className="py-2 pl-3 text-right font-mono text-red-600 dark:text-red-400">{s.due.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center space-x-2 text-slate-900 dark:text-slate-100 font-bold text-sm mb-3">
            <Clock className="w-4 h-4 text-indigo-600" />
            <span>Quick Actions</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-3">
            Click any KPI card above to view the detailed nominal list for that category, or jump straight to the bill and the fund.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onOpenBill}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Receipt className="w-4 h-4" /> Open Combined Bill
            </button>
            <button
              onClick={onOpenFund}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Wallet className="w-4 h-4" /> Room &amp; Washroom Fund
            </button>
          </div>
          <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-4 py-3">
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Collection Progress — {activeMonth?.label ?? ''}</div>
            <div className="mt-2 h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all"
                style={{ width: `${stats.totalBill > 0 ? Math.round((stats.collected / stats.totalBill) * 100) : 0}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {stats.totalBill > 0 ? Math.round((stats.collected / stats.totalBill) * 100) : 0}% collected
            </div>
          </div>
        </div>
      </div>

      {/* Category nominal-list modal (same pattern as Office Management) */}
      {categoryModal && activeMonth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs no-print">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl max-h-[85vh] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{categoryModal.title}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeMonth.label} • {membersOf(categoryModal.category).length} members
                </p>
              </div>
              <button
                onClick={() => setCategoryModal(null)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={modalSearch}
                  onChange={(e) => setModalSearch(e.target.value)}
                  placeholder="Search Name, BD No, Trade..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-500 font-medium"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-center border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4 w-12">Ser</th>
                    <th className="py-3 px-4">BD No</th>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Trade</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {modalMembers.map((mem, idx) => (
                    <tr key={mem.id} className="hover:bg-emerald-50 dark:hover:bg-emerald-900/30 even:bg-slate-50 dark:even:bg-slate-800/20">
                      <td className="py-3 px-4 font-mono font-bold text-slate-400">{String(idx + 1).padStart(2, '0')}</td>
                      <td className="py-3 px-4 font-mono font-black text-slate-900 dark:text-slate-100">{mem.bdNo}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap">{mem.rank}</td>
                      <td className="py-3 px-4 font-black text-slate-900 dark:text-slate-100">{mem.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">{mem.trade}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        {memberTotal(mem, activeMonth.heads).toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            mem.remarks.trim().toLowerCase() === 'paid'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                              : mem.remarks.trim().toLowerCase() === 'tdy'
                                ? 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                          }`}
                        >
                          {mem.remarks || '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {modalMembers.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">No members found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
