/** Formatting helpers (Hebrew / ILS). Pure, no side effects. */

// Up to 2 fraction digits (agorot) — but integers stay clean (no ".00").
const nis = new Intl.NumberFormat('he-IL', {
  style: 'currency',
  currency: 'ILS',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const plain = new Intl.NumberFormat('he-IL', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/** ₪12,000 · ₪12,000.50 */
export function formatCurrency(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return nis.format(value);
}

/** 12,000 · 12,000.5 (no symbol) */
export function formatNumber(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return plain.format(value);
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
