/**
 * User Management — modelled on Office Management's UserManagementTab:
 * "User Directory" header with search + filters + Add New User, a
 * centered table (Ser No, User ID, Name, Role, Status), a profile
 * detail view on row click (back chevron, Edit Profile, Delete), an
 * Add New User modal and a delete confirmation. Airmen Mess users are
 * the login portal's registered members (local data), so Role is USER
 * and Status is Approved (ACTIVE) / Pending.
 */

import React, { useMemo, useState } from 'react';
import { Search, ChevronLeft, Settings as SettingsIcon, UserCog, Trash2, X } from 'lucide-react';
import {
  loadUsers,
  addRegisteredUser,
  updateRegisteredUser,
  resetUserPin,
  deleteUser,
  findUser,
  type RegisteredUser,
} from '../../utils/userStore';

const RANKS = ['MWO', 'SWO', 'WO', 'Sgt', 'Cpl', 'LAC', 'AC-1', 'AC-2'];
const TRADES = [
  'Afr Fitt', 'Eng Fitt', 'E&I Fitt', 'Radio Fitt', 'Armt Fitt', 'GS', 'Log Asst',
  'Sec Asst (GD)', 'Sec Asst (Accts)', 'Admin Asst', 'ATCA', 'Cy Asst', 'IT Asst',
];

const fieldCls =
  'w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm text-slate-900 dark:text-white outline-none focus:border-emerald-500';
