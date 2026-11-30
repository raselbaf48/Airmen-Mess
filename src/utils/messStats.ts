/**
 * Shared mess-bill calculations for Dashboard / Parade State / Nominal Roll.
 */

import type { MessData, MessMember, MessMonth } from '../types';
import { memberTotal } from '../types';

export interface MonthStats {
  members: number;
  totalBill: number;
  collected: number;
  due: number;
  dueCount: number;
  paidCount: number;
  tdyCount: number;
  presentCount: number;
}

export function monthStats(month: MessMonth): MonthStats {
  let totalBill = 0;
  let collected = 0;
  let due = 0;
  let dueCount = 0;
  let paidCount = 0;
  let tdyCount = 0;
  month.members.forEach((mem) => {
    const total = memberTotal(mem, month.heads);
    totalBill += total;
    const remarks = mem.remarks.trim().toLowerCase();
    if (remarks === 'paid') {
      collected += total;
      paidCount++;
    } else if (total > 0) {
      due += total;
      dueCount++;
    }
    if (remarks === 'tdy') tdyCount++;
  });
  return {
    members: month.members.length,
    totalBill,
    collected,
    due,
    dueCount,
    paidCount,
    tdyCount,
    presentCount: month.members.length - tdyCount,
  };
}

export function activeMonthOf(data: MessData): MessMonth | undefined {
  if (data.months.length === 0) return undefined;
  return (
    data.months.find((m) => m.id === data.activeMonthId) ??
    data.months[data.months.length - 1]
  );
}

/** Unique members across all months, deduped by BD No — latest month wins. */
export function uniqueMembers(data: MessData): MessMember[] {
  const byBdNo = new Map<string, MessMember>();
  data.months.forEach((month) => {
    month.members.forEach((mem) => {
      byBdNo.set(mem.bdNo, mem);
    });
  });
  return Array.from(byBdNo.values()).sort((a, b) =>
    a.bdNo.localeCompare(b.bdNo, 'en', { numeric: true })
  );
}
