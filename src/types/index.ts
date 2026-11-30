/**
 * Airmen Mess — data types.
 *
 * One shared dataset for the room's monthly mess bill (no per-user
 * namespacing): a list of months, each with its own ordered charge heads
 * and member rows. A member's Total is always computed as the sum of
 * their charges — it is never stored.
 */

export interface MessMember {
  id: string;
  bdNo: string;
  rank: string;
  name: string;
  trade: string;
  /** Charge amount per head name; missing head = 0. */
  charges: Record<string, number>;
  /** e.g. "Paid", "Due", "Tdy", or free text. */
  remarks: string;
  /** Squadron / Unit (Nominal Roll particulars). */
  unit?: string;
  /** Contact number (Nominal Roll; click opens Call / WhatsApp). */
  contact?: string;
  /**
   * Parade disposal for this month (e.g. "TDY", "Leave", "Sick Report").
   * Empty/undefined = present on parade. Set from Parade State → Add Disposal.
   * Legacy rows without this field fall back to remarks "Tdy".
   */
  disposal?: string;
}

export interface MessMonth {
  id: string;
  label: string;
  /** Ordered charge-head names for this month. */
  heads: string[];
  members: MessMember[];
}

export interface MessData {
  schemaVersion: number;
  updatedAt: string;
  months: MessMonth[];
  /** Currently selected month id (persisted so the app reopens where you left off). */
  activeMonthId?: string;
}

/** Sum of a member's charges across the given heads. */
export function memberTotal(member: MessMember, heads: string[]): number {
  return heads.reduce((sum, h) => sum + (Number(member.charges[h]) || 0), 0);
}
