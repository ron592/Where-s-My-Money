import { aggregateInputs } from './inputsLayer.js';
import { calcIncomeTax } from './incomeTaxCalculator.js';
import { calcNiAndHealth } from './niHealthCalculator.js';
import { assessUncertainty } from './uncertaintyEngine.js';
import { recognizedTrainingFund } from './deductions.js';

/**
 * Calculation engine — a deterministic chain of pure steps.
 * Each step records its trace (formula, inputs, rule version) so the
 * "how was this calculated?" screen can be fully explainable.
 *
 * @param {object} params
 * @param {object} params.yearData   entered/estimated records for the tax year
 * @param {object} params.profile    { creditPoints, businessType, ... }
 * @param {object} params.rulePack   active dated rule pack (rates live here only)
 * @param {string} params.scenario   'conservative' | 'expected' | 'optimistic'
 * @param {object} [params.overrides] what-if overrides (extraIncome, extraExpenses, extraReserveDays, monthsRemaining)
 * @returns {CalculationResult}
 */
export function runCalculation({ yearData, profile, rulePack, scenario = 'expected', overrides = {} }) {
  const trace = [];

  // 1. Inputs layer
  const inputs = aggregateInputs(yearData, scenario);
  trace.push({ step: 'inputs', grossIncome: inputs.grossIncome, recognizedExpenses: inputs.recognizedExpenses });

  // What-if overrides are applied on top of aggregated inputs.
  const grossIncome = inputs.grossIncome + (overrides.extraIncome || 0);
  const recognizedExpenses = inputs.recognizedExpenses + (overrides.extraExpenses || 0);
  const deductions = overrides.extraDeductions || 0;

  // 2. Taxable profit (business profit — the base for NI + health).
  const taxableProfit = Math.max(0, grossIncome - recognizedExpenses - deductions);
  trace.push({ step: 'taxableProfit', formula: 'income − expenses − deductions', value: taxableProfit });

  // 2b. Income-tax-only deductions (training fund for the self-employed, and the
  // recognized portion of national-insurance dues paid). These lower the INCOME
  // TAX base only — never the NI/health base — otherwise NI would reduce itself.
  // The training-fund deposit is capped at min(deposit, rate×taxableProfit, cap).
  const trainingFundRecognized = recognizedTrainingFund(
    overrides.trainingFundDeposit || 0,
    taxableProfit,
    rulePack,
  );
  const niDeductible = Math.max(0, overrides.niDeductibleAmount || 0);
  const incomeTaxDeductions = trainingFundRecognized + niDeductible;
  const incomeTaxBase = Math.max(0, taxableProfit - incomeTaxDeductions);
  if (incomeTaxDeductions > 0) {
    trace.push({ step: 'incomeTaxDeductions', formula: 'קרן השתלמות מוכרת + חלק מוכר מדמי ב״ל', trainingFundRecognized, niDeductible, value: incomeTaxDeductions });
  }

  // 3. Income tax (on the profit after income-tax-only deductions)
  const incomeTax = calcIncomeTax(incomeTaxBase, profile.creditPoints, rulePack);
  trace.push(incomeTax.trace);

  // 4. NI + health (on the business profit, before income-tax-only deductions)
  const niHealth = calcNiAndHealth(taxableProfit, rulePack);
  trace.push(niHealth.trace);

  const totalLiability = incomeTax.tax + niHealth.total;

  // 5. Offset & gap
  const advancesProjected = overrides.advancesProjected != null ? overrides.advancesProjected : 0;
  const paidSoFar = inputs.advancesPaid + inputs.taxDeductedAtSource;
  const totalCredits = paidSoFar + advancesProjected + (overrides.extraAdvances || 0);
  const expectedBalance = totalLiability - totalCredits; // >0 = debt owed
  trace.push({ step: 'gap', formula: 'liability − (advances + deductions)', value: expectedBalance });

  // 6. Monthly set-aside recommendation
  const monthsRemaining = overrides.monthsRemaining != null ? overrides.monthsRemaining : 5;
  const monthlyReserve = expectedBalance > 0 && monthsRemaining > 0 ? expectedBalance / monthsRemaining : 0;
  trace.push({ step: 'monthlyReserve', formula: 'max(0, balance) / monthsRemaining', value: monthlyReserve });

  // 7. Uncertainty
  const uncertainty = assessUncertainty({
    totalLiability,
    expectedBalance,
    estimatedShare: inputs.estimatedShare,
    missingInfoCount: overrides.missingInfoCount || 0,
  });
  trace.push(uncertainty.trace);

  return {
    // headline figures
    annualGross: grossIncome,
    recognizedExpenses,
    taxableProfit,
    incomeTaxDeductions,
    trainingFundRecognized,
    niDeductible,
    incomeTaxBase,
    incomeTax: incomeTax.tax,
    incomeTaxBreakdown: incomeTax.breakdown,
    creditValue: incomeTax.creditValue,
    surtax: incomeTax.surtax,
    ni: niHealth.ni,
    health: niHealth.health,
    niHealthTotal: niHealth.total,
    totalLiability,
    paidSoFar,
    advancesProjected,
    expectedBalance,
    recommendedReserve: Math.max(0, expectedBalance),
    monthlyReserve,
    monthsRemaining,
    // uncertainty
    confidence: uncertainty.confidence,
    confidenceLabel: uncertainty.confidenceLabel,
    estimateRange: uncertainty.estimateRange,
    statusColor: uncertainty.statusColor,
    // meta
    scenario,
    ruleVersion: rulePack.version,
    ruleVerified: rulePack.verified,
    incomeActual: inputs.incomeActual,
    incomeEstimated: inputs.incomeEstimated,
    reserveEstimated: inputs.reserveEstimated,
    monthly: inputs.monthly,
    trace,
  };
}
