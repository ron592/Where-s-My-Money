/**
 * Self-employed income-tax deductions (pure). Rates/caps live only in the rule
 * pack — never hard-coded here.
 *
 * Training fund (קרן השתלמות): a self-employed deposit is recognized for income
 * tax up to the SMALLEST of
 *   • the actual deposit,
 *   • a fixed percentage of the taxable income (income − recognized expenses),
 *   • a fixed annual ceiling.
 * (A separate, higher ceiling governs the capital-gains exemption on the fund's
 * growth — that does not affect the income-tax deduction and is not applied here.)
 */
export function recognizedTrainingFund(deposit, taxableIncome, rulePack) {
  const cfg = rulePack?.selfEmployedDeductions || {};
  const rate = cfg.trainingFundDeductibleRateOfIncome || 0;
  const cap = cfg.trainingFundAnnualCap != null ? cfg.trainingFundAnnualCap : Infinity;
  const d = Math.max(0, deposit || 0);
  const byRate = Math.max(0, (taxableIncome || 0) * rate);
  return Math.min(d, byRate, cap);
}

/** Recognized (deductible) portion of national-insurance dues paid as self-employed. */
export function niDeductibleAmount(niPaid, rulePack) {
  const rate = rulePack?.selfEmployedDeductions?.niDeductibleRate || 0;
  return Math.max(0, (niPaid || 0) * rate);
}
