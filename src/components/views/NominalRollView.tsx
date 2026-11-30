import React, { useMemo, useState } from 'react';
import { Printer, Search } from 'lucide-react';
import type { MessData } from '../../types';
import { uniqueMembers } from '../../utils/messStats';
import { loadProfile } from '../../services/profile';

interface NominalRollViewProps {
  data: MessData;
}

export const NominalRollView: React.FC<NominalRollViewProps> = ({ data }) => {
  const profile = loadProfile();
  const [search, setSearch] = useState('');
  const members = useMemo(() => uniqueMembers(data), [data]);

  const display = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return members;
    return members.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.bdNo.includes(q) ||
        m.trade.toLowerCase().includes(q) ||
        m.rank.toLowerCase().includes(q)
    );
  }, [members, search]);

  return (
    <div className="space-y-4">
      <div className="no-print flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, BD No, rank or trade…"
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
          />
        </div>
        <span className="px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
          {members.length} Members
        </span>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700/60 rounded-lg transition cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
      </div>

      <div className="no-print bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden text-slate-800">
        <div className="overflow-auto max-h-[65vh]">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead>
              <tr className="bg-[#2f9be8] text-white font-bold">
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Ser</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">BD No</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Rank</th>
                <th className="py-3 px-4 sticky top-0 bg-[#2f9be8]">Name</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Trade</th>
              </tr>
            </thead>
            <tbody>
              {display.length === 0 ? (
                <tr><td colSpan={5} className="py-12 text-center text-slate-500 bg-white">No members match the search.</td></tr>
              ) : (
                display.map((mem, idx) => (
                  <tr key={mem.bdNo} className={`border-t border-slate-200 hover:bg-sky-50 ${idx % 2 ? 'bg-slate-100/70' : 'bg-white'}`}>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-center font-mono text-slate-700">{mem.bdNo}</td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.rank}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800 whitespace-nowrap">{mem.name}</td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.trade}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      <p className="no-print text-[11px] text-slate-500">
        Nominal Roll-এ সব মাস মিলিয়ে প্রতিটি সদস্য একবারই আসে (BD No অনুযায়ী, সর্বশেষ মাসের তথ্য)।
      </p>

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
