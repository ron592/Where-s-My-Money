import { SCENARIOS, PROVENANCE } from '../config/constants.js';

/**
 * Inputs layer (pure).
 * Aggregates raw entered/estimated records into annual totals, applying the
 * active scenario factor to ESTIMATED (future) items only. Confirmed (entered)
 * items are never scaled.
 *
 * yearData shape (see src/data/mockYearData.js):
 *   { months: [{ month, income:[{amount, received}], expenses:[{amount}],
 *                payments:[{amount}], reserveDuty:[{amount, isEstimate}] }] }
 */
export function aggregateInputs(yearData, scenarioKey = 'expected') {
  const factor = (SCENARIOS[scenarioKey] || SCENARIOS.expected).factor;

  const totals = {
    incomeActual: 0,
    incomeEstimated: 0,
    expensesActual: 0,
    expensesEstimated: 0,
    advancesPaid: 0,
    taxDeductedAtSource: 0,
    reserveActual: 0,
    reserveEstimated: 0,
    estimatedShareInputs: 0,
    totalInputs: 0,
    monthsWithData: 0,
  };

  const monthly = [];

  for (const m of yearData.months || []) {
    let monthIncome = 0;
    let hasData = false;

    for (const item of m.income || []) {
      hasData = true;
      totals.totalInputs += 1;
      if (item.received) {
        totals.incomeActual += item.amount;
        monthIncome += item.amount;
      } else {
        const scaled = item.amount * factor;
        totals.incomeEstimated += scaled;
        totals.estimatedShareInputs += 1;
        monthIncome += scaled;
      }
      if (item.taxDeductedAtSource) totals.taxDeductedAtSource += item.taxDeductedAmount || 0;
    }

    for (const e of m.expenses || []) {
      hasData = true;
      const amount = e.recognizedPercent != null ? e.amount * (e.recognizedPercent / 100) : e.amount;
      if (e.received === false) totals.expensesEstimated += amount * factor;
      else totals.expensesActual += amount;
    }

    for (const p of m.payments || []) {
      hasData = true;
      totals.advancesPaid += p.amount;
    }

    for (const r of m.reserveDuty || []) {
      hasData = true;
      if (r.isEstimate) totals.reserveEstimated += (r.amount || 0) * factor;
      else totals.reserveActual += r.amount || 0;
      monthIncome += r.isEstimate ? (r.amount || 0) * factor : r.amount || 0;
    }

    if (hasData) totals.monthsWithData += 1;
    monthly.push({ month: m.month, income: monthIncome, hasData });
  }

  const grossIncome =
    totals.incomeActual + totals.incomeEstimated + totals.reserveActual + totals.reserveEstimated;
  const recognizedExpenses = totals.expensesActual + totals.expensesEstimated;

  return {
    ...totals,
    grossIncome,
    recognizedExpenses,
    monthly,
    scenarioKey,
    estimatedShare: totals.totalInputs ? totals.estimatedShareInputs / totals.totalInputs : 0,
    provenance: PROVENANCE.ESTIMATED,
  };
}
