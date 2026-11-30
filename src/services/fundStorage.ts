/**
 * Airmen Mess — Room & Washroom Fund ledger.
 * One shared local ledger for the room: money in / money out entries.
 */

export interface FundEntry {
  id: string;
  /** ISO date (yyyy-mm-dd). */
  date: string;
  title: string;
  type: 'in' | 'out';
  amount: number;
  note: string;
}

export const FUND_KEY = 'airmenmess_fund_v1';

export function loadFundEntries(): FundEntry[] {
  try {
    const raw = localStorage.getItem(FUND_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as FundEntry[];
    }
  } catch {
    // corrupted storage — start empty
  }
  return [];
}

export function saveFundEntries(entries: FundEntry[]): void {
  try {
    localStorage.setItem(FUND_KEY, JSON.stringify(entries));
  } catch {
    // storage unavailable — in-memory state still works for the session
  }
}

export function fundTotals(entries: FundEntry[]): {
  totalIn: number;
  totalOut: number;
  balance: number;
} {
  let totalIn = 0;
  let totalOut = 0;
  entries.forEach((e) => {
    if (e.type === 'in') totalIn += Number(e.amount) || 0;
    else totalOut += Number(e.amount) || 0;
  });
  return { totalIn, totalOut, balance: totalIn - totalOut };
}
