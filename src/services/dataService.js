import { api } from './api.js';
import { storage } from './storageService.js';
import { mockProfile, emptyProfile } from '../data/mockProfile.js';
import { mockYearData, emptyYearData } from '../data/mockYearData.js';

const SOURCE = import.meta.env.VITE_DATA_SOURCE || 'local';

// Simulated latency so loading states are exercised in local mode.
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

/** A fresh, blank year for a specific tax year (own-data first run). */
function emptyYearFor(year) {
  const base = structuredClone(emptyYearData);
  base.year = year;
  const now = new Date();
  base.currentMonthIndex = year === now.getFullYear() ? now.getMonth() : base.months.length - 1;
  return base;
}

/**
 * Data service — the single seam between the UI and where data lives.
 * `local` : the user's own data in localStorage; blank on first run (default).
 * `api`   : FastAPI backend via services/api.js
 *
 * The UI/hooks never import data files or `api` directly; they call this.
 * On first run there is NO saved data, so the app starts blank and routes the
 * user through onboarding to enter their own details — it does NOT show the
 * bundled "Dana" demo unless it is explicitly loaded (see loadDemoData).
 */
export const dataService = {
  source: SOURCE,

  async loadProfile({ signal } = {}) {
    if (SOURCE === 'api') return api.getProfile(signal);
    await delay();
    return storage.getProfile() || { ...emptyProfile };
  },

  async saveProfile(profile) {
    if (SOURCE === 'api') return api.saveProfile(profile);
    await delay(120);
    storage.saveProfile(profile);
    return profile;
  },

  async loadYearData(year, { signal } = {}) {
    if (SOURCE === 'api') return api.getYearData(year, signal);
    await delay();
    return storage.getYearData(year) || emptyYearFor(year);
  },

  async saveYearData(year, data) {
    if (SOURCE === 'api') return api.saveYearData(year, data);
    await delay(120);
    storage.saveYearData(year, data);
    return data;
  },

  /** True once the user has any saved data on this device. */
  hasSavedData() {
    return Boolean(storage.getProfile());
  },

  /** Opt-in: load the bundled "Dana" demo dataset into local storage. */
  loadDemoData() {
    storage.saveProfile({ ...mockProfile });
    storage.saveYearData(mockProfile.taxYearActive, structuredClone(mockYearData));
  },

  /** Wipe everything on this device (back to a blank first run). */
  resetAll() {
    storage.wipeAll();
  },

  // First-run blanks for the empty-state / onboarding flow.
  getEmptyProfile: () => ({ ...emptyProfile }),
  getEmptyYearData: () => structuredClone(emptyYearData),
};
