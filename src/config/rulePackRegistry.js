/**
 * Rule-pack registry.
 *
 * A "rule pack" is a dated, versioned bundle of tax / NI / health-insurance
 * parameters for a single tax year. Rates are NEVER hard-coded in the engine —
 * they live only in these JSON files and are injected into the pure calculators.
 *
 * The app lets the user pick the active tax year up to `YEARS_BACK` years back.
 * Years that have a dedicated, authored pack (below) use it. Years that don't
 * yet have one fall back to an **illustrative placeholder** derived from the
 * newest authored pack — clearly marked `verified: false` with a note — so the
 * calculator keeps working while making it obvious the rates are not that year's
 * official figures and must be replaced.
 *
 * To add a real tax year: drop a JSON file in ./rulePacks and register it below.
 * To update rates: edit the JSON and bump `version` + `updatedDate`, then set
 * `verified: true` once checked against the official source.
 */
import IL2026 from './rulePacks/IL-2026.json';

/** Authored, per-year rule packs. */
const REGISTRY = {
  2026: IL2026,
};

/** How many tax years back the picker offers (anchor year + this many back). */
export const YEARS_BACK = 5;

const authoredYears = () => Object.keys(REGISTRY).map(Number);
/** Anchor = the newest authored year (today, 2026). Deterministic, no clock. */
const anchorYear = () => Math.max(...authoredYears());

/** The list of selectable tax years, newest first (anchor … anchor-YEARS_BACK). */
export function listRulePackYears() {
  const anchor = anchorYear();
  const years = [];
  for (let y = anchor; y >= anchor - YEARS_BACK; y -= 1) years.push(y);
  return years;
}

/** Build an illustrative placeholder pack for a year that has no authored pack. */
function derivePlaceholder(base, year) {
  return {
    ...structuredClone(base),
    id: `IL-${year}-placeholder`,
    taxYear: year,
    version: `${base.version}-placeholder`,
    verified: false,
    source: `ערכי המחשה בלבד — הועתקו מכללי ${base.taxYear} כבסיס תכנון לשנת ${year}`,
    verificationNote:
      `שנת ${year}: הערכים הועתקו מחבילת ${base.taxYear} ואינם המדרגות/השיעורים ` +
      `הרשמיים של ${year}. יש להחליפם בערכי ${year} האמיתיים לפני שימוש. אינם קשיחים בקוד.`,
  };
}

export function getRulePack(taxYear) {
  if (REGISTRY[taxYear]) return REGISTRY[taxYear];
  if (listRulePackYears().includes(taxYear)) {
    return derivePlaceholder(REGISTRY[anchorYear()], taxYear);
  }
  throw new Error(`No rule pack registered or derivable for tax year ${taxYear}`);
}

/** True when the active rule pack matches the year being calculated. */
export function isRulePackCurrent(pack, taxYear) {
  return Boolean(pack) && pack.taxYear === taxYear;
}

export default REGISTRY;
