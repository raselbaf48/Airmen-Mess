/**
 * Parade State — modelled on Office Management's ParadeStateFormattedView:
 * the official BAF sheet rendered on screen (underlined document header,
 * summary matrix with vertical column headers, disposal name lists in
 * columns of 15, and Prepared / Checked / Authorized signature blocks —
 * the middle one truly centered), with an editable Signatures config.
 */

import React, { useMemo, useState } from 'react';
import { Printer, PenLine, X } from 'lucide-react';
import type { MessData, MessMember } from '../../types';
import { activeMonthOf, monthStats } from '../../utils/messStats';
import { loadProfile } from '../../services/profile';
import {
  loadSignatures,
  saveSignatures,
  type MessSignatures,
  type SignatureDetails,
} from '../../services/signatures';

interface ParadeStateViewProps {
  data: MessData;
  onChange: (data: MessData) => void;
}

type SigRole = 'preparedBy' | 'checkedBy' | 'authorizedBy';
const SIG_LABELS: Record<SigRole, string> = {
  preparedBy: 'Prepared By',
  checkedBy: 'Checked By',
  authorizedBy: 'Authorized By',
};

const verticalHeaderStyle: React.CSSProperties = {
  writingMode: 'vertical-rl',
  transform: 'rotate(180deg)',
};

