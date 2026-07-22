/**
 * Income-tax calculator (pure).
 * Applies progressive brackets from the injected rule pack, subtracts credit
 * points, adds surtax above the threshold. Never contains hard-coded rates.
 *
 * @param {number} taxableProfit  annual taxable profit (ILS)
 * @param {number} creditPoints   number of personal credit points
 * @param {object} rulePack       active dated rule pack
 * @returns {{ tax:number, surtax:number, breakdown:Array, trace:object }}
 */
export function calcIncomeTax(taxableProfit, creditPoints, rulePack) {
  const { incomeTaxBrackets, surtax, creditPointAnnualValue } = rulePack;
  const profit = Math.max(0, taxableProfit || 0);

  let lower = 0;
  let grossTax = 0;
  const breakdown = [];

  for (const bracket of incomeTaxBrackets) {
    const upper = bracket.upTo == null ? Infinity : bracket.upTo;
    if (profit <= lower) break;
    const amountInBracket = Math.min(profit, upper) - lower;
    if (amountInBracket > 0) {
      const taxInBracket = amountInBracket * bracket.rate;
      grossTax += taxInBracket;
      breakdown.push({
        rate: bracket.rate,
        from: lower,
        to: upper === Infinity ? null : upper,
        taxable: amountInBracket,
        tax: taxInBracket,
      });
    }
    lower = upper;
  }

  const creditValue = (creditPoints || 0) * (creditPointAnnualValue || 0);
  const surtaxAmount =
    surtax && profit > surtax.annualThreshold
      ? (profit - surtax.annualThreshold) * surtax.rate
      : 0;

  const tax = Math.max(0, grossTax - creditValue) + surtaxAmount;

  return {
    tax,
    grossTax,
    creditValue,
    surtax: surtaxAmount,
    breakdown,
    trace: {
      step: 'incomeTax',
      inputs: { taxableProfit: profit, creditPoints },
      ruleVersion: rulePack.version,
      formula: 'progressive brackets − credit points + surtax',
    },
  };
}
