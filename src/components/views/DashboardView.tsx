import React, { useMemo } from 'react';
import { Users, Receipt, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import type { MessData } from '../../types';
import { memberTotal } from '../../types';
import { activeMonthOf, monthStats } from '../../utils/messStats';
import { formatTaka } from '../../utils/format';
import { loadProfile } from '../../services/profile';

interface DashboardViewProps {
  data: MessData;
  onChange: (data: MessData) => void;
  onOpenBill: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ data, onChange, onOpenBill }) => {
  const profile = loadProfile();
  const activeMonth = activeMonthOf(data);
  const stats = useMemo(
    () =>
      activeMonth
        ? monthStats(activeMonth)
        : { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0, tdyCount: 0, presentCount: 0 },
    [activeMonth]
  );

  const dueMembers = useMemo(() => {
    if (!activeMonth) return [];
    return activeMonth.members
      .map((mem) => ({ mem, total: memberTotal(mem, activeMonth.heads) }))
      .filter((row) => row.mem.remarks.trim().toLowerCase() !== 'paid' && row.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [activeMonth]);

  const cardCls = 'p-3 md:p-3.5 rounded-xl border bg-slate-900 border-slate-800';

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 to-emerald-950 p-4 md:p-5">
        <h2 className="text-lg md:text-xl font-extrabold text-slate-100">
          {profile.messName} — Dashboard
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {profile.base} · Block {profile.block}, Room {profile.room}
          {activeMonth ? ` · ${activeMonth.label}` : ''}
        </p>
        <div className="flex items-center gap-2 flex-wrap mt-3">
          {data.months.map((m) => (
            <button
              key={m.id}
              onClick={() => onChange({ ...data, activeMonthId: m.id })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 cursor-pointer ${
                activeMonth && m.id === activeMonth.id
                  ? 'bg-[#2f9be8] text-white shadow-lg shadow-sky-500/25'
                  : 'bg-slate-800/80 text-slate-300 border border-slate-700/60 hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 md:gap-3">
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-slate-400">Total Members</span>
            <Users className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className="text-xl md:text-3xl font-bold font-mono text-slate-100 mt-0.5">{stats.members}</div>
          <span className="text-[9px] md:text-[10px] text-slate-500">{activeMonth ? activeMonth.label : 'No month selected'}</span>
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-slate-400">Total Bill</span>
            <Receipt className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="text-xl md:text-3xl font-bold font-mono text-slate-100 mt-0.5">{formatTaka(stats.totalBill)}</div>
          <span className="text-[9px] md:text-[10px] text-slate-500">All members combined</span>
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-emerald-400 font-semibold">Collected</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl md:text-3xl font-extrabold font-mono text-emerald-300 mt-0.5">{formatTaka(stats.collected)}</div>
          <span className="text-[9px] md:text-[10px] text-emerald-400/80">{stats.paidCount} member{stats.paidCount === 1 ? '' : 's'} paid</span>
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-red-400 font-semibold">Due</span>
            <AlertCircle className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-xl md:text-3xl font-extrabold font-mono text-red-300 mt-0.5">{formatTaka(stats.due)}</div>
          <span className="text-[9px] md:text-[10px] text-red-400/80">{stats.dueCount} member{stats.dueCount === 1 ? '' : 's'} with due</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Month-wise summary */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden text-slate-800">
          <div className="px-4 py-3 bg-[#2f9be8] text-white text-sm font-bold">Month-wise Summary</div>
          <div className="overflow-auto max-h-[50vh]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="py-2 px-3">Month</th>
                  <th className="py-2 px-3 text-center">Members</th>
                  <th className="py-2 px-3 text-right">Total</th>
                  <th className="py-2 px-3 text-right">Collected</th>
                  <th className="py-2 px-3 text-right">Due</th>
                </tr>
              </thead>
              <tbody>
                {data.months.map((m) => {
                  const s = monthStats(m);
                  const isActive = activeMonth && m.id === activeMonth.id;
                  return (
                    <tr
                      key={m.id}
                      onClick={() => onChange({ ...data, activeMonthId: m.id })}
                      className={`border-t border-slate-200 cursor-pointer hover:bg-sky-50 ${isActive ? 'bg-sky-50 font-semibold' : 'bg-white'}`}
                    >
                      <td className="py-2 px-3">{m.label}</td>
                      <td className="py-2 px-3 text-center">{s.members}</td>
                      <td className="py-2 px-3 text-right font-mono">{s.totalBill.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-3 text-right font-mono text-emerald-700">{s.collected.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-3 text-right font-mono text-red-600">{s.due.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
                {data.months.length === 0 && (
                  <tr><td colSpan={5} className="py-8 text-center text-slate-500 bg-white">No months yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Due members */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-100">Due Members {activeMonth ? `— ${activeMonth.label}` : ''}</span>
            <button
              onClick={onOpenBill}
              className="flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-teal-200 cursor-pointer"
            >
              Combined Bill <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-auto max-h-[50vh] divide-y divide-slate-800">
            {dueMembers.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500">No due members. সব বিল পরিশোধ হয়েছে।</p>
            ) : (
              dueMembers.map(({ mem, total }) => (
                <div key={mem.id} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-100 truncate">
                      {mem.rank} {mem.name}
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">{mem.bdNo} · {mem.trade}</div>
                  </div>
                  <span className="font-mono font-bold text-red-300 text-sm shrink-0">{formatTaka(total)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
