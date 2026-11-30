import React, { useMemo, useRef, useState } from 'react';
import {
  Users,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Plus,
  Search,
  Edit2,
  Trash2,
  Download,
  FileText,
  Image as ImageIcon,
  ListPlus,
  CalendarPlus,
  X,
} from 'lucide-react';
import type { MessData, MessMember, MessMonth } from '../../types';
import { memberTotal } from '../../types';
import { formatTaka, generateUUID } from '../../utils/format';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';

// Rank & Trade lists — same as the IIMS / Office Management apps.
const RANKS = ['MWO', 'SWO', 'WO', 'Sgt', 'Cpl', 'LAC', 'AC-1', 'AC-2'];

const TRADES = [
  'Afr Fitt',
  'Eng Fitt',
  'E&I Fitt',
  'Radio Fitt',
  'Armt Fitt',
  'GS',
  'Log Asst',
  'Sec Asst (GD)',
  'Sec Asst (Accts)',
  'Admin Asst',
  'ATCA',
  'Cy Asst',
  'IT Asst',
];

const CUSTOM_TRADE_VALUE = '__CUSTOM__';
const CUSTOM_TRADES_KEY = 'airmenmess_custom_trades_v1';

const loadCustomTrades = (): string[] => {
  try {
    const raw = localStorage.getItem(CUSTOM_TRADES_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((t): t is string => typeof t === 'string')
      : [];
  } catch {
    return [];
  }
};

const saveCustomTrade = (name: string): string[] => {
  const existing = loadCustomTrades();
  if (existing.some((t) => t.toLowerCase() === name.toLowerCase())) return existing;
  const next = [...existing, name];
  try {
    localStorage.setItem(CUSTOM_TRADES_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable — in-memory list still updates for this session
  }
  return next;
};

/** Plain grouped number for table cells; zero shows as a dash. */
const fmtNum = (n: number): string =>
  n === 0 ? '—' : n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

const remarksPillClass = (remarks: string): string => {
  const r = remarks.trim().toLowerCase();
  if (r === 'paid') return 'bg-emerald-600 hover:bg-emerald-500';
  if (r === 'due') return 'bg-red-600 hover:bg-red-500';
  return 'bg-slate-500 hover:bg-slate-400';
};

type RemarksFilter = 'all' | 'paid' | 'due';

interface HeadRow {
  /** Original head name, or null for a newly added head. */
  key: string | null;
  name: string;
}

interface MessModuleProps {
  data: MessData;
  onChange: (data: MessData) => void;
}

export const MessModule: React.FC<MessModuleProps> = ({ data, onChange }) => {
  const setData = (
    updater: MessData | ((prev: MessData) => MessData)
  ) => {
    onChange(typeof updater === 'function' ? updater(data) : updater);
  };
  const [search, setSearch] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const previewRef = useRef<HTMLDivElement>(null);
  const [remarksFilter, setRemarksFilter] = useState<RemarksFilter>('all');

  // Member modal state
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MessMember | null>(null);
  const [bdNoInput, setBdNoInput] = useState('');
  const [rankInput, setRankInput] = useState(RANKS[5]);
  const [nameInput, setNameInput] = useState('');
  const [tradeInput, setTradeInput] = useState(TRADES[1]);
  const [customTradeInput, setCustomTradeInput] = useState('');
  const [unitInput, setUnitInput] = useState('');
  const [contactInput, setContactInput] = useState('');
  const [customTrades, setCustomTrades] = useState<string[]>(() => loadCustomTrades());
  const [chargeInputs, setChargeInputs] = useState<Record<string, string>>({});
  const [remarksSelect, setRemarksSelect] = useState('Due');
  const [remarksOtherInput, setRemarksOtherInput] = useState('');
  const [memberError, setMemberError] = useState('');

  // Month modal state
  const [isMonthModalOpen, setIsMonthModalOpen] = useState(false);
  const [monthLabelInput, setMonthLabelInput] = useState('');
  const [monthHeadRows, setMonthHeadRows] = useState<HeadRow[]>([]);
  const [copyMembersInput, setCopyMembersInput] = useState(true);
  const [monthError, setMonthError] = useState('');

  // Heads modal state
  const [isHeadsModalOpen, setIsHeadsModalOpen] = useState(false);
  const [headRows, setHeadRows] = useState<HeadRow[]>([]);
  const [headsError, setHeadsError] = useState('');

  // Confirm dialogs
  const [deletingMemberId, setDeletingMemberId] = useState<string | null>(null);
  const [isDeleteMonthOpen, setIsDeleteMonthOpen] = useState(false);

  const activeMonth: MessMonth | undefined = useMemo(() => {
    if (data.months.length === 0) return undefined;
    return (
      data.months.find((m) => m.id === data.activeMonthId) ??
      data.months[data.months.length - 1]
    );
  }, [data]);

  const selectMonth = (id: string) => {
    setData((d) => ({ ...d, activeMonthId: id }));
    setRemarksFilter('all');
    setSearch('');
  };

  const updateActiveMonth = (updater: (m: MessMonth) => MessMonth) => {
    if (!activeMonth) return;
    setData((d) => ({
      ...d,
      months: d.months.map((m) => (m.id === activeMonth.id ? updater(m) : m)),
    }));
  };

  // -------------------------------------------------------------------------
  // Aggregates for the overview cards
  // -------------------------------------------------------------------------
  const stats = useMemo(() => {
    if (!activeMonth) {
      return { members: 0, totalBill: 0, collected: 0, due: 0, dueCount: 0, paidCount: 0 };
    }
    let totalBill = 0;
    let collected = 0;
    let due = 0;
    let dueCount = 0;
    let paidCount = 0;
    activeMonth.members.forEach((mem) => {
      const total = memberTotal(mem, activeMonth.heads);
      totalBill += total;
      if (mem.remarks.trim().toLowerCase() === 'paid') {
        collected += total;
        paidCount++;
      } else if (total > 0) {
        due += total;
        dueCount++;
      }
    });
    return { members: activeMonth.members.length, totalBill, collected, due, dueCount, paidCount };
  }, [activeMonth]);

  const columnTotals = useMemo(() => {
    if (!activeMonth) return { perHead: {} as Record<string, number>, grand: 0 };
    const perHead: Record<string, number> = {};
    activeMonth.heads.forEach((h) => {
      perHead[h] = activeMonth.members.reduce(
        (sum, mem) => sum + (Number(mem.charges[h]) || 0),
        0
      );
    });
    return { perHead, grand: Object.values(perHead).reduce((a, b) => a + b, 0) };
  }, [activeMonth]);

  /**
   * Export the bill sheet (Print Preview below) as PDF or JPG.
   * The chosen format downloads, and the sheet image is also copied to
   * the clipboard so it can be pasted anywhere (chat, doc, etc.).
   */
  const handleExport = async (format: 'pdf' | 'jpg') => {
    setExportMenuOpen(false);
    if (!activeMonth || !previewRef.current || exporting) return;
    setExporting(true);
    setExportMsg('');
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(previewRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
      });
      const baseName = `Mess-Bill-${activeMonth.label.replace(/[^a-z0-9]+/gi, '-')}`;

      // Copy the sheet image to the clipboard (paste anywhere)
      let copied = false;
      try {
        const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (pngBlob && navigator.clipboard && 'ClipboardItem' in window) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (format === 'jpg') {
        const jpgBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
        if (jpgBlob) {
          const url = URL.createObjectURL(jpgBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${baseName}.jpg`;
          a.click();
          URL.revokeObjectURL(url);
        }
      } else {
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF({
          orientation: canvas.width >= canvas.height ? 'l' : 'p',
          unit: 'px',
          format: [canvas.width / 2, canvas.height / 2],
          hotfix: 'px_scaling',
        } as any);
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, canvas.width / 2, canvas.height / 2);
        pdf.save(`${baseName}.pdf`);
      }
      setExportMsg(
        copied
          ? `${format.toUpperCase()} download হয়েছে — আর ছবিটা copy হয়ে আছে, যেকোনো জায়গায় paste (Ctrl+V) করলেই পাবেন।`
          : `${format.toUpperCase()} download হয়েছে। (এই browser-এ clipboard copy হয়নি)`
      );
    } catch {
      setExportMsg('Export হয়নি — আবার চেষ্টা করুন।');
    } finally {
      setExporting(false);
    }
  };

  /** The formal bill sheet — used by both the hidden print sheet and the on-screen Print Preview. */
  const renderSheet = () => {
    if (!activeMonth) return null;
    return (
      <>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '20px', fontWeight: 800, letterSpacing: '1px' }}>
            AIRMEN&apos;S MESS
          </div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>BAF BASE ZHR</div>
          <div style={{ fontSize: '13px' }}>Mess Bill &amp; Boy Bill</div>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '12px',
            fontWeight: 600,
            margin: '10px 0 6px',
          }}
        >
          <span>Block No : 182</span>
          <span>Room No : 05</span>
          <span>Month : {activeMonth.label}</span>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="print-table">
            <thead>
              <tr>
                <th>Ser</th>
                <th>BD No</th>
                <th>Rank</th>
                <th>Name</th>
                <th>Trade</th>
                {activeMonth.heads.map((h) => (
                  <th key={h} style={{ textAlign: 'right' }}>{h}</th>
                ))}
                <th style={{ textAlign: 'right' }}>Total</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {activeMonth.members.map((mem, idx) => (
                <tr key={mem.id}>
                  <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                  <td style={{ textAlign: 'center' }}>{mem.bdNo}</td>
                  <td>{mem.rank}</td>
                  <td>{mem.name}</td>
                  <td>{mem.trade}</td>
                  {activeMonth.heads.map((h) => (
                    <td key={h} style={{ textAlign: 'right' }}>
                      {fmtNum(Number(mem.charges[h]) || 0)}
                    </td>
                  ))}
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>
                    {fmtNum(memberTotal(mem, activeMonth.heads))}
                  </td>
                  <td style={{ textAlign: 'center' }}>{mem.remarks}</td>
                </tr>
              ))}
              <tr style={{ fontWeight: 700 }}>
                <td colSpan={5} style={{ textAlign: 'right' }}>Total</td>
                {activeMonth.heads.map((h) => (
                  <td key={h} style={{ textAlign: 'right' }}>
                    {fmtNum(columnTotals.perHead[h] || 0)}
                  </td>
                ))}
                <td style={{ textAlign: 'right' }}>{fmtNum(columnTotals.grand)}</td>
                <td />
              </tr>
            </tbody>
          </table>
        </div>
        <div style={{ marginTop: '56px', textAlign: 'right' }}>
          <div
            style={{
              display: 'inline-block',
              borderTop: '1px solid #000',
              paddingTop: '4px',
              minWidth: '160px',
              textAlign: 'center',
              fontSize: '12px',
            }}
          >
            Signature
          </div>
        </div>
      </>
    );
  };

  const displayMembers = useMemo(() => {
    if (!activeMonth) return [];
    const q = search.trim().toLowerCase();
    return activeMonth.members.filter((mem) => {
      if (remarksFilter === 'paid' && mem.remarks.trim().toLowerCase() !== 'paid') return false;
      if (remarksFilter === 'due') {
        const isDue = mem.remarks.trim().toLowerCase() !== 'paid' && memberTotal(mem, activeMonth.heads) > 0;
        if (!isDue) return false;
      }
      if (q && !mem.name.toLowerCase().includes(q) && !mem.bdNo.includes(q)) return false;
      return true;
    });
  }, [activeMonth, search, remarksFilter]);

  // -------------------------------------------------------------------------
  // Member handlers
  // -------------------------------------------------------------------------
  const openAddMemberModal = () => {
    if (!activeMonth) return;
    setEditingMember(null);
    setBdNoInput('');
    setRankInput(RANKS[5]);
    setNameInput('');
    setTradeInput(TRADES[1]);
    setCustomTradeInput('');
    setUnitInput('');
    setContactInput('');
    const charges: Record<string, string> = {};
    activeMonth.heads.forEach((h) => {
      charges[h] = '';
    });
    setChargeInputs(charges);
    setRemarksSelect('Due');
    setRemarksOtherInput('');
    setMemberError('');
    setIsMemberModalOpen(true);
  };

  const openEditMemberModal = (member: MessMember) => {
    if (!activeMonth) return;
    setEditingMember(member);
    setBdNoInput(member.bdNo);
    setRankInput(member.rank || RANKS[5]);
    setNameInput(member.name);
    setUnitInput(member.unit ?? '');
    setContactInput(member.contact ?? '');
    if (TRADES.includes(member.trade) || customTrades.includes(member.trade)) {
      setTradeInput(member.trade);
      setCustomTradeInput('');
    } else if (member.trade) {
      setTradeInput(CUSTOM_TRADE_VALUE);
      setCustomTradeInput(member.trade);
    } else {
      setTradeInput(TRADES[1]);
      setCustomTradeInput('');
    }
    const charges: Record<string, string> = {};
    activeMonth.heads.forEach((h) => {
      const v = Number(member.charges[h]) || 0;
      charges[h] = v === 0 ? '' : String(v);
    });
    setChargeInputs(charges);
    const r = member.remarks.trim();
    if (['Paid', 'Due', 'Tdy'].includes(r)) {
      setRemarksSelect(r);
      setRemarksOtherInput('');
    } else {
      setRemarksSelect('__OTHER__');
      setRemarksOtherInput(r);
    }
    setMemberError('');
    setIsMemberModalOpen(true);
  };

  const handleSaveMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMonth) return;
    const bdNo = bdNoInput.trim();
    const name = nameInput.trim();
    if (!/^\d+$/.test(bdNo)) {
      setMemberError('Please enter a valid BD No (digits only).');
      return;
    }
    if (!name) {
      setMemberError('Please enter the member name.');
      return;
    }
    const duplicate = activeMonth.members.some(
      (m) => m.bdNo === bdNo && (!editingMember || m.id !== editingMember.id)
    );
    if (duplicate) {
      setMemberError(`BD No ${bdNo} already exists in ${activeMonth.label}.`);
      return;
    }

    let trade = tradeInput;
    if (tradeInput === CUSTOM_TRADE_VALUE) {
      trade = customTradeInput.trim();
      if (!trade) {
        setMemberError('Please enter the custom trade name.');
        return;
      }
      setCustomTrades(saveCustomTrade(trade));
    }

    const charges: Record<string, number> = {};
    activeMonth.heads.forEach((h) => {
      const v = parseFloat(chargeInputs[h] ?? '');
      charges[h] = isNaN(v) || v < 0 ? 0 : v;
    });

    const remarks =
      remarksSelect === '__OTHER__' ? remarksOtherInput.trim() : remarksSelect;

    if (editingMember) {
      updateActiveMonth((m) => ({
        ...m,
        members: m.members.map((mem) =>
          mem.id === editingMember.id
            ? { ...mem, bdNo, rank: rankInput, name, trade, charges, remarks, unit: unitInput.trim() || undefined, contact: contactInput.trim() || undefined }
            : mem
        ),
      }));
    } else {
      const member: MessMember = {
        id: generateUUID(),
        bdNo,
        rank: rankInput,
        name,
        trade,
        charges,
        unit: unitInput.trim() || undefined,
        contact: contactInput.trim() || undefined,
        remarks,
      };
      updateActiveMonth((m) => ({ ...m, members: [...m.members, member] }));
    }
    setIsMemberModalOpen(false);
  };

  const toggleRemarks = (member: MessMember) => {
    const next = member.remarks.trim().toLowerCase() === 'paid' ? 'Due' : 'Paid';
    updateActiveMonth((m) => ({
      ...m,
      members: m.members.map((mem) =>
        mem.id === member.id ? { ...mem, remarks: next } : mem
      ),
    }));
  };

  const handleDeleteMember = () => {
    if (!deletingMemberId) return;
    updateActiveMonth((m) => ({
      ...m,
      members: m.members.filter((mem) => mem.id !== deletingMemberId),
    }));
    setDeletingMemberId(null);
  };

  // -------------------------------------------------------------------------
  // Month handlers
  // -------------------------------------------------------------------------
  const openAddMonthModal = () => {
    const prev = data.months[data.months.length - 1];
    setMonthLabelInput('');
    setMonthHeadRows((prev?.heads ?? []).map((h) => ({ key: h, name: h })));
    setCopyMembersInput(!!prev);
    setMonthError('');
    setIsMonthModalOpen(true);
  };

  const handleSaveMonth = (e: React.FormEvent) => {
    e.preventDefault();
    const label = monthLabelInput.trim();
    if (!label) {
      setMonthError('Please enter the month label (e.g. Sep 2026).');
      return;
    }
    if (data.months.some((m) => m.label.toLowerCase() === label.toLowerCase())) {
      setMonthError(`A month named "${label}" already exists.`);
      return;
    }
    const heads = monthHeadRows.map((r) => r.name.trim()).filter(Boolean);
    if (heads.length === 0) {
      setMonthError('Please add at least one charge head.');
      return;
    }
    if (new Set(heads.map((h) => h.toLowerCase())).size !== heads.length) {
      setMonthError('Charge head names must be unique.');
      return;
    }
    const prev = data.months[data.months.length - 1];
    const members: MessMember[] =
      copyMembersInput && prev
        ? prev.members.map((mem) => ({
            id: generateUUID(),
            bdNo: mem.bdNo,
            rank: mem.rank,
            name: mem.name,
            trade: mem.trade,
            charges: Object.fromEntries(heads.map((h) => [h, 0])),
            remarks: 'Due',
          }))
        : [];
    const month: MessMonth = { id: generateUUID(), label, heads, members };
    setData((d) => ({ ...d, months: [...d.months, month], activeMonthId: month.id }));
    setIsMonthModalOpen(false);
  };

  const handleDeleteMonth = () => {
    if (!activeMonth) return;
    setData((d) => {
      const months = d.months.filter((m) => m.id !== activeMonth.id);
      return {
        ...d,
        months,
        activeMonthId: months[months.length - 1]?.id,
      };
    });
    setIsDeleteMonthOpen(false);
  };

  // -------------------------------------------------------------------------
  // Heads handlers
  // -------------------------------------------------------------------------
  const openHeadsModal = () => {
    if (!activeMonth) return;
    setHeadRows(activeMonth.heads.map((h) => ({ key: h, name: h })));
    setHeadsError('');
    setIsHeadsModalOpen(true);
  };

  const handleSaveHeads = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = headRows
      .map((r) => ({ key: r.key, name: r.name.trim() }))
      .filter((r) => r.name);
    if (cleaned.length === 0) {
      setHeadsError('A month needs at least one charge head.');
      return;
    }
    if (new Set(cleaned.map((r) => r.name.toLowerCase())).size !== cleaned.length) {
      setHeadsError('Charge head names must be unique.');
      return;
    }
    updateActiveMonth((m) => ({
      ...m,
      heads: cleaned.map((r) => r.name),
      members: m.members.map((mem) => {
        const charges: Record<string, number> = {};
        cleaned.forEach((r) => {
          charges[r.name] = r.key ? Number(mem.charges[r.key]) || 0 : 0;
        });
        return { ...mem, charges };
      }),
    }));
    setIsHeadsModalOpen(false);
  };

  const renderHeadRowsEditor = (
    rows: HeadRow[],
    setRows: React.Dispatch<React.SetStateAction<HeadRow[]>>
  ) => (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div key={i} className="flex items-center gap-2">
          <input
            value={row.name}
            onChange={(e) =>
              setRows(rows.map((r, j) => (j === i ? { ...r, name: e.target.value } : r)))
            }
            placeholder="Charge head name"
            className="flex-1 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
          />
          <button
            type="button"
            onClick={() => setRows(rows.filter((_, j) => j !== i))}
            className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-300 hover:bg-red-500/10 transition"
            title="Remove head"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRows([...rows, { key: null, name: '' }])}
        className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 rounded-lg transition"
      >
        <Plus className="w-3.5 h-3.5" /> Add Head
      </button>
    </div>
  );

  const inputCls =
    'w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60';
  const labelCls = 'block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1';

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="space-y-4">
      <div className="no-print space-y-4">
        {/* Month selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {data.months.map((m) => (
              <button
                key={m.id}
                onClick={() => selectMonth(m.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition active:scale-95 ${
                  activeMonth && m.id === activeMonth.id
                    ? 'bg-[#2f9be8] text-white shadow-lg shadow-sky-500/25'
                    : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
            <button
              onClick={openAddMonthModal}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-teal-300 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 transition active:scale-95"
            >
              <CalendarPlus className="w-3.5 h-3.5" /> Add Month
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or BD No…"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/60"
            />
          </div>
          <button
            onClick={openHeadsModal}
            disabled={!activeMonth}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700/60 rounded-lg transition disabled:opacity-40"
          >
            <ListPlus className="w-3.5 h-3.5" /> Edit Heads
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
          <button
            onClick={() => setIsDeleteMonthOpen(true)}
            disabled={!activeMonth}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg transition disabled:opacity-40"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Month
          </button>
          <button
            onClick={openAddMemberModal}
            disabled={!activeMonth}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition shadow-lg shadow-teal-500/20 active:scale-95 disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" /> Add Member
          </button>
        </div>

        {/* Bill table */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-sm text-slate-800">
          <div className="overflow-auto max-h-[65vh]">
            <table className="w-full min-w-[780px] text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#2f9be8] text-white font-bold">
                  <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Ser</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">BD No</th>
                  <th className="py-3 px-3 whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Rank</th>
                  <th className="py-3 px-4 whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Name</th>
                  <th className="py-3 px-3 whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Trade</th>
                  {activeMonth?.heads.map((h) => (
                    <th key={h} className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">
                      {h}
                    </th>
                  ))}
                  <th className="py-3 px-3 text-right whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Total</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Remarks</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap sticky top-0 z-10 bg-[#2f9be8]">Action</th>
                </tr>
              </thead>
              <tbody>
                {!activeMonth ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-slate-500 bg-white">
                      No month yet. Use “Add Month” to create the first bill.
                    </td>
                  </tr>
                ) : displayMembers.length === 0 ? (
                  <tr>
                    <td colSpan={8 + activeMonth.heads.length} className="py-12 text-center text-slate-500 bg-white">
                      No members match the current search/filter.
                    </td>
                  </tr>
                ) : (
                  displayMembers.map((mem, idx) => {
                    const total = memberTotal(mem, activeMonth.heads);
                    return (
                      <tr
                        key={mem.id}
                        className={`border-t border-slate-200 hover:bg-sky-50 transition ${
                          idx % 2 ? 'bg-slate-100/70' : 'bg-white'
                        }`}
                      >
                        <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-600">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 text-center font-mono text-slate-700">{mem.bdNo}</td>
                        <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.rank}</td>
                        <td className="py-2.5 px-4 font-semibold text-slate-800 whitespace-nowrap">{mem.name}</td>
                        <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">{mem.trade}</td>
                        {activeMonth.heads.map((h) => (
                          <td key={h} className="py-2.5 px-3 text-right font-mono text-slate-700">
                            {fmtNum(Number(mem.charges[h]) || 0)}
                          </td>
                        ))}
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">
                          {fmtNum(total)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            onClick={() => toggleRemarks(mem)}
                            title="Click to toggle Paid / Due"
                            className={`px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-wide active:scale-95 transition ${remarksPillClass(mem.remarks)}`}
                          >
                            {mem.remarks || '—'}
                          </button>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openEditMemberModal(mem)}
                              className="p-1.5 rounded-lg text-sky-700 hover:bg-sky-100 transition"
                              title="Edit member"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setDeletingMemberId(mem.id)}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 transition"
                              title="Delete member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              {activeMonth && activeMonth.members.length > 0 && (
                <tfoot>
                  <tr className="bg-slate-200 font-bold text-slate-900 border-t-2 border-slate-300">
                    <td colSpan={5} className="py-2.5 px-4 text-right">
                      Total
                    </td>
                    {activeMonth.heads.map((h) => (
                      <td key={h} className="py-2.5 px-3 text-right font-mono">
                        {fmtNum(columnTotals.perHead[h] || 0)}
                      </td>
                    ))}
                    <td className="py-2.5 px-3 text-right font-mono">{fmtNum(columnTotals.grand)}</td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Print Preview — visible below the bill table; Export renders this */}
      {activeMonth && (
        <div className="no-print space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wider">Print Preview</h3>
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{activeMonth.label} • Export থেকে PDF/JPG download হবে</span>
          </div>
          {exportMsg && (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 rounded-lg px-3 py-2">{exportMsg}</p>
          )}
          <div className="bg-white rounded-xl shadow-md border border-slate-200 overflow-hidden">
            <div ref={previewRef} className="bg-white text-black p-5 sm:p-6" style={{ fontFamily: 'Arial, sans-serif' }}>
              {renderSheet()}
            </div>
          </div>
        </div>
      )}

      {/* Print sheet — only visible when printing */}
      {/* ------------------------------------------------------------------ */}
      {activeMonth && <div className="print-sheet">{renderSheet()}</div>}

      {/* ------------------------------------------------------------------ */}
      {/* Member modal */}
      {/* ------------------------------------------------------------------ */}
      <Modal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        title={editingMember ? 'Edit Member' : 'Add Member'}
        subtitle={activeMonth ? `Month: ${activeMonth.label}` : undefined}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveMember} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>BD No</label>
              <input
                value={bdNoInput}
                onChange={(e) => setBdNoInput(e.target.value.replace(/[^\d]/g, ''))}
                inputMode="numeric"
                placeholder="e.g. 472012"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Rank</label>
              <select
                value={rankInput}
                onChange={(e) => setRankInput(e.target.value)}
                className={inputCls}
              >
                {RANKS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Name</label>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Member name"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Trade</label>
            <select
              value={tradeInput}
              onChange={(e) => setTradeInput(e.target.value)}
              className={inputCls}
            >
              {TRADES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
              {customTrades
                .filter((t) => !TRADES.includes(t))
                .map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              <option value={CUSTOM_TRADE_VALUE}>Custom…</option>
            </select>
            {tradeInput === CUSTOM_TRADE_VALUE && (
              <input
                value={customTradeInput}
                onChange={(e) => setCustomTradeInput(e.target.value)}
                placeholder="Enter custom trade"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Sqn/Unit</label>
              <input
                value={unitInput}
                onChange={(e) => setUnitInput(e.target.value)}
                placeholder="e.g. 155 UASU"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Contact No</label>
              <input
                value={contactInput}
                onChange={(e) => setContactInput(e.target.value)}
                inputMode="tel"
                placeholder="e.g. 01700000000"
                className={inputCls}
              />
            </div>
          </div>

          {activeMonth && activeMonth.heads.length > 0 && (
            <div>
              <label className={labelCls}>Charges (৳)</label>
              <div className="grid grid-cols-2 gap-3">
                {activeMonth.heads.map((h) => (
                  <div key={h}>
                    <label className="block text-[11px] text-slate-500 mb-1">{h}</label>
                    <input
                      value={chargeInputs[h] ?? ''}
                      onChange={(e) =>
                        setChargeInputs((c) => ({
                          ...c,
                          [h]: e.target.value.replace(/[^\d.]/g, ''),
                        }))
                      }
                      inputMode="decimal"
                      placeholder="0"
                      className={inputCls}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Total: <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                  {formatTaka(
                    activeMonth.heads.reduce(
                      (sum, h) => sum + (parseFloat(chargeInputs[h] ?? '') || 0),
                      0
                    )
                  )}
                </span>
              </p>
            </div>
          )}

          <div>
            <label className={labelCls}>Remarks</label>
            <select
              value={remarksSelect}
              onChange={(e) => setRemarksSelect(e.target.value)}
              className={inputCls}
            >
              <option value="Paid">Paid</option>
              <option value="Due">Due</option>
              <option value="Tdy">Tdy</option>
              <option value="__OTHER__">Other…</option>
            </select>
            {remarksSelect === '__OTHER__' && (
              <input
                value={remarksOtherInput}
                onChange={(e) => setRemarksOtherInput(e.target.value)}
                placeholder="Enter remarks"
                className={`${inputCls} mt-2`}
              />
            )}
          </div>

          {memberError && (
            <p className="text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {memberError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsMemberModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95"
            >
              {editingMember ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Month modal */}
      <Modal
        isOpen={isMonthModalOpen}
        onClose={() => setIsMonthModalOpen(false)}
        title="Add Month"
        subtitle="New month starts from the previous month's charge heads"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveMonth} className="space-y-4">
          <div>
            <label className={labelCls}>Month Label</label>
            <input
              value={monthLabelInput}
              onChange={(e) => setMonthLabelInput(e.target.value)}
              placeholder="e.g. Sep 2026"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Charge Heads</label>
            {renderHeadRowsEditor(monthHeadRows, setMonthHeadRows)}
          </div>
          {data.months.length > 0 && (
            <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={copyMembersInput}
                onChange={(e) => setCopyMembersInput(e.target.checked)}
                className="w-4 h-4 accent-teal-500"
              />
              Copy members from {data.months[data.months.length - 1].label} (charges reset to 0)
            </label>
          )}
          {monthError && (
            <p className="text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {monthError}
            </p>
          )}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsMonthModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95"
            >
              Create Month
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Heads modal */}
      <Modal
        isOpen={isHeadsModalOpen}
        onClose={() => setIsHeadsModalOpen(false)}
        title="Edit Charge Heads"
        subtitle={activeMonth ? `Month: ${activeMonth.label}` : undefined}
        maxWidth="lg"
      >
        <form onSubmit={handleSaveHeads} className="space-y-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Renaming a head keeps its amounts. Removing a head deletes its amounts
            from every member in this month.
          </p>
          {renderHeadRowsEditor(headRows, setHeadRows)}
          {headsError && (
            <p className="text-xs font-medium text-red-300 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2">
              {headsError}
            </p>
          )}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsHeadsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold bg-teal-500 hover:bg-teal-400 text-white rounded-lg transition active:scale-95"
            >
              Save Heads
            </button>
          </div>
        </form>
      </Modal>

      {/* Confirm dialogs */}
      <ConfirmModal
        isOpen={!!deletingMemberId}
        onClose={() => setDeletingMemberId(null)}
        onConfirm={handleDeleteMember}
        title="Delete Member"
        message="Remove this member from the selected month's bill? This cannot be undone."
        confirmLabel="Delete"
      />
      <ConfirmModal
        isOpen={isDeleteMonthOpen}
        onClose={() => setIsDeleteMonthOpen(false)}
        onConfirm={handleDeleteMonth}
        title="Delete Month"
        message={`Delete the entire bill for "${activeMonth?.label}" including all its members? This cannot be undone.`}
        confirmLabel="Delete Month"
      />
    </div>
  );
};
