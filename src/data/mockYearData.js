/**
 * Mock tax-year data — Dana, 2026 (section 22 of the concept spec).
 * Jan–Jul are entered/confirmed (received: true → 🔵).
 * Aug–Dec are estimated plans (received: false → 🟡).
 * All figures illustrative.
 */
const recurringExpense = (amount) => ({ amount, category: 'general', received: true });

function actualMonth(month, income, expenses, advance) {
  return {
    month,
    income: [{ amount: income, category: 'self', received: true }],
    expenses: [recurringExpense(expenses)],
    payments: [{ amount: advance, type: 'taxAdvance' }],
    reserveDuty: [],
  };
}

function plannedMonth(month, income, expenses, advance, reserveDuty = []) {
  return {
    month,
    income: [{ amount: income, category: 'self', received: false }],
    expenses: [{ amount: expenses, category: 'general', received: false }],
    payments: [{ amount: advance, type: 'taxAdvance' }],
    reserveDuty,
  };
}

export const mockYearData = {
  year: 2026,
  status: 'open',
  currentMonthIndex: 6, // July (0-based)
  meta: {
    projectedAdvances: 7500, // Aug–Dec advances still to be paid
  },
  months: [
    actualMonth(0, 12000, 2000, 1500),
    actualMonth(1, 9000, 2000, 1500),
    actualMonth(2, 15000, 3000, 1500),
    actualMonth(3, 8000, 2000, 1500),
    actualMonth(4, 18000, 3000, 1500),
    actualMonth(5, 10000, 2000, 1500),
    actualMonth(6, 13000, 2000, 1500),
    plannedMonth(7, 12000, 2000, 1500),
    plannedMonth(8, 12000, 2000, 1500, [
      { amount: 4000, days: 10, employmentStatus: 'self', paidBy: 'bituachLeumi', isEstimate: true },
    ]),
    plannedMonth(9, 12000, 2000, 1500),
    plannedMonth(10, 12000, 2000, 1500),
    plannedMonth(11, 12000, 2000, 1500),
  ],
};

/** An empty year — used for the first-run / empty state demo. */
export const emptyYearData = {
  year: new Date().getFullYear(),
  status: 'open',
  currentMonthIndex: new Date().getMonth(),
  meta: { projectedAdvances: 0 },
  months: Array.from({ length: 12 }, (_, month) => ({
    month,
    income: [],
    expenses: [],
    payments: [],
    reserveDuty: [],
  })),
};
