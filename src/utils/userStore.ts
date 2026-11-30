/**
 * Client-side user store for the Airmen Mess login gate.
 *
 * Everything lives in localStorage — there is no backend. Registered members
 * are stored here; the Master account is virtual (never written to storage).
 */

export interface RegisteredUser {
  bdNo: string;
  rank: string;
  name: string;
  trade: string;
  unit: string;
  mobile: string;
  pin: string;
  status: 'pending' | 'approved';
  createdAt: string; // ISO timestamp of registration
}

export interface LoginRecord {
  bdNo: string;
  name: string;
  at: string; // ISO timestamp
  success: boolean;
}

export const USERS_STORAGE_KEY = 'airmenmess_users_v1';
export const LOGINS_STORAGE_KEY = 'airmenmess_logins_v1';
export const CURRENT_USER_KEY = 'airmenmess_current_user';

const MAX_LOGIN_RECORDS = 200;

/** Master account — virtual, never stored in the users list. */
export const MASTER_ID = '48456';
export const MASTER_PIN = '1111';
export const MASTER_NAME = 'Master Owner';

const MASTER_PIN_OVERRIDE_KEY = 'airmenmess_master_pin_v1';

/** Effective master PIN: Settings override if set, otherwise the default. */
export function getMasterPin(): string {
  try {
    const override = localStorage.getItem(MASTER_PIN_OVERRIDE_KEY);
    if (override && override.trim()) return override;
  } catch {
    // storage unavailable
  }
  return MASTER_PIN;
}

export function setMasterPin(pin: string): void {
  try {
    localStorage.setItem(MASTER_PIN_OVERRIDE_KEY, pin);
  } catch {
    // storage unavailable
  }
}

/** Change a registered user's PIN after verifying the current one. */
export function changeUserPin(
  bdNo: string,
  currentPin: string,
  newPin: string
): { success: boolean; message: string } {
  const users = loadUsers();
  const user = users.find((u) => u.bdNo === bdNo);
  if (!user) return { success: false, message: 'User not found.' };
  if (user.pin !== currentPin)
    return { success: false, message: 'Current PIN is incorrect.' };
  saveUsers(users.map((u) => (u.bdNo === bdNo ? { ...u, pin: newPin } : u)));
  return { success: true, message: 'PIN updated.' };
}

/** Master-only PIN reset for a registered user. */
export function resetUserPin(bdNo: string, newPin: string): void {
  saveUsers(
    loadUsers().map((u) => (u.bdNo === bdNo ? { ...u, pin: newPin } : u))
  );
}

export interface CurrentUser {
  bdNo: string;
  name: string;
  rank?: string;
}

// ---------------------------------------------------------------------------
// Registered users
// ---------------------------------------------------------------------------

export function loadUsers(): RegisteredUser[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RegisteredUser[]) : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: RegisteredUser[]): void {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

export function addPendingUser(
  user: Omit<RegisteredUser, 'status' | 'createdAt'>
): RegisteredUser {
  const record: RegisteredUser = {
    ...user,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const users = loadUsers();
  users.push(record);
  saveUsers(users);
  return record;
}

/** Add a user directly from User Management (Settings), with a chosen status. */
export function addRegisteredUser(
  user: Omit<RegisteredUser, 'status' | 'createdAt'>,
  status: 'pending' | 'approved'
): RegisteredUser {
  const record: RegisteredUser = {
    ...user,
    status,
    createdAt: new Date().toISOString(),
  };
  const users = loadUsers().filter((u) => u.bdNo !== user.bdNo);
  users.push(record);
  saveUsers(users);
  return record;
}

/** Update a registered user's profile fields from User Management. */
export function updateRegisteredUser(
  bdNo: string,
  patch: Partial<Pick<RegisteredUser, 'rank' | 'name' | 'trade' | 'unit' | 'mobile' | 'status'>>
): void {
  saveUsers(loadUsers().map((u) => (u.bdNo === bdNo ? { ...u, ...patch } : u)));
}

export function approveUser(bdNo: string): void {
  const users = loadUsers().map((u) =>
    u.bdNo === bdNo ? { ...u, status: 'approved' as const } : u
  );
  saveUsers(users);
}

export function rejectUser(bdNo: string): void {
  saveUsers(loadUsers().filter((u) => u.bdNo !== bdNo));
}

export function deleteUser(bdNo: string): void {
  saveUsers(loadUsers().filter((u) => u.bdNo !== bdNo));
}

export function findUser(bdNo: string): RegisteredUser | undefined {
  return loadUsers().find((u) => u.bdNo === bdNo);
}

export function findApprovedUser(bdNo: string): RegisteredUser | undefined {
  return loadUsers().find((u) => u.bdNo === bdNo && u.status === 'approved');
}

// ---------------------------------------------------------------------------
// Login history
// ---------------------------------------------------------------------------

export function recordLogin(rec: LoginRecord): void {
  const logins = loadLogins();
  logins.push(rec);
  saveLogins(logins.slice(-MAX_LOGIN_RECORDS));
}

export function loadLogins(): LoginRecord[] {
  try {
    const raw = localStorage.getItem(LOGINS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LoginRecord[]) : [];
  } catch {
    return [];
  }
}

function saveLogins(logins: LoginRecord[]): void {
  localStorage.setItem(LOGINS_STORAGE_KEY, JSON.stringify(logins));
}

export function clearLogins(): void {
  localStorage.removeItem(LOGINS_STORAGE_KEY);
}

// ---------------------------------------------------------------------------
// Current session user
// ---------------------------------------------------------------------------

export function loadCurrentUser(): CurrentUser | null {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CurrentUser;
  } catch {
    return null;
  }
}
