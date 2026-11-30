/**
 * Airmen Mess — local storage for the shared mess-bill dataset.
 *
 * Single dataset in localStorage (the bill belongs to the room, not to a
 * user), seeded from the parsed "Monthly Mess Bill.xlsx" on first run.
 */

import type { MessData } from '../types';
import { SEED_MONTHS } from './seedData';

export const MESS_DATA_KEY = 'airmenmess_appdata_v1';

function seedData(): MessData {
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    months: SEED_MONTHS,
    activeMonthId: SEED_MONTHS[SEED_MONTHS.length - 1]?.id,
  };
}

export function loadMessData(): MessData {
  try {
    const raw = localStorage.getItem(MESS_DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MessData;
      if (parsed && Array.isArray(parsed.months)) return parsed;
    }
  } catch {
    // corrupted storage — fall through to seed
  }
  const seeded = seedData();
  saveMessData(seeded);
  return seeded;
}

export function saveMessData(data: MessData): void {
  try {
    localStorage.setItem(
      MESS_DATA_KEY,
      JSON.stringify({ ...data, updatedAt: new Date().toISOString() })
    );
  } catch {
    // storage full/unavailable — in-memory state still works for the session
  }
}
