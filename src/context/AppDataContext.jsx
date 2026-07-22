import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { dataService } from '../services/dataService.js';
import { rulePackService } from '../services/rulePackService.js';
import { calcService } from '../services/calcService.js';

const AppDataContext = createContext(null);

/**
 * Central app data provider: profile, active tax-year data, active rule pack,
 * scenario, and the derived calculation + alerts. Owns loading/error state.
 */
export function AppDataProvider({ children }) {
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);
  const [profile, setProfile] = useState(null);
  const [yearData, setYearData] = useState(null);
  const [rulePack, setRulePack] = useState(null);
  const [scenario, setScenario] = useState('expected');
  const [calc, setCalc] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);

  const abortRef = useRef(null);

  // Initial + reload data fetch.
  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;
    let alive = true;

    (async () => {
      setStatus('loading');
      setError(null);
      try {
        const p = await dataService.loadProfile({ signal: controller.signal });
        const year = p.taxYearActive;
        const [yd, rp] = await Promise.all([
          dataService.loadYearData(year, { signal: controller.signal }),
          rulePackService.get(year, controller.signal),
        ]);
        if (!alive) return;
        setProfile(p);
        setYearData(yd);
        setRulePack(rp);
        setScenario(p.defaultScenario || 'expected');
        setStatus('ready');
      } catch (e) {
        if (!alive || controller.signal.aborted) return;
        setError(e);
        setStatus('error');
      }
    })();

    return () => {
      alive = false;
      controller.abort();
    };
  }, [reloadKey]);

  // Recompute whenever inputs, rule pack, or scenario change.
  useEffect(() => {
    if (!yearData || !profile || !rulePack) return;
    let alive = true;
    calcService
      .calculate({ yearData, profile, rulePack, scenario })
      .then(({ result, alerts: a }) => {
        if (!alive) return;
        setCalc(result);
        setAlerts(a);
      })
      .catch((e) => alive && setError(e));
    return () => {
      alive = false;
    };
  }, [yearData, profile, rulePack, scenario]);

  const updateProfile = useCallback(async (patch) => {
    setProfile((prev) => {
      const next = { ...prev, ...patch };
      dataService.saveProfile(next);
      return next;
    });
  }, []);

  const updateYearData = useCallback(async (next) => {
    setYearData(next);
    if (profile) dataService.saveYearData(profile.taxYearActive, next);
  }, [profile]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  const value = useMemo(
    () => ({
      status,
      error,
      profile,
      yearData,
      rulePack,
      scenario,
      setScenario,
      calc,
      alerts,
      updateProfile,
      updateYearData,
      reload,
    }),
    [status, error, profile, yearData, rulePack, scenario, calc, alerts, updateProfile, updateYearData, reload],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within <AppDataProvider>');
  return ctx;
}
