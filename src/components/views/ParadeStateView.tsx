/**
 * Parade State — modelled on Office Management's ParadeStateFormattedView:
 * the official BAF sheet rendered on screen. Header is exactly
 * "PARADE STATE : AIRMEN" / "BLOCK -182/05" with the Date in the right
 * corner (no month line). Below: the summary matrix with vertical
 * column headers (disposal columns appear dynamically), the On Parade
 * and per-disposal name lists in columns of 15, and the Prepared /
 * Checked / Authorized signature blocks (middle truly centered).
 * "Add Disposal" opens a Night-Count-State-style panel: every member's
 * particulars with a disposal list beside each member.
 */

import React, { useMemo, useRef, useState } from 'react';
import { PenLine, X, UserPlus, Search, Download, FileText, Image as ImageIcon } from 'lucide-react';
import type { MessData, MessMember } from '../../types';
import {
  activeMonthOf,
  disposalGroups,
  disposalOf,
  DISPOSAL_OPTIONS,
  monthStats,
} from '../../utils/messStats';
import { loadProfile } from '../../services/profile';
import { exportElementAs, exportResultMessage } from '../../utils/exportSheet';
import { PageSetupBar } from '../common/PageSetupBar';
import { PageSetupConfig, pageDimsPx } from '../../utils/pageSetup';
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
  const [disposalOpen, setDisposalOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);
  const [pageSetup, setPageSetup] = useState<PageSetupConfig>({ paperSize: 'a4', orientation: 'landscape' });

  const handleExport = async (format: 'pdf' | 'jpg') => {
    setExportMenuOpen(false);
    if (!sheetRef.current || exporting) return;
    setExporting(true);
    setExportMsg('');
    try {
      const result = await exportElementAs(sheetRef.current, format, 'Parade-State', pageDimsPx(pageSetup));
      setExportMsg(exportResultMessage(format, result));
    } catch {
      setExportMsg(exportResultMessage(format, null));
    } finally {
      setExporting(false);
    }
  };
  const [disposalSearch, setDisposalSearch] = useState('');

  const stats = useMemo(
    () =>
      activeMonth
        ? monthStats(activeMonth)
        : { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0, tdyCount: 0, presentCount: 0 },
    [activeMonth]
  );

  const groups = useMemo(() => (activeMonth ? disposalGroups(activeMonth) : new Map<string, MessMember[]>()), [activeMonth]);
  const presentList: MessMember[] = useMemo(
    () => (activeMonth ? activeMonth.members.filter((m) => !disposalOf(m)) : []),
    [activeMonth]
  );
  const outCount = stats.members - stats.presentCount;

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

  const handleSetDisposal = (memberId: string, value: string) => {
    if (!activeMonth) return;
    onChange({
      ...data,
      months: data.months.map((m) =>
        m.id === activeMonth.id
          ? {
              ...m,
              members: m.members.map((mem) =>
                mem.id === memberId ? { ...mem, disposal: value === '' ? 'Present' : value } : mem
              ),
            }
          : m
      ),
    });
  };

  // Matrix columns — same-to-same Night Count State's heading row:
  // Sqn/Unit | Total Str | Det/Tdy | Eff Str | standard disposal columns
  // (in Night Count's order) | custom disposals | Total Out Parade |
  // On Parade | Remarks. Paid/Due are not part of that heading row.
  const detTdyCount = (groups.get('TDY')?.length ?? 0) + (groups.get('Dett')?.length ?? 0);
  const effStr = stats.members - detTdyCount;
  const onParadeCount = presentList.length;
  const totalOutParade = effStr - onParadeCount;
  const STANDARD_COLS: Array<{ label: string; disposals: string[] }> = [
    { label: 'Leave', disposals: ['Leave'] },
    { label: 'Course', disposals: ['Course'] },
    { label: 'AWOL/Detention', disposals: ['AWOL/Detention'] },
    { label: 'Sick report', disposals: ['Sick Report'] },
    { label: 'ED/EX PPGF', disposals: ['ED/EX PPGF'] },
    { label: 'CMH/ BNS/ BSH', disposals: ['CMH'] },
    { label: 'U/C, U/Board', disposals: ['U/C U/Board'] },
    { label: 'Office Duty', disposals: ['Office Duty', 'Duty'] },
    { label: 'Aft/Ni flg/Ni Duty', disposals: ['Aft/Ni Duty'] },
    { label: 'GD/TF/Airfield Duty', disposals: ['GD/TF/Airfield Duty'] },
    { label: 'Driving', disposals: ['Driving'] },
  ];
  const coveredDisposals = new Set(['TDY', 'Dett', ...STANDARD_COLS.flatMap((c) => c.disposals)]);
  const customDisposals = Array.from(groups.keys()).filter((d) => !coveredDisposals.has(d));
  const countOf = (names: string[]) => names.reduce((sum, n) => sum + (groups.get(n)?.length ?? 0), 0);
  const matrixCols: Array<{ label: string; value: number | string }> = [
    { label: 'Total Str', value: stats.members },
    { label: 'Det/Tdy', value: detTdyCount > 0 ? detTdyCount : '-' },
    { label: 'Eff Str', value: effStr },
    ...STANDARD_COLS.map((c) => {
      const n = countOf(c.disposals);
      return { label: c.label, value: n > 0 ? n : '-' };
    }),
    ...customDisposals.map((d) => ({ label: d, value: groups.get(d)?.length ?? '-' })),
    { label: 'Total Out Parade', value: totalOutParade },
    { label: 'On Parade', value: onParadeCount },
    { label: 'Remarks', value: '-' },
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
        className={`${alignCls} cursor-pointer`}
        style={{ minWidth: '170px' }}
      >
        <div className="h-10 flex items-end justify-center italic text-black" style={{ fontFamily: 'cursive', fontSize: '13pt' }}>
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

  const disposalRows = useMemo(() => {
    if (!activeMonth) return [];
    const q = disposalSearch.trim().toLowerCase();
    return activeMonth.members.filter(
      (m) => !q || m.name.toLowerCase().includes(q) || m.bdNo.includes(q) || m.trade.toLowerCase().includes(q)
    );
  }, [activeMonth, disposalSearch]);

  return (
    <div className="space-y-4">
      {/* Toolbar — no month selector here (month is chosen on Dashboard / Combined Bill) */}
      <div className="no-print flex items-center gap-2 flex-wrap">
        <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700">
          {activeMonth?.label ?? 'No month'}
        </span>
        <div className="flex-1" />
        <button
          onClick={() => { setDisposalSearch(''); setDisposalOpen(true); }}
          disabled={!activeMonth}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition disabled:opacity-40 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" /> Add Disposal
        </button>
        <button
          onClick={() => openSigEditor('preparedBy')}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700/60 rounded-lg transition cursor-pointer"
        >
          <PenLine className="w-3.5 h-3.5" /> Signatures
        </button>
        <div className="relative">
          <button
            onClick={() => setExportMenuOpen((o) => !o)}
            disabled={!activeMonth || exporting}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition disabled:opacity-40 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {exporting ? 'Exporting…' : 'Export'}
          </button>
          {exportMenuOpen && (
            <div className="absolute right-0 mt-1.5 z-30 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 overflow-hidden">
              <button
                onClick={() => handleExport('pdf')}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition cursor-pointer"
              >
                <FileText className="w-4 h-4 text-red-500" /> Export as PDF
              </button>
              <button
                onClick={() => handleExport('jpg')}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition cursor-pointer"
              >
                <ImageIcon className="w-4 h-4 text-sky-500" /> Export as JPG
              </button>
              <p className="px-3.5 py-1.5 text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-700 mt-1">
                Download হবে + ছবি copy হয়ে থাকবে — যেকোনো জায়গায় paste করা যাবে
              </p>
            </div>
          )}
        </div>
      </div>

      {exportMsg && (
        <p className="no-print text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 rounded-lg px-3 py-2">{exportMsg}</p>
      )}

      {/* Page Setup bar — above the preview, like Office Management */}
      <PageSetupBar value={pageSetup} onChange={setPageSetup} defaultLabel="Default A4 Landscape" />

      {/* Official sheet (visible on screen) */}
      {activeMonth ? (
        <div ref={sheetRef} className="parade-doc bg-white rounded-xl shadow-md border border-slate-200 p-5 sm:p-7 overflow-x-auto">
          <div style={{ fontFamily: 'Arial, sans-serif', width: `${pageDimsPx(pageSetup).w}px`, maxWidth: 'none', margin: '0 auto' }}>
            {/* Document header */}
            <div className="relative mb-1" style={{ fontSize: '12pt' }}>
              <div className="text-center">
                <h1 className="font-bold tracking-wide text-black underline inline-block uppercase" style={{ fontSize: '12pt' }}>
                  Parade State : Airmen
                </h1>
                <br />
                <h2 className="font-bold tracking-wide text-black mt-0.5 underline inline-block uppercase" style={{ fontSize: '12pt' }}>
                  Block -{profile.block}/{profile.room}
                </h2>
              </div>
              <div className="text-right font-normal pr-1 mt-0.5 text-black" style={{ fontSize: '12pt' }}>
                Date: {today}
              </div>
            </div>

            {/* Summary matrix */}
            <div className="overflow-x-auto my-0.5">
              <table className="w-full text-center align-middle border-collapse border border-black text-black" style={{ fontSize: '12pt' }}>
                <thead>
                  <tr className="text-black font-bold border-b border-black">
                    <th className="border border-black px-3 py-2 align-middle text-center font-bold whitespace-nowrap">
                      <div className="flex items-center justify-center text-center">Sqn/Unit</div>
                    </th>
                    {matrixCols.map((col, i) => (
                      <th
                        key={i}
                        className={`border border-black align-middle text-center whitespace-nowrap ${
                          col.label === 'Remarks' ? 'px-1 w-px h-36' : 'px-1.5 h-36'
                        }`}
                      >
                        <div className="flex items-center justify-center h-full w-full">
                          <div className="text-black font-bold leading-tight" style={verticalHeaderStyle}>
                            {col.label}
                          </div>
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
              {Array.from(groups.entries()).map(([name, list]) => (
                <React.Fragment key={name}>{renderNameList(name, list)}</React.Fragment>
              ))}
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
        মাস বদলাতে Dashboard বা Combined Bill থেকে মাস select করুন। Signature block-এ click করলে নাম ও rank বদলানো যায়।
      </p>

      {/* Add Disposal panel — particulars with a disposal list beside each member */}
      {disposalOpen && activeMonth && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 no-print">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[88vh] rounded-2xl border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Add Disposal</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeMonth.label} • {activeMonth.members.length} members — প্রতিটি member-এর পাশে disposal বেছে দিন, সাথে সাথে Parade State-এ যোগ হয়ে যাবে
                </p>
              </div>
              <button onClick={() => setDisposalOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer" title="Close">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={disposalSearch}
                  onChange={(e) => setDisposalSearch(e.target.value)}
                  placeholder="Search Name, BD No, Trade..."
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 outline-none focus:border-emerald-500 font-medium"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-center border-collapse min-w-[620px]">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                    <th className="py-3 px-4 w-12">Ser</th>
                    <th className="py-3 px-4">BD No</th>
                    <th className="py-3 px-4">Rank</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Trade</th>
                    <th className="py-3 px-4">Disposal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {disposalRows.map((mem, idx) => {
                    const current = disposalOf(mem);
                    return (
                      <tr key={mem.id} className="hover:bg-emerald-50 dark:hover:bg-emerald-900/30 even:bg-slate-50 dark:even:bg-slate-800/20">
                        <td className="py-2.5 px-4 font-mono font-bold text-slate-400">{String(idx + 1).padStart(2, '0')}</td>
                        <td className="py-2.5 px-4 font-mono font-black text-slate-900 dark:text-slate-100">{mem.bdNo}</td>
                        <td className="py-2.5 px-4 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap">{mem.rank}</td>
                        <td className="py-2.5 px-4 font-black text-slate-900 dark:text-slate-100">{mem.name}</td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-300 font-medium">{mem.trade}</td>
                        <td className="py-2.5 px-4">
                          <select
                            value={current}
                            onChange={(e) => handleSetDisposal(mem.id, e.target.value)}
                            className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold outline-none cursor-pointer ${
                              current
                                ? 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-300 dark:border-cyan-800 text-cyan-800 dark:text-cyan-200'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            <option value="">Present</option>
                            {DISPOSAL_OPTIONS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                            {current && !(DISPOSAL_OPTIONS as readonly string[]).includes(current) && (
                              <option value={current}>{current}</option>
                            )}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                  {disposalRows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">No members found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Out on disposal: {outCount} • On Parade: {stats.presentCount}
              </span>
              <button onClick={() => setDisposalOpen(false)} className="px-4 py-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition cursor-pointer">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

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
                      editingSig === role ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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
                <button onClick={() => setEditingSig(null)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer">
                  Cancel
                </button>
                <button onClick={handleSaveSig} className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer">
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
