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

/** Disposal options offered in Parade State → Add Disposal. */
export const DISPOSAL_OPTIONS = [
  'TDY',
  'Dett',
  'Leave',
  'Course',
  'AWOL/Detention',
  'Sick Report',
  'ED/EX PPGF',
  'CMH',
  'U/C U/Board',
  'Office Duty',
  'Aft/Ni Duty',
  'GD/TF/Airfield Duty',
  'Driving',
  'Other',
] as const;

/**
 * A member's parade disposal for the month: the explicit `disposal`
 * field wins; legacy rows fall back to remarks "Tdy". Empty = present.
 */
export function disposalOf(member: MessMember): string {
  const explicit = (member.disposal ?? '').trim();
  // "Present" is the explicit sentinel for "no disposal" — it also
  // overrides the legacy remarks-Tdy fallback.
  if (explicit === 'Present') return '';
  if (explicit) return explicit;
  return member.remarks.trim().toLowerCase() === 'tdy' ? 'TDY' : '';
}

/** Members grouped by disposal name (only disposals that occur). */
export function disposalGroups(month: MessMonth): Map<string, MessMember[]> {
  const groups = new Map<string, MessMember[]>();
  month.members.forEach((mem) => {
    const d = disposalOf(mem);
    if (!d) return;
    const list = groups.get(d) ?? [];
    list.push(mem);
    groups.set(d, list);
  });
  return groups;
}

export function monthStats(month: MessMonth): MonthStats {
  let totalBill = 0;
  let collected = 0;
  let due = 0;
  let dueCount = 0;
  let paidCount = 0;
  let tdyCount = 0;
  let outCount = 0;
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
    const disposal = disposalOf(mem);
    if (disposal) outCount++;
    if (disposal === 'TDY') tdyCount++;
  });
  return {
    members: month.members.length,
    totalBill,
    collected,
    due,
    dueCount,
    paidCount,
    tdyCount,
    presentCount: month.members.length - outCount,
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