const labelCls = 'text-[11px] font-bold text-slate-400 uppercase tracking-wider';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<RegisteredUser[]>(() => loadUsers());
  const [searchQuery, setSearchQuery] = useState('');
  const [tradeFilter, setTradeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'approved' | 'pending'>('ALL');

  const [selectedBdNo, setSelectedBdNo] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editRank, setEditRank] = useState('');
  const [editName, setEditName] = useState('');
  const [editTrade, setEditTrade] = useState('');
  const [editUnit, setEditUnit] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editStatus, setEditStatus] = useState<'approved' | 'pending'>('approved');
  const [editPin, setEditPin] = useState('');
  const [formError, setFormError] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const [isAdding, setIsAdding] = useState(false);
  const [newUser, setNewUser] = useState({ bdNo: '', name: '', rank: 'LAC', trade: 'Eng Fitt', unit: '', mobile: '', pin: '' });
  const [addError, setAddError] = useState('');

  const refresh = () => setUsers(loadUsers());
  const selected = selectedBdNo ? users.find((u) => u.bdNo === selectedBdNo) ?? null : null;

  const tradesList = useMemo(
    () => Array.from(new Set(users.map((u) => u.trade).filter(Boolean))).sort(),
    [users]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return users.filter((u) => {
      if (tradeFilter !== 'ALL' && u.trade !== tradeFilter) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (q && !u.bdNo.includes(q) && !u.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [users, searchQuery, tradeFilter, statusFilter]);

  const openProfile = (user: RegisteredUser) => {
    setSelectedBdNo(user.bdNo);
    setIsEditing(false);
    setFormError('');
    setEditRank(user.rank);
    setEditName(user.name);
    setEditTrade(user.trade);
    setEditUnit(user.unit);
    setEditMobile(user.mobile);
    setEditStatus(user.status);
    setEditPin('');
  };

  const closeProfile = () => {
    setSelectedBdNo(null);
    setIsEditing(false);
    setShowDeleteConfirm(false);
  };

  const handleSaveProfile = () => {
    if (!selected) return;
    if (!editName.trim()) {
      setFormError('Name cannot be empty.');
      return;
    }
    if (editPin && editPin.trim().length < 4) {
      setFormError('New PIN must be at least 4 characters.');
      return;
    }
    updateRegisteredUser(selected.bdNo, {
      rank: editRank,
      name: editName.trim(),
      trade: editTrade,
      unit: editUnit.trim(),
      mobile: editMobile.trim(),
      status: editStatus,
    });
    if (editPin) resetUserPin(selected.bdNo, editPin.trim());
    refresh();
    setIsEditing(false);
    setEditPin('');
  };

  const handleAddUser = () => {
    setAddError('');
    const bdNo = newUser.bdNo.trim();
    if (!/^\d+$/.test(bdNo) || !newUser.name.trim()) return;
    if (bdNo === '48456') {
      setAddError('Protected Master Admin ID cannot be added manually.');
      return;
    }
    if (findUser(bdNo)) {
      setAddError(`User ID ${bdNo} already exists.`);
      return;
    }
    if (!newUser.pin || newUser.pin.trim().length < 4) {
      setAddError('Please set a login PIN (at least 4 characters).');
      return;
    }
    addRegisteredUser(
      {
        bdNo,
        rank: newUser.rank,
        name: newUser.name.trim(),
        trade: newUser.trade,
        unit: newUser.unit.trim(),
        mobile: newUser.mobile.trim(),
        pin: newUser.pin.trim(),
      },
      'approved'
    );
    refresh();
    setIsAdding(false);
    setNewUser({ bdNo: '', name: '', rank: 'LAC', trade: 'Eng Fitt', unit: '', mobile: '', pin: '' });
  };

  const statusBadge = (status: 'approved' | 'pending') =>
    status === 'approved' ? (
      <span className="px-2 py-1 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300">ACTIVE</span>
    ) : (
      <span className="px-2 py-1 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300">PENDING</span>
    );

  /* ------------------------------ Profile view ------------------------------ */
  if (selected) {
    return (
      <div className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4 bg-slate-50/50 dark:bg-slate-900/50">
          <button onClick={closeProfile} className="p-2 -ml-2 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">{selected.name}</h2>
            <p className="text-xs font-bold text-slate-500">{selected.bdNo}</p>
          </div>
          {!isEditing && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center gap-2 cursor-pointer"
              >
                <SettingsIcon className="w-4 h-4" /> Edit Profile
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-2 bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-500/30 rounded-xl transition-colors cursor-pointer"
                title="Remove User"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm">
              {formError && (
                <div className="mb-4 rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/30 px-4 py-3 text-xs font-bold text-red-700 dark:text-red-300">
                  {formError}
                </div>
              )}
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-6 flex items-center gap-3">
                <UserCog className="w-6 h-6 text-emerald-500" />
                Profile Details
              </h3>

              {!isEditing ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6">
                  {(
                    [
                      ['User ID', selected.bdNo],
                      ['Rank', selected.rank],
                      ['Name', selected.name],
                      ['Trade', selected.trade],
                      ['Unit', selected.unit || '—'],
                      ['Mobile', selected.mobile || '—'],
                      ['Role', 'USER'],
                      ['Registered', new Date(selected.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })],
                    ] as Array<[string, string]>
                  ).map(([label, value]) => (
                    <div key={label}>
                      <div className={labelCls}>{label}</div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">{value}</div>
                    </div>
                  ))}
                  <div>
                    <div className={labelCls}>Status</div>
                    <div className="mt-1">{statusBadge(selected.status)}</div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className={`${labelCls} mb-1`}>Rank</div>
                      <select value={editRank} onChange={(e) => setEditRank(e.target.value)} className={fieldCls}>
                        {RANKS.map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Name</div>
                      <input value={editName} onChange={(e) => setEditName(e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Trade</div>
                      <select value={editTrade} onChange={(e) => setEditTrade(e.target.value)} className={fieldCls}>
                        {TRADES.map((t) => (
                          <option key={t} value={t}>{t}</option>
                        ))}
                        {editTrade && !TRADES.includes(editTrade) && <option value={editTrade}>{editTrade}</option>}
                      </select>
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Unit</div>
                      <input value={editUnit} onChange={(e) => setEditUnit(e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Mobile</div>
                      <input value={editMobile} onChange={(e) => setEditMobile(e.target.value)} className={fieldCls} />
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Status</div>
                      <select value={editStatus} onChange={(e) => setEditStatus(e.target.value as 'approved' | 'pending')} className={fieldCls}>
                        <option value="approved">Active (Approved)</option>
                        <option value="pending">Pending</option>
                      </select>
                    </div>
                    <div>
                      <div className={`${labelCls} mb-1`}>Reset Login PIN (optional)</div>
                      <input value={editPin} onChange={(e) => setEditPin(e.target.value)} placeholder="Leave blank to keep current PIN" className={fieldCls} />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-2">
                    <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
                      Cancel
                    </button>
                    <button onClick={handleSaveProfile} className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors cursor-pointer">
                      Save Changes
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Delete confirm */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-700">
              <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">Remove User</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                Remove {selected.rank} {selected.name} ({selected.bdNo})? They will no longer be able to log in.
              </p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    deleteUser(selected.bdNo);
                    refresh();
                    closeProfile();
                  }}
                  className="px-4 py-2 rounded-xl text-sm font-bold bg-red-500 text-white hover:bg-red-600 shadow-sm shadow-red-500/20 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ------------------------------ Directory view ------------------------------ */
  return (
    <div className="flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
      <div className="px-5 py-5 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1e293b] flex flex-col gap-4 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1">
            <h2 className="text-lg font-black text-slate-900 dark:text-white uppercase tracking-wider">User Directory</h2>
            <p className="text-xs font-bold text-slate-500">Manage {users.length} total users</p>
          </div>
          <button
            onClick={() => {
              setAddError('');
              setIsAdding(true);
            }}
            className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-colors whitespace-nowrap cursor-pointer"
          >
            Add New User
          </button>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by User ID or Name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:border-emerald-500 outline-none text-slate-900 dark:text-white"
            />
          </div>
          <select
            value={tradeFilter}
            onChange={(e) => setTradeFilter(e.target.value)}
            className="sm:w-40 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 outline-none h-10 cursor-pointer"
          >
            <option value="ALL">All Trades</option>
            {tradesList.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'approved' | 'pending')}
            className="sm:w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2 py-2 text-sm text-slate-900 dark:text-white focus:border-emerald-500 outline-none h-10 cursor-pointer"
          >
            <option value="ALL">All Status</option>
            <option value="approved">Active</option>
            <option value="pending">Pending</option>
          </select>
        </div>
      </div>

      <div className="overflow-auto">
        <table className="w-full text-center min-w-[560px]">
          <thead>
            <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Ser No</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">User ID</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Name</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
              <th className="px-4 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((user, idx) => (
              <tr
                key={user.bdNo}
                onClick={() => openProfile(user)}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 font-mono">{idx + 1}</td>
                <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white font-mono">{user.bdNo}</td>
                <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{user.rank} {user.name}</td>
                <td className="px-4 py-3 text-sm">
                  <span className="px-2 py-1 rounded text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">USER</span>
                </td>
                <td className="px-4 py-3 text-sm">{statusBadge(user.status)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No users found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add New User modal */}
      {isAdding && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-slate-900 dark:text-white">Add New User</h4>
              <button onClick={() => setIsAdding(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {addError && (
              <div className="mb-4 rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/30 px-3 py-2 text-xs font-bold text-red-700 dark:text-red-300">
                {addError}
              </div>
            )}
            <div className="space-y-4">
              <input type="text" inputMode="numeric" placeholder="User ID (Only numbers)" value={newUser.bdNo} onChange={(e) => setNewUser({ ...newUser, bdNo: e.target.value.replace(/[^0-9]/g, '') })} className={`${fieldCls} font-mono`} />
              <input type="text" placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} className={fieldCls} />
              <select value={newUser.rank} onChange={(e) => setNewUser({ ...newUser, rank: e.target.value })} className={fieldCls}>
                {RANKS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <select value={newUser.trade} onChange={(e) => setNewUser({ ...newUser, trade: e.target.value })} className={fieldCls}>
                {TRADES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <input type="text" placeholder="Unit" value={newUser.unit} onChange={(e) => setNewUser({ ...newUser, unit: e.target.value })} className={fieldCls} />
              <input type="text" placeholder="Mobile No" value={newUser.mobile} onChange={(e) => setNewUser({ ...newUser, mobile: e.target.value })} className={fieldCls} />
              <input type="text" inputMode="numeric" placeholder="User Login Portal PIN (only numbers)" value={newUser.pin} onChange={(e) => setNewUser({ ...newUser, pin: e.target.value.replace(/[^0-9]/g, '') })} className={`${fieldCls} font-mono`} />
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsAdding(false)} className="px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer">
                Cancel
              </button>
              <button onClick={handleAddUser} disabled={!newUser.bdNo || !newUser.name} className="px-4 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl disabled:opacity-50 transition-colors cursor-pointer">
                Add User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
