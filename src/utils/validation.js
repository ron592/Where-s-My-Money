/** Small form-validation helpers used across the onboarding + entry forms. */

export function validateIncomeItem(values) {
  const errors = {};
  const amount = Number(values.amount);
  if (values.amount === '' || values.amount == null) errors.amount = 'יש להזין סכום';
  else if (Number.isNaN(amount)) errors.amount = 'סכום לא תקין';
  else if (amount < 0) errors.amount = 'הסכום לא יכול להיות שלילי';
  else if (amount > 10_000_000) errors.amount = 'סכום גבוה מדי — בדקו שנית';

  if (!values.category) errors.category = 'יש לבחור קטגוריה';
  if (!values.date) errors.date = 'יש להזין תאריך';

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProfile(values) {
  const errors = {};
  const cp = Number(values.creditPoints);
  if (Number.isNaN(cp) || cp < 0 || cp > 20) errors.creditPoints = 'נקודות זיכוי בין 0 ל-20';
  if (!values.businessType) errors.businessType = 'יש לבחור סוג עוסק';
  if (!values.taxYearActive) errors.taxYearActive = 'יש לבחור שנת מס';
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateAmount(value, { required = true, max = 10_000_000 } = {}) {
  if (value === '' || value == null) return required ? 'יש להזין סכום' : null;
  const n = Number(value);
  if (Number.isNaN(n)) return 'סכום לא תקין';
  if (n < 0) return 'הסכום לא יכול להיות שלילי';
  if (n > max) return 'סכום גבוה מדי';
  return null;
}
