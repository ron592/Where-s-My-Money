import { runCalculation } from '../engine/index.js';
import { deriveAlerts } from '../data/alertTemplates.js';
import { api } from './api.js';

const SOURCE = import.meta.env.VITE_DATA_SOURCE || 'mock';

/**
 * Calculation service.
 * Orchestrates the pure engine (+ derived alerts). In `api` mode the same
 * inputs can be sent to the backend so server and client agree; in `mock` mode
 * everything runs locally (privacy-first).
 */
export const calcService = {
  async calculate({ yearData, profile, rulePack, scenario, overrides = {} }) {
    const merged = {
      ...overrides,
      advancesProjected:
        overrides.advancesProjected != null ? overrides.advancesProjected : yearData?.meta?.projectedAdvances || 0,
      monthsRemaining:
        overrides.monthsRemaining != null
          ? overrides.monthsRemaining
          : Math.max(0, 12 - ((yearData?.currentMonthIndex ?? 0) + 1)),
    };

    if (SOURCE === 'api') {
      const result = await api.calculate({ yearData, profile, scenario, overrides: merged });
      return { result, alerts: deriveAlerts(result, yearData) };
    }

    const result = runCalculation({ yearData, profile, rulePack, scenario, overrides: merged });
    return { result, alerts: deriveAlerts(result, yearData) };
  },
};
