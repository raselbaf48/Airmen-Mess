/**
 * Airmen Mess — Parade State signature blocks (Prepared / Checked /
 * Authorized By), editable from the Parade State page like the
 * Office Management app's Signature Config. Stored locally.
 */

export interface SignatureDetails {
  name: string;
  rank: string;
}

export interface MessSignatures {
  preparedBy: SignatureDetails;
  checkedBy: SignatureDetails;
  authorizedBy: SignatureDetails;
}

export const SIGNATURES_KEY = 'airmenmess_signatures_v1';

const EMPTY: SignatureDetails = { name: '', rank: '' };

export function loadSignatures(): MessSignatures {
  try {
    const raw = localStorage.getItem(SIGNATURES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MessSignatures>;
      return {
        preparedBy: { ...EMPTY, ...(parsed.preparedBy ?? {}) },
        checkedBy: { ...EMPTY, ...(parsed.checkedBy ?? {}) },
        authorizedBy: { ...EMPTY, ...(parsed.authorizedBy ?? {}) },
      };
    }
  } catch {
    // fall through to empty
  }
  return { preparedBy: { ...EMPTY }, checkedBy: { ...EMPTY }, authorizedBy: { ...EMPTY } };
}

export function saveSignatures(signatures: MessSignatures): void {
  try {
    localStorage.setItem(SIGNATURES_KEY, JSON.stringify(signatures));
  } catch {
    // storage unavailable
  }
}
