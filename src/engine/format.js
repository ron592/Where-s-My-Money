/** Formatting helpers (Hebrew / ILS). Pure, no side effects. */

const nis = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  maximumFractionDigits: 0,
});

const plain = new Intl.NumberFormat('he-IL', { maximumFractionDigits: 0 });

/** ₪12,000 */
export function formatCurrency(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return nis.format(Math.round(value));
}

/** 12,000 (no symbol) */
export function formatNumber(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return plain.format(Math.round(value));
}

/** 149K — compact form for tight KPI chips */
export function formatCompact(value) {
  if (value == null || Number.isNaN(value)) return '—';
  const abs = Math.abs(value);
  if (abs >= 1000) return `${Math.round(value / 100) / 10}K`.replace('.0K', 'K');
  return plain.format(Math.round(value));
}

export function formatPercent(fraction) {
  if (fraction == null || Number.isNaN(fraction)) return '—';
  return `${Math.round(fraction * 100)}%`;
}