export const ParadeStateView: React.FC<ParadeStateViewProps> = ({ data, onChange }) => {
  const profile = loadProfile();
  const activeMonth = activeMonthOf(data);
  const [signatures, setSignatures] = useState<MessSignatures>(() => loadSignatures());
  const [editingSig, setEditingSig] = useState<SigRole | null>(null);
  const [sigName, setSigName] = useState('');
  const [sigRank, setSigRank] = useState('');

  const stats = useMemo(
    () =>
      activeMonth
        ? monthStats(activeMonth)
        : { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0, tdyCount: 0, presentCount: 0 },
    [activeMonth]
  );

  const presentList: MessMember[] = useMemo(
    () => (activeMonth ? activeMonth.members.filter((m) => m.remarks.trim().toLowerCase() !== 'tdy') : []),
    [activeMonth]
  );
  const tdyList: MessMember[] = useMemo(
    () => (activeMonth ? activeMonth.members.filter((m) => m.remarks.trim().toLowerCase() === 'tdy') : []),
    [activeMonth]
  );

  const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  const openSigEditor = (role: SigRole) => {
    setEditingSig(role);
    setSigName(signatures[role].name);
    setSigRank(signatures[role].rank);
  };

  const handleSaveSig = () => {
    if (!editingSig) return;
    const next: MessSignatures = {
      ...signatures,
      [editingSig]: { name: sigName.trim(), rank: sigRank.trim() } as SignatureDetails,
    };
    setSignatures(next);
    saveSignatures(next);
    setEditingSig(null);
  };

  const matrixCols: Array<{ label: React.ReactNode; value: number | string }> = [
    { label: 'Total Str', value: stats.members },
    { label: 'Det/Tdy', value: stats.tdyCount > 0 ? stats.tdyCount : '-' },
    { label: 'Eff Str', value: stats.presentCount },
    { label: 'Paid', value: stats.paidCount > 0 ? stats.paidCount : '-' },
    { label: 'Due', value: stats.dueCount > 0 ? stats.dueCount : '-' },
    { label: 'Total Out Parade', value: stats.tdyCount },
    { label: 'On Parade', value: stats.presentCount },
    { label: 'Rmk', value: '-' },
  ];

  const renderNameList = (title: string, list: MessMember[]) => (
    <div className="shrink-0 pr-2">
      <h3 className="font-bold underline text-black mb-1 tracking-wide">{title}</h3>
      {list.length > 0 ? (
        <div className="flex items-start gap-10">
          {Array.from({ length: Math.ceil(list.length / 15) }, (_, colIdx) => {
            const chunk = list.slice(colIdx * 15, colIdx * 15 + 15);
            return (
              <div key={colIdx} className="space-y-0.5">
                {chunk.map((mem, i) => (
                  <div key={mem.id} className="whitespace-nowrap text-black" style={{ fontSize: '11pt' }}>
                    {colIdx * 15 + i + 1}. {mem.rank} {mem.name}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-black" style={{ fontSize: '11pt' }}>NIL</div>
      )}
    </div>
  );

  const renderSignatureBlock = (role: SigRole, align: 'left' | 'center' | 'right') => {
    const sig = signatures[role];
    const alignCls =
      align === 'center'
        ? 'justify-self-center text-center'
        : align === 'right'
          ? 'justify-self-end text-right'
          : 'justify-self-start text-left';
    return (
      <button
        type="button"
        onClick={() => openSigEditor(role)}
        title={`Click to edit ${SIG_LABELS[role]} signature`}
        className={`${alignCls} no-print-bg cursor-pointer group`}
        style={{ minWidth: '170px' }}
      >
        <div
          className="h-10 flex items-end justify-center italic text-black"
          style={{ fontFamily: 'cursive', fontSize: '13pt' }}
        >
          {sig.name || ''}
        </div>
        <div className="border-t border-black pt-1">
          {sig.name ? (
            <div className="font-bold text-black" style={{ fontSize: '11pt' }}>
              {sig.rank ? `${sig.rank} ` : ''}{sig.name}
            </div>
          ) : null}
          <div className="text-black" style={{ fontSize: '11pt' }}>{SIG_LABELS[role]}</div>
          <div className="text-black" style={{ fontSize: '10pt' }}>{profile.messName}</div>
        </div>
      </button>
    );
  };

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60';
  const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1';

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="no-print flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap flex-1">
          {data.months.map((m) => (
            <button
              key={m.id}
              onClick={() => onChange({ ...data, activeMonthId: m.id })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 cursor-pointer ${
                activeMonth && m.id === activeMonth.id
                  ? 'bg-[#2f9be8] text-white shadow-lg shadow-sky-500/25'
                  : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <button
          onClick={() => openSigEditor('preparedBy')}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700/60 rounded-lg transition cursor-pointer"
        >
          <PenLine className="w-3.5 h-3.5" /> Signatures
        </button>
        <button
          onClick={() => window.print()}
          disabled={!activeMonth}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition disabled:opacity-40 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
      </div>

      {/* Official sheet (visible on screen, printed as-is) */}
      {activeMonth ? (
        <div className="parade-doc bg-white rounded-xl shadow-md border border-slate-200 p-5 sm:p-7 overflow-x-auto">
          <div style={{ fontFamily: 'Arial, sans-serif', minWidth: '640px' }}>
            {/* Document header */}
            <div className="relative mb-1 text-center" style={{ fontSize: '12pt' }}>
              <h1 className="font-bold tracking-wide text-black underline inline-block uppercase" style={{ fontSize: '12pt' }}>
                Parade State : Airmen
              </h1>
              <br />
              <h2 className="font-bold tracking-wide text-black mt-0.5 underline inline-block uppercase" style={{ fontSize: '12pt' }}>
                {profile.messName} — Block {profile.block}, Room {profile.room}
              </h2>
              <div className="text-right font-normal pr-1 mt-0.5 text-black" style={{ fontSize: '12pt' }}>
                Date: {today} · Month: {activeMonth.label}
              </div>
            </div>

            {/* Summary matrix */}
            <div className="overflow-x-auto my-0.5">
              <table className="w-full text-center align-middle border-collapse border border-black text-black" style={{ fontSize: '12pt' }}>
                <thead>
                  <tr className="text-black font-bold border-b border-black">
                    <th className="border border-black p-1 align-middle text-center min-w-[110px] font-bold">Unit / Room</th>
                    {matrixCols.map((col, i) => (
                      <th key={i} className="border border-black p-0.5 align-middle text-center">
                        <div className="w-full h-32 flex items-center justify-center text-center leading-tight whitespace-nowrap" style={verticalHeaderStyle}>
                          {col.label}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-bold text-black border-b border-black">
                    <td className="border border-black p-1.5 text-center font-bold whitespace-nowrap align-middle">
                      Block {profile.block}, Room {profile.room}
                    </td>
                    {matrixCols.map((col, i) => (
                      <td key={i} className="border border-black p-1 text-center align-middle">{col.value}</td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Disposal lists */}
            <div className="mt-3 flex flex-wrap items-start gap-10" style={{ fontFamily: 'Arial, sans-serif' }}>
              {renderNameList('On Parade', presentList)}
              {renderNameList('TDY', tdyList)}
            </div>

            {/* Signature blocks — 3-column grid, middle truly centered */}
            <div className="grid grid-cols-3 mt-16" style={{ fontFamily: 'Arial, sans-serif' }}>
              {renderSignatureBlock('preparedBy', 'left')}
              {renderSignatureBlock('checkedBy', 'center')}
              {renderSignatureBlock('authorizedBy', 'right')}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-12 text-center text-slate-500">
          No month yet. Add a month from the Combined Bill page first.
        </div>
      )}
      <p className="no-print text-[11px] text-slate-500 dark:text-slate-400">
        Signature block-এ click করলে ওই signature-এর নাম ও rank বদলানো যায় (Office Management-এর মতোই)।
      </p>

      {/* Signature editor modal */}
      {editingSig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 no-print">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{SIG_LABELS[editingSig]} — Signature</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Parade State signature block</p>
              </div>
              <button onClick={() => setEditingSig(null)} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex gap-2">
                {(Object.keys(SIG_LABELS) as SigRole[]).map((role) => (
                  <button
                    key={role}
                    onClick={() => openSigEditor(role)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                      editingSig === role
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {SIG_LABELS[role]}
                  </button>
                ))}
              </div>
              <div>
                <label className={labelCls}>Name</label>
                <input value={sigName} onChange={(e) => setSigName(e.target.value)} placeholder="e.g. Rasel" className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Rank</label>
                <input value={sigRank} onChange={(e) => setSigRank(e.target.value)} placeholder="e.g. LAC" className={inputCls} />
              </div>
              <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setEditingSig(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSig}
                  className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer"
                >
                  Save Signature
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
