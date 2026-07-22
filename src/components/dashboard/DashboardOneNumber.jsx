import { tokens } from '../../styles/tokens.js';
import { STATUS_META } from '../../config/constants.js';
import { formatNumber } from '../../engine/format.js';

/** Dashboard direction 1b — the one number. Calm dark screen. */
export default function DashboardOneNumber({ profile, calc, onExplain }) {
  const status = STATUS_META[calc.statusColor] || STATUS_META.amber;
  return (
    <div style={{ padding: '6px 22px 18px', display: 'flex', flexDirection: 'column', minHeight: '100%', background: tokens.color.brand }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0 0' }}>
        <div style={{ font: `700 13px ${tokens.font.family}`, color: tokens.color.brandSoft }}>
          מַקְדָּמָה · {profile.taxYearActive}
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'rgba(255,255,255,.14)',
            padding: '4px 10px',
            borderRadius: 20,
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: status.color }} />
          <span style={{ font: `700 10.5px ${tokens.font.family}`, color: '#fff' }}>{status.label}</span>
        </div>
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '30px 0',
        }}
      >
        <div style={{ font: `600 13px ${tokens.font.family}`, color: tokens.color.brandSoft, marginBottom: 2 }}>
          הפרישו החודש
        </div>
        <div
          className="num"
          style={{ font: `800 clamp(60px, 20vw, 74px)/1 ${tokens.font.family}`, color: '#fff', letterSpacing: '-2px', margin: '6px 0' }}
        >
          {formatNumber(calc.monthlyReserve)}
          <span style={{ fontSize: 30, color: tokens.color.brandSoft, fontWeight: 700 }}> ₪</span>
        </div>
        <div style={{ font: `500 13px/1.5 ${tokens.font.family}`, color: tokens.color.brandTintText, maxWidth: 230 }}>
          כך תסגרו את הפער הצפוי של ~{formatNumber(Math.abs(calc.expectedBalance))}₪ עד דצמבר, בלי הפתעה בסוף השנה.
        </div>
        <div style={{ display: 'flex', gap: 7, marginTop: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={chip}>רמת ביטחון: {calc.confidenceLabel}</span>
          <span style={chip}>
            טווח {Math.round(calc.estimateRange.low / 1000)}–{Math.round(calc.estimateRange.high / 1000)} אלף
          </span>
        </div>
      </div>

      {/* supporting stats */}
      <div style={{ background: 'rgba(255,255,255,.06)', borderRadius: tokens.radius.xl, padding: 4 }}>
        <div style={{ display: 'flex' }}>
          <Stat label="חבות מוערכת" value={formatNumber(calc.totalLiability)} />
          <Divider />
          <Stat label="שולם" value={formatNumber(calc.paidSoFar)} />
          <Divider />
          <Stat label={calc.expectedBalance < 0 ? 'החזר צפוי' : 'פער צפוי'} value={formatNumber(Math.abs(calc.expectedBalance))} highlight />
        </div>
      </div>

      {/* tax breakdown */}
      <div style={{ background: 'rgba(255,255,255,.06)', borderRadius: tokens.radius.xl, padding: 4, marginTop: 8 }}>
        <div style={{ display: 'flex' }}>
          <Stat label="מס הכנסה" value={formatNumber(calc.incomeTax)} />
          <Divider />
          <Stat label="ביטוח לאומי" value={formatNumber(calc.ni)} />
          <Divider />
          <Stat label="מס בריאות" value={formatNumber(calc.health)} />
        </div>
      </div>

      <button
        onClick={onExplain}
        style={{
          marginTop: 11,
          width: '100%',
          border: 'none',
          background: '#fff',
          color: tokens.color.brand,
          font: `700 13.5px ${tokens.font.family}`,
          padding: 14,
          borderRadius: tokens.radius.lg,
        }}
      >
        איך חושב זה? →
      </button>
    </div>
  );
}

const chip = {
  font: `600 11px 'Assistant',sans-serif`,
  color: '#9fc3b4',
  background: 'rgba(255,255,255,.07)',
  padding: '5px 11px',
  borderRadius: 20,
};

function Stat({ label, value, highlight }) {
  return (
    <div style={{ flex: 1, textAlign: 'center', padding: '11px 4px' }}>
      <div style={{ font: `600 10.5px ${tokens.font.family}`, color: '#8fae9f', marginBottom: 3 }}>{label}</div>
      <div className="num" style={{ font: `800 16px ${tokens.font.family}`, color: highlight ? tokens.color.statusAmberBright : '#fff' }}>
        {value}
      </div>
    </div>
  );
}

function Divider() {
  return <div style={{ width: 1, background: 'rgba(255,255,255,.1)', margin: '8px 0' }} />;
}
