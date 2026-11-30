import React, { useEffect, useMemo, useState } from 'react';
import { Wallet, ArrowDownCircle, ArrowUpCircle, Plus, Edit2, Trash2, Printer } from 'lucide-react';
import {
  loadFundEntries,
  saveFundEntries,
  fundTotals,
  type FundEntry,
} from '../../services/fundStorage';
import { formatTaka, formatDateDDMMMYY, generateUUID, toISODate } from '../../utils/format';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { loadProfile } from '../../services/profile';

export const FundView: React.FC = () => {
  const profile = loadProfile();
  const [entries, setEntries] = useState<FundEntry[]>(() => loadFundEntries());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<FundEntry | null>(null);
  const [dateInput, setDateInput] = useState(toISODate());
  const [titleInput, setTitleInput] = useState('');
  const [typeInput, setTypeInput] = useState<'in' | 'out'>('in');
  const [amountInput, setAmountInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    saveFundEntries(entries);
  }, [entries]);

  const totals = useMemo(() => fundTotals(entries), [entries]);
  const sorted = useMemo(
    () => [...entries].sort((a, b) => b.date.localeCompare(a.date)),
    [entries]
  );

  const openAdd = () => {
    setEditing(null);
    setDateInput(toISODate());
    setTitleInput('');
    setTypeInput('in');
    setAmountInput('');
    setNoteInput('');
    setError('');
    setIsModalOpen(true);
  };

  const openEdit = (entry: FundEntry) => {
    setEditing(entry);
    setDateInput(entry.date);
    setTitleInput(entry.title);
    setTypeInput(entry.type);
    setAmountInput(String(entry.amount));
    setNoteInput(entry.note);
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const title = titleInput.trim();
    const amount = parseFloat(amountInput);
    if (!dateInput) {
      setError('Please select a date.');
      return;
    }
    if (!title) {
      setError('Please enter a title (e.g. Room fund collection, Washroom items).');
      return;
    }
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (editing) {
      setEntries((prev) =>
        prev.map((en) =>
          en.id === editing.id
            ? { ...en, date: dateInput, title, type: typeInput, amount, note: noteInput.trim() }
            : en
        )
      );
    } else {
      setEntries((prev) => [
        ...prev,
        { id: generateUUID(), date: dateInput, title, type: typeInput, amount, note: noteInput.trim() },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (!deletingId) return;
    setEntries((prev) => prev.filter((en) => en.id !== deletingId));
    setDeletingId(null);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60';
  const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-500 dark:text-slate-400 mb-1';
  const cardCls = 'p-3 md:p-3.5 rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800';

  return (
    <div className="space-y-4">
      <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-2.5 md:gap-3">
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400">Fund Balance</span>
            <Wallet className="w-3.5 h-3.5 text-teal-400" />
          </div>
          <div className={`text-xl md:text-3xl font-extrabold font-mono mt-0.5 ${totals.balance < 0 ? 'text-red-300' : 'text-slate-900 dark:text-slate-100'}`}>
            {formatTaka(totals.balance)}
          </div>
          <span className="text-[9px] md:text-[10px] text-slate-500">Room &amp; Washroom Fund</span>
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-emerald-400 font-semibold">Total In</span>
            <ArrowDownCircle className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl md:text-3xl font-extrabold font-mono text-emerald-300 mt-0.5">{formatTaka(totals.totalIn)}</div>
          <span className="text-[9px] md:text-[10px] text-emerald-400/80">Collections &amp; contributions</span>
        </div>
        <div className={cardCls}>
          <div className="flex items-center justify-between">
            <span className="text-[11px] md:text-xs text-red-400 font-semibold">Total Out</span>
            <ArrowUpCircle className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="text-xl md:text-3xl font-extrabold font-mono text-red-300 mt-0.5">{formatTaka(totals.totalOut)}</div>
          <span className="text-[9px] md:text-[10px] text-red-400/80">Room &amp; washroom expenses</span>
        </div>
      </div>

      <div className="no-print flex items-center gap-2">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 flex-1">Fund Ledger — Room &amp; Washroom Fund</h2>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700/60 rounded-lg transition cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" /> Print
        </button>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition shadow-lg shadow-teal-500/20 active:scale-95 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Add Entry
        </button>
      </div>

      <div className="no-print bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden text-slate-800">
        <div className="overflow-auto max-h-[60vh]">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead>
              <tr className="bg-[#2f9be8] text-white font-bold">
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Ser</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Date</th>
                <th className="py-3 px-4 sticky top-0 bg-[#2f9be8]">Title</th>
                <th className="py-3 px-3 sticky top-0 bg-[#2f9be8]">Note</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Type</th>
                <th className="py-3 px-3 text-right sticky top-0 bg-[#2f9be8]">Amount</th>
                <th className="py-3 px-3 text-center sticky top-0 bg-[#2f9be8]">Action</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 bg-white">
                    No fund entries yet. Use “Add Entry” to record the first collection or expense.
                  </td>
                </tr>
              ) : (
                sorted.map((entry, idx) => (
                  <tr key={entry.id} className={`border-t border-slate-200 hover:bg-sky-50 ${idx % 2 ? 'bg-slate-100/70' : 'bg-white'}`}>
                    <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-600">{idx + 1}</td>
                    <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{formatDateDDMMMYY(entry.date)}</td>
                    <td className="py-2.5 px-4 font-semibold text-slate-800">{entry.title}</td>
                    <td className="py-2.5 px-3 text-slate-600">{entry.note || '—'}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase ${entry.type === 'in' ? 'bg-emerald-600' : 'bg-red-600'}`}>
                        {entry.type === 'in' ? 'In' : 'Out'}
                      </span>
                    </td>
                    <td className={`py-2.5 px-3 text-right font-mono font-bold ${entry.type === 'in' ? 'text-emerald-700' : 'text-red-600'}`}>
                      {entry.type === 'in' ? '+' : '−'} {Number(entry.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-center gap-1">
                        <button onClick={() => openEdit(entry)} className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-100 transition cursor-pointer" title="Edit entry">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => setDeletingId(entry.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 transition cursor-pointer" title="Delete entry">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print sheet */}
      <div className="print-sheet">
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '1px' }}>ROOM &amp; WASHROOM FUND</div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>{profile.messName.toUpperCase()} · {profile.base.toUpperCase()}</div>
          <div style={{ fontSize: '13px' }}>Block No : {profile.block} · Room No : {profile.room} · Balance : {formatTaka(totals.balance)}</div>
        </div>
        <table className="print-table" style={{ marginTop: '10px' }}>
          <thead>
            <tr><th>Ser</th><th>Date</th><th>Title</th><th>Note</th><th>Type</th><th style={{ textAlign: 'right' }}>Amount</th></tr>
          </thead>
          <tbody>
            {sorted.map((entry, idx) => (
              <tr key={entry.id}>
                <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                <td>{formatDateDDMMMYY(entry.date)}</td>
                <td>{entry.title}</td>
                <td>{entry.note}</td>
                <td style={{ textAlign: 'center' }}>{entry.type === 'in' ? 'In' : 'Out'}</td>
                <td style={{ textAlign: 'right' }}>{entry.type === 'in' ? '+' : '−'} {Number(entry.amount).toLocaleString('en-IN')}</td>
              </tr>
            ))}
            <tr style={{ fontWeight: 700 }}>
              <td colSpan={5} style={{ textAlign: 'right' }}>Balance</td>
              <td style={{ textAlign: 'right' }}>{totals.balance.toLocaleString('en-IN')}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editing ? 'Edit Fund Entry' : 'Add Fund Entry'}
        subtitle="Room & Washroom Fund"
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Date</label>
              <input type="date" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Type</label>
              <select value={typeInput} onChange={(e) => setTypeInput(e.target.value as 'in' | 'out')} className={inputCls}>
                <option value="in">In (Collection)</option>
                <option value="out">Out (Expense)</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Title</label>
            <input value={titleInput} onChange={(e) => setTitleInput(e.target.value)} placeholder="e.g. Monthly room fund / Washroom cleaning items" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Amount (৳)</label>
            <input value={amountInput} onChange={(e) => setAmountInput(e.target.value.replace(/[^\d.]/g, ''))} inputMode="decimal" placeholder="0" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Note (optional)</label>
            <input value={noteInput} onChange={(e) => setNoteInput(e.target.value)} placeholder="Any details" className={inputCls} />
          </div>
          {error && (
            <p className="text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">{error}</p>
          )}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95 cursor-pointer">
              {editing ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDelete}
        title="Delete Fund Entry"
        message="Remove this fund entry? This cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
};
