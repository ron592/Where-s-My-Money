import { getRulePack, listRulePackYears, isRulePackCurrent } from '../config/rulePackRegistry.js';
import { api } from './api.js';

const SOURCE = import.meta.env.VITE_DATA_SOURCE || 'mock';

/**
 * Rule-pack service.
 * Returns the dated, configurable rule pack for a tax year. In `api` mode it
 * fetches from the backend (which owns the verified packs); in `mock` mode it
 * reads the bundled JSON registry. Rates are never inlined in calculators.
 */
export const rulePackService = {
  years: listRulePackYears,
  isCurrent: isRulePackCurrent,

  async get(year, signal) {
    if (SOURCE === 'api') {
      try {
        return await api.getRulePack(year, signal);
      } catch {
        // graceful fallback to bundled pack if the backend is unreachable
        return getRulePack(year);
      }
    }
    return getRulePack(year);
  },
};
