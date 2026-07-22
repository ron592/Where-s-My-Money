/**
 * Rule-pack registry.
 *
 * A "rule pack" is a dated, versioned bundle of tax / NI / health-insurance
 * parameters for a single tax year. Rates are NEVER hard-coded in the engine —
 * they live only in these JSON files and are injected into the pure calculators.
 *
 * To add a new tax year: drop a JSON file in ./rulePacks and register it here.
 * To update rates: edit the JSON and bump `version` + `updatedDate`, then set
 * `verified: true` once checked against the official source.
 */
import IL2026 from './rulePacks/IL-2026.json';

const REGISTRY = {
  2026: IL2026,
};

export function listRulePackYears() {
  return Object.keys(REGISTRY)
    .map(Number)
    .sort((a, b) => b - a);
}

export function getRulePack(taxYear) {
  const pack = REGISTRY[taxYear];
  if (!pack) {
    throw new Error(`No rule pack registered for tax year ${taxYear}`);
  }
  return pack;
}

/** True when the active rule pack matches the year being calculated. */
export function isRulePackCurrent(pack, taxYear) {
  return Boolean(pack) && pack.taxYear === taxYear;
}

export default REGISTRY;
