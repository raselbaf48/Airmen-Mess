/**
 * Airmen Mess — mess profile (Settings → Office Profile).
 * Stored locally; Sidebar, Header and print sheets read from here.
 */

export interface MessProfile {
  messName: string;
  base: string;
  block: string;
  room: string;
  slogan: string;
}

export const PROFILE_KEY = 'airmenmess_profile_v1';
export const PROFILE_EVENT = 'airmenmess_profile_changed';

export const DEFAULT_PROFILE: MessProfile = {
  messName: "Airmen's Mess",
  base: 'BAF Base ZHR',
  block: '182',
  room: '05',
  slogan: 'Monthly Mess Bill',
};

export function loadProfile(): MessProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<MessProfile>;
      return { ...DEFAULT_PROFILE, ...parsed };
    }
  } catch {
    // fall through to defaults
  }
  return { ...DEFAULT_PROFILE };
}

export function saveProfile(profile: MessProfile): MessProfile {
  const clean: MessProfile = {
    messName: profile.messName.trim() || DEFAULT_PROFILE.messName,
    base: profile.base.trim() || DEFAULT_PROFILE.base,
    block: profile.block.trim() || DEFAULT_PROFILE.block,
    room: profile.room.trim() || DEFAULT_PROFILE.room,
    slogan: profile.slogan.trim(),
  };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
  } catch {
    // storage unavailable
  }
  window.dispatchEvent(new Event(PROFILE_EVENT));
  return clean;
}

/** Subscribe to profile changes; returns an unsubscribe function. */
export function subscribeProfile(onChange: () => void): () => void {
  window.addEventListener(PROFILE_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(PROFILE_EVENT, onChange);
    window.removeEventListener('storage', onChange);
  };
}
