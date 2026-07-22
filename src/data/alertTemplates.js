/** Alert templates (section 12). The engine derives live alerts from a result. */
import { runCalculation } from '../engine/index.js';

export function deriveAlerts(result, yearData) {
  const alerts = [];

  if (result.expectedBalance > result.totalLiability * 0.25) {
    alerts.push({
      id: 'advances-too-low',
      urgency: 'high',
      reason: 'צפי שנתי גבוה מהבסיס ששימש לקביעת המקדמות',
      financialImpact: result.expectedBalance,
      recommendedAction: 'שקול לעדכן מקדמות ברשות המסים',
    });
  } else if (result.expectedBalance > result.totalLiability * 0.08) {
    alerts.push({
      id: 'gap-growing',
      urgency: 'medium',
      reason: 'סך המקדמות נמוך מהחבות המצטברת',
      financialImpact: result.expectedBalance,
      recommendedAction: `הגדל הפרשה חודשית ל-${Math.round(result.monthlyReserve)}₪`,
    });
  }

  // Income without expenses
  for (const m of yearData.months || []) {
    const hasIncome = (m.income || []).some((i) => i.amount > 0);
    const hasExpenses = (m.expenses || []).some((e) => e.amount > 0);
    if (hasIncome && !hasExpenses) {
      alerts.push({
        id: `no-expenses-${m.month}`,
        urgency: 'low',
        reason: 'הוזנה הכנסה ללא הוצאות',
        financialImpact: null,
        recommendedAction: 'הוסף הוצאות מוכרות',
      });
      break;
    }
    // Reserve duty period without amount
    for (const r of m.reserveDuty || []) {
      if (!r.amount) {
        alerts.push({
          id: `reserve-missing-${m.month}`,
          urgency: 'low',
          reason: 'תקופת מילואים ללא סכום תגמול',
          financialImpact: null,
          recommendedAction: 'הזן סכום תגמול',
        });
      }
    }
  }

  if (result.confidence < 0.5) {
    alerts.push({
      id: 'many-assumptions',
      urgency: 'info',
      reason: 'חלק גדול מהנתונים עדיין מוערך',
      financialImpact: null,
      recommendedAction: 'הפק דוח ושלח לרו״ח לבדיקה',
    });
  }

  const order = { high: 0, medium: 1, low: 2, info: 3 };
  return alerts.sort((a, b) => order[a.urgency] - order[b.urgency]);
}

export { runCalculation };
