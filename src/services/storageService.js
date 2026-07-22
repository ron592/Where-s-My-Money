/**
 * Local-first storage (privacy principle, section 15).
 * Wraps localStorage with a namespaced, versioned, JSON-safe API. This is the
 * default source of truth; cloud/backend sync is opt-in and layered on top.
 */
const NS = 'makdama';
const KEYS = {
  profile: `${NS}:profile`,
  yearData: (year) => `${NS}:year:${year}`,
  settings: `${NS}:settings`,
};

function read(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const storage = {
  getProfile: () => read(KEYS.profile),
  saveProfile: (p) => write(KEYS.profile, p),
  getYearData: (year) => read(KEYS.yearData(year)),
  saveYearData: (year, data) => write(KEYS.yearData(year), data),

  /** Export everything (ייצוא מלא). */
  exportAll() {
    const out = {};
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${NS}:`)) out[k] = read(k);
    }
    return { exportedAt: new Date().toISOString(), data: out };
  },

  /** True "delete everything" (מחיקה מוחלטת). */
  wipeAll() {
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(`${NS}:`)) toRemove.push(k);
    }
    toRemove.forEach((k) => localStorage.removeItem(k));
  },
};

export { KEYS };
