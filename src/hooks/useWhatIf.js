import { useState, useEffect } from 'react';
import { calcService } from '../services/calcService.js';

/**
 * Runs the calculation engine against a set of what-if overrides, live.
 * Used by the "what-if" planner so sliders update results immediately.
 */
export function useWhatIf({ yearData, profile, rulePack, scenario, overrides }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!yearData || !profile || !rulePack) return undefined;
    let alive = true;
    setLoading(true);
    calcService
      .calculate({ yearData, profile, rulePack, scenario, overrides })
      .then(({ result: r }) => alive && setResult(r))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [yearData, profile, rulePack, scenario, JSON.stringify(overrides)]);

  return { result, loading };
}
