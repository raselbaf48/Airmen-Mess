/**
 * Nominal Roll — modelled on Office Management's NominalRoll:
 * header with count badge + Official Export/Print button, a search &
 * filter bar (Trade, Rank), and a centered white/dark table card with
 * uppercase slate header, zebra rows and emerald hover.
 * Light + dark optimized with the same `dark:` pattern as Office.
 */

import React, { useMemo, useState } from 'react';
import { Search, Printer, Users } from 'lucide-react';
import type { MessData } from '../../types';
import { uniqueMembers } from '../../utils/messStats';
import { loadProfile } from '../../services/profile';

interface NominalRollViewProps {
  data: MessData;
}

export const NominalRollView: React.FC<NominalRollViewProps> = ({ data }) => {
  const profile = loadProfile();
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('All');
  const [rankFilter, setRankFilter] = useState('All');

  const members = useMemo(() => uniqueMembers(data), [data]);

  // Latest month label per member (the month their roll entry came from)
  const latestMonthOf = useMemo(() => {
    const map = new Map<string, string>();
    data.months.forEach((m) => m.members.forEach((mem) => map.set(mem.bdNo, m.label)));
    return map;
  }, [data]);

  const trades = useMemo(
    () => Array.from(new Set(members.map((m) => m.trade).filter(Boolean))).sort(),
    [members]
  );
  const ranks = useMemo(
    () => Array.from(new Set(members.map((m) => m.rank).filter(Boolean))),
    [members]
  );

  const display = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (tradeFilter !== 'All' && m.trade !== tradeFilter) return false;
      if (rankFilter !== 'All' && m.rank !== rankFilter) return false;
      if (
        q &&
        !m.name.toLowerCase().includes(q) &&
        !m.bdNo.includes(q) &&
        !m.trade.toLowerCase().includes(q) &&
        !m.rank.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [members, search, tradeFilter, rankFilter]);

  const filterSelectCls =
    'flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs';

  return (
    <div className="space-y-6">
      <div className="no-print space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-slate-900 dark:text-slate-100 flex items-center space-x-2">
              <span>Nominal Roll</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-900 dark:bg-emerald-950/80 dark:text-emerald-300">
                {members.length}
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {profile.messName} • {profile.base} · Block {profile.block}, Room {profile.room} — all months combined, one entry per member (BD No)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
              title="Print Preview / Export"
            >
              <Printer className="w-4 h-4" />
              <span>Official Export/Print</span>
            </button>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search Name, BD No, Trade..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-500 font-medium"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className={filterSelectCls}>
              <span className="text-slate-400 font-medium">Trade:</span>
              <select
                value={tradeFilter}
                onChange={(e) => setTradeFilter(e.target.value)}
                className="bg-transparent font-black outline-none text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <option value="All">All Trades</option>
                {trades.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className={filterSelectCls}>
              <span className="text-slate-400 font-medium">Rank:</span>
              <select
                value={rankFilter}
                onChange={(e) => setRankFilter(e.target.value)}
                className="bg-transparent font-black outline-none text-slate-900 dark:text-slate-100 cursor-pointer"
              >
                <option value="All">All Ranks</option>
                {ranks.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
              <Users className="w-3.5 h-3.5" /> Showing {display.length} of {members.length}
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4 w-12 text-center">Ser</th>
                  <th className="py-3 px-4">BD No</th>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Trade</th>
                  <th className="py-3 px-4">Last Month</th>
                  <th className="py-3 px-4">Bill Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {display.map((mem, idx) => {
                  const remarks = mem.remarks.trim().toLowerCase();
                  return (
                    <tr
                      key={mem.bdNo}
                      className="hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors even:bg-slate-50 odd:bg-white dark:even:bg-slate-800/20 dark:odd:bg-slate-900"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-slate-400 text-center">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3 px-4 font-mono font-black text-slate-900 dark:text-slate-100">{mem.bdNo}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap">{mem.rank}</td>
                      <td className="py-3 px-4 font-black text-slate-900 dark:text-slate-100">{mem.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">{mem.trade}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">
                        {latestMonthOf.get(mem.bdNo) ?? '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded text-[11px] font-bold ${
                            remarks === 'paid'
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                              : remarks === 'tdy'
                                ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800'
                                : 'bg-rose-50 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                          }`}
                        >
                          {mem.remarks || '—'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {display.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500 bg-white dark:bg-slate-900">
                      No members match the current search/filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Print sheet */}
      <div className="print-sheet">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '1px' }}>NOMINAL ROLL</div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>{profile.messName.toUpperCase()} · {profile.base.toUpperCase()}</div>
          <div style={{ fontSize: '13px' }}>Block No : {profile.block} · Room No : {profile.room} · Total : {members.length}</div>
        </div>
        <table className="print-table" style={{ marginTop: '10px' }}>
          <thead>
            <tr><th>Ser</th><th>BD No</th><th>Rank</th><th>Name</th><th>Trade</th></tr>
          </thead>
          <tbody>
            {members.map((mem, idx) => (
              <tr key={mem.bdNo}>
                <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                <td style={{ textAlign: 'center' }}>{mem.bdNo}</td>
                <td>{mem.rank}</td>
                <td>{mem.name}</td>
                <td>{mem.trade}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
