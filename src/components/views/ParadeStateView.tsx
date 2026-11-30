import React, { useMemo } from 'react';
import { Printer } from 'lucide-react';
import type { MessData } from '../../types';
import { activeMonthOf, monthStats } from '../../utils/messStats';
import { loadProfile } from '../../services/profile';

interface ParadeStateViewProps {
  data: MessData;
  onChange: (data: MessData) => void;
}

export const ParadeStateView: React.FC<ParadeStateViewProps> = ({ data, onChange }) => {
  const profile = loadProfile();
  const activeMonth = activeMonthOf(data);
  const stats = useMemo(
    () =>
      activeMonth
        ? monthStats(activeMonth)
        : { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0, tdyCount: 0, presentCount: 0 },
    [activeMonth]
  );
  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const summaryRows: Array<[string, number]> = [
    ['Total Strength', stats.members],
    ['Present', stats.presentCount],
    ['On TDY', stats.tdyCount],
    ['Bill Paid', stats.paidCount],
    ['Bill Due', stats.dueCount],
  ];

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap flex-1">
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
        <button
          onClick={() => window.print()}
          disabled={!activeMonth}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/60 rounded-lg transition disabled:opacity-40 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
      </div>

      <div className="no-print grid grid-cols-2 lg:grid-cols-5 gap-2.5 md:gap-3">
        {summaryRows.map(([label, value]) => (
          <div key={label} className="p-3 md:p-3.5 rounded-xl border bg-slate-900 border-slate-800">
            <div className="text-[11px] md:text-xs text-slate-400">{label}</div>
            <div className="text-xl md:text-3xl font-bold font-mono text-slate-100 mt-0.5">{value}</div>
            <span className="text-[9px] md:text-[10px] text-slate-500">{activeMonth ? activeMonth.label : ''}</span>
          </div>
        ))}
      </div>

      <div className="no-print bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden text-slate-800">
        <div className="overflow-auto max-h-[65vh]">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="bg-[#2f9be8] text-white font-bold">
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Ser</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">BD No</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Rank</th>
                <th className="py-3 px-4 sticky top-0 bg-[#2f9be8]">Name</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Trade</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">State</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {!activeMonth || activeMonth.members.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-slate-500 bg-white">No members in the selected month.</td></tr>
              ) : (
                activeMonth.members.map((mem, idx) => {
                  const isTdy = mem.remarks.trim().toLowerCase() === 'tdy';
                  return (
                    <tr key={mem.id} className={`border-t border-slate-200 hover:bg-sky-50 ${idx % 2 ? 'bg-slate-100/70' : 'bg-white'}`}>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                      <td className="py-2.5 px-3 text-center font-mono text-slate-700">{mem.bdNo}</td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.rank}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-800 whitespace-nowrap">{mem.name}</td>
                      <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.trade}</td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase ${isTdy ? 'bg-amber-600' : 'bg-emerald-600'}`}>
                          {isTdy ? 'TDY' : 'Present'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-slate-700">{mem.remarks || '—'}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print sheet */}
      {activeMonth && (
        <div className="print-sheet">
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '1px' }}>PARADE STATE</div>
            <div style={{ fontSize: '13px', fontWeight: 600 }}>{profile.messName.toUpperCase()} · {profile.base.toUpperCase()}</div>
            <div style={{ fontSize: '13px' }}>Block No : {profile.block} · Room No : {profile.room}</div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, margin: '10px 0 6px' }}>
            <span>Month : {activeMonth.label}</span>
            <span>Date : {today}</span>
          </div>
          <table className="print-table" style={{ marginBottom: '14px' }}>
            <tbody>
              {summaryRows.map(([label, value]) => (
                <tr key={label}>
                  <td style={{ fontWeight: 600 }}>{label}</td>
                  <td style={{ textAlign: 'center', fontWeight: 700 }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table className="print-table">
            <thead>
              <tr><th>Ser</th><th>BD No</th><th>Rank</th><th>Name</th><th>Trade</th><th>State</th><th>Remarks</th></tr>
            </thead>
            <tbody>
              {activeMonth.members.map((mem, idx) => (
                <tr key={mem.id}>
                  <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ textAlign: 'center' }}>{mem.bdNo}</td>
                  <td>{mem.rank}</td>
                  <td>{mem.name}</td>
                  <td>{mem.trade}</td>
                  <td style={{ textAlign: 'center' }}>{mem.remarks.trim().toLowerCase() === 'tdy' ? 'TDY' : 'Present'}</td>
                  <td style={{ textAlign: 'center' }}>{mem.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ marginTop: '56px', textAlign: 'right' }}>
            <div style={{ display: 'inline-block', borderTop: '1px solid #000', paddingTop: '4px', minWidth: '160px', textAlign: 'center', fontSize: '12px' }}>
              Signature
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
