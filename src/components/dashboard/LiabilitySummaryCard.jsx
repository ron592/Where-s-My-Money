import { tokens } from '../../styles/tokens.js';
import { formatNumber } from '../../engine/format.js';

/**
 * Organized annual summary — the three tax components, what was paid as
 * advances, and the bottom line: money owed or a refund due.
 */
export default function LiabilitySummaryCard({ calc, taxYear }) {
  const owe = calc.expectedBalance > 1;
  const refund = calc.expectedBalance < -1;
  const balanceColor = refund ? tokens.color.statusGreen : owe ? tokens.color.statusRed : tokens.color.muted;
  const balanceLabel = owe ? 'מס צפוי לתשלום' : refund ? 'החזר מס צפוי 🎉' : 'מאוזן — אין יתרה';

  return (
    <div style={{ background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, padding: '14px 15px', marginTop: 11 }}>
      <div style={{ font: `700 12.5px ${tokens.font.family}`, color: tokens.color.ink, marginBottom: 10 }}>
        סיכום שנתי{taxYear ? ` · שנת מס ${taxYear}` : ''}
      </div>

      <Line label="מס הכנסה" value={calc.incomeTax} />
      <Line label="ביטוח לאומי" value={calc.ni} />
      <Line label="מס בריאות" value={calc.health} />

      <Sep />
      <Line label="סה״כ חבות שנתית מוערכת" value={calc.totalLiability} strong />
      <Line label="מקדמות ומס ששולמו" value={-calc.paidSoFar} muted />
      {calc.advancesProjected > 0 && (
        <Line label="מקדמות צפויות עד סוף השנה" value={-calc.advancesProjected} muted />
      )}

      <Sep />
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 4,
          background: `color-mix(in oklab, ${balanceColor} 9%, #fff)`,
          borderRadius: tokens.radius.md,
          padding: '11px 12px',
        }}
      >
        <span style={{ font: `800 13px ${tokens.font.family}`, color: balanceColor }}>{balanceLabel}</span>
        <span className="num" style={{ font: `800 16px ${tokens.font.family}`, color: balanceColor }}>
          {formatNumber(Math.abs(calc.expectedBalance))} ₪
        </span>
      </div>

      <div style={{ font: `500 10.5px ${tokens.font.family}`, color: tokens.color.muted, marginTop: 8 }}>
        הפרשה חודשית מומלצת ~{formatNumber(calc.monthlyReserve)} ₪
      </div>
    </div>
  );
}

function Line({ label, value, strong, muted }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0' }}>
      <span style={{ font: `${strong ? 700 : 500} 12.5px ${tokens.font.family}`, color: muted ? tokens.color.muted : tokens.color.inkMuted }}>
        {label}
      </span>
      <span className="num" style={{ font: `${strong ? 800 : 600} 12.5px ${tokens.font.family}`, color: value < 0 ? tokens.color.muted : tokens.color.ink }}>
        {value < 0 ? '−' : ''}
        {formatNumber(Math.abs(value))} ₪
      </span>
    </div>
  );
}

function Sep() {
  return <div style={{ height: 1, background: tokens.color.hairline, margin: '6px 0' }} />;
}
