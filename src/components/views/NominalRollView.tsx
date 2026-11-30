/**
 * Nominal Roll — modelled on Office Management's NominalRoll:
 * header with count badge, Add Member + Official Export/Print buttons,
 * search & filters, and a centered zebra table. Columns: Ser, BD No,
 * Rank, Full Name, Trade, Sqn/Unit, Contact No — clicking a contact
 * number opens the Office-style Call / WhatsApp popover.
 * Official Export opens the Office-style preview modal with
 * Portrait/Landscape, Export Doc, Export Excel and Official Print.
 */

import React, { useMemo, useRef, useState } from 'react';
import { Search, Printer, Users, Phone, UserPlus, X, Download, FileSpreadsheet, Trash2 } from 'lucide-react';
import type { MessData, MessMember } from '../../types';
import { activeMonthOf, uniqueMembers } from '../../utils/messStats';
import { PageSetupBar } from '../common/PageSetupBar';
import { PageSetupConfig, pageDimsPx } from '../../utils/pageSetup';
import { loadProfile } from '../../services/profile';
import { loadUsers } from '../../utils/userStore';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';

interface NominalRollViewProps {
  data: MessData;
  onChange: (data: MessData) => void;
}

const RANKS = ['MWO', 'SWO', 'WO', 'Sgt', 'Cpl', 'LAC', 'AC-1', 'AC-2'];
const TRADES = [
  'Afr Fitt', 'Eng Fitt', 'E&I Fitt', 'Radio Fitt', 'Armt Fitt', 'GS', 'Log Asst',
  'Sec Asst (GD)', 'Sec Asst (Accts)', 'Admin Asst', 'ATCA', 'Cy Asst', 'IT Asst',
];

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.878-.788-1.47-1.761-1.643-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
  </svg>
);

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const NominalRollView: React.FC<NominalRollViewProps> = ({ data, onChange }) => {
  const profile = loadProfile();
  const [search, setSearch] = useState('');
  const [tradeFilter, setTradeFilter] = useState('All');
  const [rankFilter, setRankFilter] = useState('All');
  const [activeContact, setActiveContact] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [pageSetup, setPageSetup] = useState<PageSetupConfig>({ paperSize: 'a4', orientation: 'portrait' });

  // Add Member state
  const [addOpen, setAddOpen] = useState(false);
  const [addError, setAddError] = useState('');
  const [form, setForm] = useState({ bdNo: '', rank: 'LAC', name: '', trade: 'Eng Fitt', unit: '', contact: '' });
  const tableWrapRef = useRef<HTMLDivElement>(null);

  // Edit / Remove member (row click) — particulars update in every month;
  // remove deletes the member from every month's roster.
  const [editBd, setEditBd] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ rank: 'LAC', name: '', trade: '', unit: '', contact: '' });
  const [removeOpen, setRemoveOpen] = useState(false);

  const openEdit = (mem: MessMember) => {
    setEditBd(mem.bdNo);
    setEditForm({
      rank: mem.rank,
      name: mem.name,
      trade: mem.trade,
      unit: unitOf(mem.bdNo, mem.unit),
      contact: contactOf(mem.bdNo, mem.contact),
    });
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBd || !editForm.name.trim()) return;
    onChange({
      ...data,
      months: data.months.map((mo) => ({
        ...mo,
        members: mo.members.map((mem) =>
          mem.bdNo === editBd
            ? { ...mem, rank: editForm.rank, name: editForm.name.trim(), trade: editForm.trade, unit: editForm.unit.trim(), contact: editForm.contact.trim() }
            : mem
        ),
      })),
    });
    setEditBd(null);
  };

  const handleRemoveMember = () => {
    if (!editBd) return;
    onChange({
      ...data,
      months: data.months.map((mo) => ({ ...mo, members: mo.members.filter((mem) => mem.bdNo !== editBd) })),
    });
    setRemoveOpen(false);
    setEditBd(null);
  };

  const members = useMemo(() => uniqueMembers(data), [data]);
  const activeMonth = activeMonthOf(data);

  // Particulars fallback: registered login users carry unit + mobile by BD No
  const registeredByBd = useMemo(() => {
    const map = new Map<string, { unit: string; mobile: string }>();
    loadUsers().forEach((u) => map.set(u.bdNo, { unit: u.unit, mobile: u.mobile }));
    return map;
  }, []);

  const unitOf = (bdNo: string, own?: string) => own?.trim() || registeredByBd.get(bdNo)?.unit || '';
  const contactOf = (bdNo: string, own?: string) => own?.trim() || registeredByBd.get(bdNo)?.mobile || '';

  const trades = useMemo(() => Array.from(new Set(members.map((m) => m.trade).filter(Boolean))).sort(), [members]);
  const ranks = useMemo(() => Array.from(new Set(members.map((m) => m.rank).filter(Boolean))), [members]);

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

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    if (!activeMonth) {
      setAddError('No month exists yet — add a month from the Combined Bill page first.');
      return;
    }
    const bdNo = form.bdNo.trim();
    if (!/^\d+$/.test(bdNo)) {
      setAddError('BD No must be numbers only.');
      return;
    }
    if (!form.name.trim()) {
      setAddError('Name is required.');
      return;
    }
    if (activeMonth.members.some((m) => m.bdNo === bdNo)) {
      setAddError(`BD ${bdNo} is already in ${activeMonth.label}.`);
      return;
    }
    const newMember = {
      id: `mem-${Date.now()}`,
      bdNo,
      rank: form.rank,
      name: form.name.trim(),
      trade: form.trade,
      charges: {},
      remarks: '',
      unit: form.unit.trim() || undefined,
      contact: form.contact.trim() || undefined,
    };
    onChange({
      ...data,
      months: data.months.map((m) =>
        m.id === activeMonth.id ? { ...m, members: [...m.members, newMember] } : m
      ),
    });
    setAddOpen(false);
    setForm({ bdNo: '', rank: 'LAC', name: '', trade: 'Eng Fitt', unit: '', contact: '' });
  };

  const exportTableHtml = () => {
    const rows = display
      .map(
        (m, i) =>
          `<tr><td>${i + 1}</td><td>${m.bdNo}</td><td>${m.rank}</td><td>${m.name}</td><td>${m.trade}</td><td>${unitOf(m.bdNo, m.unit) || '-'}</td><td>${contactOf(m.bdNo, m.contact) || '-'}</td></tr>`
      )
      .join('');
    // Titles are borderless paragraphs ABOVE the table (user request:
    // no outer border around the heading rows in downloads, and no
    // "BAF BASE ZHR" line). The bordered table starts at the column row.
    return `<p style="text-align:center;font-family:Arial,sans-serif;font-weight:bold;font-size:14pt;margin:0 0 2pt">NOMINAL ROLL</p>
      <p style="text-align:center;font-family:Arial,sans-serif;font-weight:bold;font-size:12pt;margin:0 0 10pt">${profile.messName.toUpperCase()} · BLOCK -${profile.block}/${profile.room} · TOTAL : ${display.length}</p>
      <table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:12pt;width:100%">
      <tr style="font-weight:bold;text-align:center"><td>Ser</td><td>BD No</td><td>Rank</td><td>Name</td><td>Trade</td><td>Sqn/Unit</td><td>Contact No</td></tr>
      ${rows}</table>`;
  };

  const handleExportDoc = () => {
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Nominal Roll</title></head><body>${exportTableHtml()}</body></html>`;
    downloadBlob(new Blob(['\ufeff', html], { type: 'application/msword' }), 'Nominal-Roll.doc');
  };

  const handleExportExcel = () => {
    const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>${exportTableHtml()}</body></html>`;
    downloadBlob(new Blob(['\ufeff', html], { type: 'application/vnd.ms-excel' }), 'Nominal-Roll.xls');
  };

  const filterSelectCls =
    'flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs';
  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/60';
  const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1';

  const sheetTable = (forExport: boolean) => (
    <table className={forExport ? 'w-full text-center border-collapse' : 'print-table'} style={{ fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
      <thead>
        <tr>
          <th>Ser</th><th>BD No</th><th>Rank</th><th>Name</th><th>Trade</th><th>Sqn/Unit</th><th>Contact No</th>
        </tr>
      </thead>
      <tbody>
        {display.map((mem, idx) => (
          <tr key={mem.bdNo}>
            <td style={{ textAlign: 'center' }}>{idx + 1}</td>
            <td style={{ textAlign: 'center' }}>{mem.bdNo}</td>
            <td>{mem.rank}</td>
            <td>{mem.name}</td>
            <td>{mem.trade}</td>
            <td>{unitOf(mem.bdNo, mem.unit) || '-'}</td>
            <td>{contactOf(mem.bdNo, mem.contact) || '-'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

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
              onClick={() => { setAddError(''); setAddOpen(true); }}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Member</span>
            </button>
            <button
              onClick={() => setExportOpen(true)}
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
              <select value={tradeFilter} onChange={(e) => setTradeFilter(e.target.value)} className="bg-transparent font-black outline-none text-slate-900 dark:text-slate-100 cursor-pointer">
                <option value="All">All Trades</option>
                {trades.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className={filterSelectCls}>
              <span className="text-slate-400 font-medium">Rank:</span>
              <select value={rankFilter} onChange={(e) => setRankFilter(e.target.value)} className="bg-transparent font-black outline-none text-slate-900 dark:text-slate-100 cursor-pointer">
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
        <div ref={tableWrapRef} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-center border-collapse min-w-[760px]">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 text-[11px] font-black uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                  <th className="py-3 px-4 w-12 text-center">Ser</th>
                  <th className="py-3 px-4">BD No</th>
                  <th className="py-3 px-4">Rank</th>
                  <th className="py-3 px-4">Full Name</th>
                  <th className="py-3 px-4">Trade</th>
                  <th className="py-3 px-4">Sqn/Unit</th>
                  <th className="py-3 px-4">Contact No</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {display.map((mem, idx) => {
                  const contact = contactOf(mem.bdNo, mem.contact);
                  const unit = unitOf(mem.bdNo, mem.unit);
                  return (
                    <tr key={mem.bdNo} onClick={() => openEdit(mem)} title="Click করে Edit / Remove" className="cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/30 transition-colors even:bg-slate-50 odd:bg-white dark:even:bg-slate-800/20 dark:odd:bg-slate-900">
                      <td className="py-3 px-4 font-mono font-bold text-slate-400 text-center">{String(idx + 1).padStart(2, '0')}</td>
                      <td className="py-3 px-4 font-mono font-black text-slate-900 dark:text-slate-100">{mem.bdNo}</td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-200 font-semibold whitespace-nowrap">{mem.rank}</td>
                      <td className="py-3 px-4 font-black text-slate-900 dark:text-slate-100">{mem.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium">{mem.trade}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 font-medium whitespace-nowrap">{unit || '—'}</td>
                      <td className="py-3 px-4 font-mono text-slate-600 dark:text-slate-400 relative">
                        {contact ? (
                          <>
                            <div
                              className="inline-flex items-center space-x-1 cursor-pointer hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors py-1"
                              onClick={(e) => { e.stopPropagation(); setActiveContact(activeContact === mem.bdNo ? null : mem.bdNo); }}
                            >
                              <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{contact}</span>
                            </div>
                            {activeContact === mem.bdNo && (
                              <div className="absolute z-20 left-4 mt-1 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 px-1.5 flex items-center space-x-1">
                                <a
                                  href={`tel:${contact.replace(/\D/g, '')}`}
                                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors"
                                  title="Normal Call"
                                >
                                  <Phone className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                </a>
                                <a
                                  href={`https://wa.me/88${contact.replace(/\D/g, '')}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-10 h-10 flex items-center justify-center rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 transition-colors"
                                  title="WhatsApp"
                                >
                                  <WhatsAppIcon className="w-5 h-5 text-green-500" />
                                </a>
                              </div>
                            )}
                          </>
                        ) : (
                          '—'
                        )}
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
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Sqn/Unit আর Contact No আসে member-এর নিজের তথ্য থেকে — না থাকলে registered user-এর profile (একই BD No) থেকে নেওয়া হয়। Add Member দিয়ে যোগ করলে {activeMonth?.label ?? 'সক্রিয় মাসে'} roster-এ যোগ হয়।
        </p>
      </div>

      {/* Hidden print sheet (Official Print) */}
      <div className="print-sheet">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '1px' }}>NOMINAL ROLL</div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>{profile.messName.toUpperCase()} · {profile.base.toUpperCase()}</div>
          <div style={{ fontSize: '13px' }}>Block -{profile.block}/{profile.room} · Total : {display.length}</div>
        </div>
        <div style={{ marginTop: '10px' }}>{sheetTable(false)}</div>
      </div>

      {/* Official Export preview modal — same pattern as Office Management */}
      {exportOpen && (
        <div className="fixed inset-0 z-[80] flex flex-col bg-slate-100 dark:bg-slate-950 no-print">
          <div className="flex-none bg-slate-900 border-b border-slate-700 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl z-10">
            <div className="flex items-center space-x-3 text-white">
              <button onClick={() => setExportOpen(false)} className="p-2 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0">
                <X className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xs sm:text-sm font-black tracking-widest leading-tight">NOMINAL ROLL — {profile.messName.toUpperCase()}</h1>
                <p className="text-[10px] text-slate-400 font-mono">Use 'Save as PDF' or Print directly</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button onClick={handleExportDoc} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer border border-slate-700">
                <Download className="w-4 h-4" />
                <span>Export Doc</span>
              </button>
              <button onClick={handleExportExcel} className="flex items-center justify-center space-x-1.5 px-3 py-2 bg-emerald-800/80 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-colors cursor-pointer border border-emerald-600/40">
                <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
                <span>Export Excel</span>
              </button>
              <button
                onClick={() => window.print()}
                className="flex items-center justify-center space-x-1.5 px-4 sm:px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs sm:text-sm shadow-lg shadow-emerald-900/20 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Official Print</span>
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto bg-slate-200/60 dark:bg-slate-900 p-3 sm:p-6">
            <div className="max-w-[1123px] mx-auto mb-3">
              <PageSetupBar value={pageSetup} onChange={setPageSetup} defaultLabel="Default A4 Portrait" />
            </div>
            <div className="flex justify-center" style={{ minWidth: `${pageDimsPx(pageSetup).w}px` }}>
            <div
              className="bg-white text-black shadow-xl p-6 h-fit flex-none"
              style={{ width: `${pageDimsPx(pageSetup).w}px` }}
            >
              <div style={{ textAlign: 'center', fontFamily: 'Arial, sans-serif', fontSize: '12px' }}>
                <div style={{ fontSize: '16px', fontWeight: 800, letterSpacing: '1px' }}>NOMINAL ROLL</div>
                <div style={{ fontSize: '13px', fontWeight: 600 }}>{profile.messName.toUpperCase()} · {profile.base.toUpperCase()}</div>
                <div style={{ fontSize: '13px' }}>Block -{profile.block}/{profile.room} · Total : {display.length}</div>
              </div>
              <div className="[&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-black [&_th]:px-2 [&_th]:py-1 [&_td]:border [&_td]:border-black [&_td]:px-2 [&_td]:py-1 [&_td]:text-left" style={{ marginTop: '10px' }}>
                {sheetTable(true)}
              </div>
            </div>
            </div>
          </div>
        </div>
      )}


      {/* Edit / Remove Member modal — opened by clicking a row */}
      <Modal isOpen={editBd !== null} onClose={() => setEditBd(null)} title="Edit Member" subtitle={`BD No ${editBd ?? ''} — বদল সব মাসের roster-এ लागू হবে`} maxWidth="md">
        <form onSubmit={handleEditSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>BD No</label>
              <input disabled value={editBd ?? ''} className={`${inputCls} font-mono opacity-60`} />
            </div>
            <div>
              <label className={labelCls}>Rank</label>
              <select value={editForm.rank} onChange={(e) => setEditForm({ ...editForm, rank: e.target.value })} className={inputCls}>
                {RANKS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Name</label>
            <input required value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} placeholder="Full name" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Trade</label>
              <select value={editForm.trade} onChange={(e) => setEditForm({ ...editForm, trade: e.target.value })} className={inputCls}>
                {TRADES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
                {editForm.trade && !TRADES.includes(editForm.trade as any) && (
                  <option value={editForm.trade}>{editForm.trade}</option>
                )}
              </select>
            </div>
            <div>
              <label className={labelCls}>Sqn/Unit</label>
              <input value={editForm.unit} onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })} placeholder="e.g. 155 UASU" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Contact No</label>
            <input inputMode="tel" value={editForm.contact} onChange={(e) => setEditForm({ ...editForm, contact: e.target.value })} placeholder="e.g. 01700000000" className={`${inputCls} font-mono`} />
          </div>
          <div className="flex items-center justify-between gap-3 pt-3 mt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setRemoveOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-red-600 hover:bg-red-500 text-white rounded-lg transition active:scale-95 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" /> Remove
            </button>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setEditBd(null)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={removeOpen}
        onClose={() => setRemoveOpen(false)}
        onConfirm={handleRemoveMember}
        title="Remove Member"
        message={`BD No ${editBd ?? ''} — এই member সব মাসের roster থেকে মুছে যাবে। তার আগের মাসের বিলের হিসাবও আর থাকবে না। নিশ্চিত?`}
        confirmLabel="Remove"
      />

      {/* Add Member modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add Member" subtitle={`Adds to ${activeMonth?.label ?? '—'} roster (Nominal Roll)`} maxWidth="md">
        <form onSubmit={handleAddMember} className="space-y-4">
          {addError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-500/10 border border-red-300 dark:border-red-500/30 rounded-lg px-3 py-2">{addError}</p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>BD No</label>
              <input required inputMode="numeric" value={form.bdNo} onChange={(e) => setForm({ ...form, bdNo: e.target.value.replace(/[^0-9]/g, '') })} placeholder="e.g. 48456" className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>Rank</label>
              <select value={form.rank} onChange={(e) => setForm({ ...form, rank: e.target.value })} className={inputCls}>
                {RANKS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Trade</label>
              <select value={form.trade} onChange={(e) => setForm({ ...form, trade: e.target.value })} className={inputCls}>
                {TRADES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Sqn/Unit</label>
              <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="e.g. 155 UASU" className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Contact No</label>
            <input inputMode="tel" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="e.g. 01700000000" className={`${inputCls} font-mono`} />
          </div>
          <div className="flex items-center justify-end gap-3 pt-3 mt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setAddOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer">
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
