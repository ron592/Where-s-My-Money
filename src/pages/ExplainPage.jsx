import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import ProvenanceDot from '../components/ui/ProvenanceDot.jsx';
import { tokens } from '../styles/tokens.js';
import { formatNumber, formatPercent } from '../engine/format.js';

/** "How was this calculated?" — the explainability / audit-trail screen. */
export default function ExplainPage() {
  const navigate = useNavigate();
  const { status, error, calc, rulePack, reload } = useAppData();

  if (status === 'loading' || !calc) return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const owe = calc.expectedBalance > 1;
  const refund = calc.expectedBalance < -1;

  const lines = [
    { label: 'הכנסה שנתית צפויה', value: calc.annualGross, prov: 'estimated' },
    { label: 'הוצאות מוכרות צפויות', value: -calc.recognizedExpenses, prov: 'calculated' },
    { label: 'רווח חייב צפוי', value: calc.taxableProfit, prov: 'calculated', strong: true },
    ...(calc.incomeTaxDeductions > 0
      ? [{ label: 'ניכויים למס הכנסה (קרן השתלמות, דמי ב״ל)', value: -calc.incomeTaxDeductions, prov: 'entered' }]
      : []),
    { label: 'מס הכנסה (אחרי נק׳ זיכוי)', value: calc.incomeTax, prov: 'calculated', rule: true },
    { label: 'ביטוח לאומי + מס בריאות', value: calc.niHealthTotal, prov: 'calculated', rule: true },
    { label: 'סה״כ חבות שנתית מוערכת', value: calc.totalLiability, prov: 'calculated', strong: true },
    { label: 'מקדמות ששולמו + ניכוי במקור', value: -calc.paidSoFar, prov: 'entered' },
    { label: 'מקדמות צפויות עד סוף השנה', value: -calc.advancesProjected, prov: 'estimated' },
    {
      label: owe ? 'מס צפוי לתשלום' : refund ? 'החזר מס צפוי 🎉' : 'יתרה — מאוזן',
      value: Math.abs(calc.expectedBalance),
      prov: 'calculated',
      strong: true,
      balanceKind: owe ? 'owe' : refund ? 'refund' : 'zero',
    },
  ];

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="איך חושב זה?" subtitle="כל מספר, מאיפה הוא מגיע" onBack={() => navigate(-1)} />

      <div style={{ background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, overflow: 'hidden' }}>
        {lines.map((l, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 14px',
              borderTop: i ? `1px solid ${tokens.color.hairline}` : 'none',
              background: l.strong ? 'color-mix(in oklab, #14312a 3%, #fff)' : '#fff',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', font: `${l.strong ? 700 : 500} 12.5px ${tokens.font.family}`, color: tokens.color.ink }}>
              {l.label}
              <ProvenanceDot type={l.prov} />
              {l.rule && <ProvenanceDot type="official" />}
            </span>
            <span
              className="num"
              style={{
                font: `${l.strong ? 800 : 600} 13px ${tokens.font.family}`,
                color:
                  l.balanceKind === 'refund'
                    ? tokens.color.statusGreen
                    : l.balanceKind === 'owe'
                      ? tokens.color.statusRed
                      : l.value < 0
                        ? tokens.color.muted
                        : tokens.color.ink,
              }}
            >
              {l.value < 0 ? '−' : ''}
              {formatNumber(Math.abs(l.value))} ₪
            </span>
          </div>
        ))}
      </div>

      {/* confidence */}
      <div style={{ marginTop: 12, background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, padding: '13px 14px' }}>
        <Row label="רמת ביטחון" value={`${calc.confidenceLabel} (${formatPercent(calc.confidence)})`} />
        <Row label="טווח הערכה לחבות" value={`${formatNumber(calc.estimateRange.low)}–${formatNumber(calc.estimateRange.high)} ₪`} />
        <Row label="הפרשה חודשית מומלצת" value={`~${formatNumber(calc.monthlyReserve)} ₪`} />
      </div>

      {/* rule pack provenance */}
      <div style={{ marginTop: 12, background: 'color-mix(in oklab, #9179c9 8%, #fff)', borderRadius: tokens.radius.lg, border: `1px solid color-mix(in oklab, #9179c9 20%, transparent)`, padding: '13px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', font: `700 12.5px ${tokens.font.family}`, color: tokens.color.ink, marginBottom: 6 }}>
          <ProvenanceDot type="official" /> חבילת כללים {rulePack.id} · גרסה {rulePack.version}
        </div>
        <div style={{ font: `500 11.5px/1.6 ${tokens.font.family}`, color: tokens.color.inkMuted }}>
          עודכן {rulePack.updatedDate}. {rulePack.verificationNote}
        </div>
        {!rulePack.verified && (
          <div style={{ marginTop: 8, font: `700 11px ${tokens.font.family}`, color: tokens.color.provWarning }}>
            🟠 הערכים טעונים אימות מול המקור הרשמי לפני הסתמכות.
          </div>
        )}
      </div>

      <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, marginTop: 14, textAlign: 'center' }}>
        זהו כלי תכנון והערכה בלבד, ואינו מהווה ייעוץ מס, ייעוץ משפטי או חישוב רשמי.
      </p>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
      <span style={{ font: `500 12.5px 'Assistant',sans-serif`, color: tokens.color.inkMuted }}>{label}</span>
      <span className="num" style={{ font: `700 12.5px 'Assistant',sans-serif`, color: tokens.color.ink }}>{value}</span>
    </div>
  );
}
