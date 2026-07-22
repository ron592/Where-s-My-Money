import { api } from './api.js';
import { storage } from './storageService.js';
import { mockProfile, emptyProfile } from '../data/mockProfile.js';
import { mockYearData, emptyYearData } from '../data/mockYearData.js';

const SOURCE = import.meta.env.VITE_DATA_SOURCE || 'mock';

// Simulated latency so loading states are exercised in mock mode.
const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

/**
 * Data service — the single seam between the UI and where data lives.
 * `mock`  : bundled demo data + local storage (default, no backend needed)
 * `api`   : FastAPI backend via services/api.js
 *
 * The UI/hooks never import mock files or `api` directly; they call this.
 */
export const dataService = {
  source: SOURCE,

  async loadProfile({ signal } = {}) {
    if (SOURCE === 'api') return api.getProfile(signal);
    await delay();
    return storage.getProfile() || mockProfile;
  },

  async saveProfile(profile) {
    if (SOURCE === 'api') return api.saveProfile(profile);
    await delay(150);
    storage.saveProfile(profile);
    return profile;
  },

  async loadYearData(year, { signal } = {}) {
    if (SOURCE === 'api') return api.getYearData(year, signal);
    await delay();
    return storage.getYearData(year) || mockYearData;
  },

  async saveYearData(year, data) {
    if (SOURCE === 'api') return api.saveYearData(year, data);
    await delay(150);
    storage.saveYearData(year, data);
    return data;
  },

  // First-run blanks for the empty-state / onboarding demo.
  getEmptyProfile: () => ({ ...emptyProfile }),
  getEmptyYearData: () => structuredClone(emptyYearData),
};
