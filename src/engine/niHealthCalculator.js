/**
 * National-Insurance + Health-tax calculator (pure).
 * Two monthly brackets (reduced / full) with a floor and ceiling, all taken
 * from the injected rule pack. Computed monthly, returned as an annual sum.
 *
 * @param {number} annualTaxableProfit
 * @param {object} rulePack
 * @returns {{ ni:number, health:number, total:number, trace:object }}
 */
export function calcNiAndHealth(annualTaxableProfit, rulePack) {
  const { nationalInsurance: ni, healthInsurance: health } = rulePack;
  const monthly = Math.max(0, (annualTaxableProfit || 0) / 12);

  // Apply floor & ceiling to the monthly assessable base.
  const base = Math.min(Math.max(monthly, ni.monthlyFloor), ni.monthlyCeiling);

  const reducedBase = Math.min(base, ni.reducedBracketMonthlyCap);
  const fullBase = Math.max(0, base - ni.reducedBracketMonthlyCap);

  const niMonthly = reducedBase * ni.reducedRate + fullBase * ni.fullRate;
  const healthMonthly = reducedBase * health.reducedRate + fullBase * health.fullRate;

  return {
    ni: niMonthly * 12,
    health: healthMonthly * 12,
    total: (niMonthly + healthMonthly) * 12,
    trace: {
      step: 'niAndHealth',
      inputs: { annualTaxableProfit, monthlyBase: base },
      ruleVersion: rulePack.version,
      formula: 'two monthly brackets (reduced/full) × 12, within floor/ceiling',
    },
  };
}
