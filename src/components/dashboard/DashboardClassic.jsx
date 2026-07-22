import { tokens } from '../../styles/tokens.js';
import { STATUS_META } from '../../config/constants.js';
import { formatNumber } from '../../engine/format.js';
import KpiCard from '../ui/KpiCard.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import MiniBarChart from '../ui/MiniBarChart.jsx';
import ScenarioSwitcher from './ScenarioSwitcher.jsx';
import LiabilitySummaryCard from './LiabilitySummaryCard.jsx';

/** Dashboard direction 1a — classic cards. */
export default function DashboardClassic({ profile, calc, yearData, scenario, onScenarioChange, onExplain }) {
  const status = STATUS_META[calc.statusColor] || STATUS_META.amber;
  return (
    <div style={{ padding: '6px 18px 18px' }}>
      {/* header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '2px 0 12px' }}>
        <div>
          <div style={{ font: `800 19px ${tokens.font.family}`, color: tokens.color.brand, letterSpacing: '-.3px' }}>
            מַקְדָּמָה
          </div>
          <div style={{ font: `500 11.5px ${tokens.font.family}`, color: tokens.color.muted, marginTop: 1 }}>
            שנת מס {profile.taxYearActive} · <ScenarioSwitcher value={scenario} onChange={onScenarioChange} />
          </div>
        </div>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: '#fff',
            border: `1px solid ${tokens.color.hairline}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            font: `700 14px ${tokens.font.family}`,
            color: tokens.color.brand,
          }}
        >
          {profile.displayName?.[0] || '·'}
        </div>
      </div>

      {/* traffic hero */}
      <div
        style={{
          background: '#fff',
          borderRadius: tokens.radius.xl,
          padding: '16px 17px',
          boxShadow: tokens.shadow.card,
          border: `1px solid ${tokens.color.hairline}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 9 }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              background: status.color,
              boxShadow: `0 0 0 4px color-mix(in oklab, ${status.color} 16%, transparent)`,
            }}
          />
          <span style={{ font: `700 13px ${tokens.font.family}`, color: tokens.color.statusAmberText }}>
            סטטוס: {status.label} · {status.text}
          </span>
        </div>
        <div style={{ font: `500 13.5px/1.5 ${tokens.font.family}`, color: tokens.color.inkMuted }}>
          לפי הנתונים עד כה, צפוי לך{' '}
          <b style={{ color: tokens.color.brand }}>
            {calc.expectedBalance >= 0 ? 'חוב' : 'החזר'} של ~{formatNumber(Math.abs(calc.expectedBalance))}₪
          </b>{' '}
          בסוף השנה. כדאי להפריש <b style={{ color: tokens.color.brand }}>~{formatNumber(calc.monthlyReserve)}₪</b> בחודש.
        </div>
      </div>

      {/* 2×2 KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9, marginTop: 11 }}>
        <KpiCard label="הכנסה עד כה" value={formatNumber(calc.incomeActual)} provenance="entered" />
        <KpiCard label="צפי שנתי" value={formatNumber(calc.annualGross)} provenance="estimated" />
        <KpiCard label="רווח חייב צפוי" value={formatNumber(calc.taxableProfit)} provenance="calculated" />
        <KpiCard label="חבות מוערכת" value={`~${formatNumber(calc.totalLiability)}`} provenance="calculated" dark />
      </div>

      {/* organized tax summary */}
      <LiabilitySummaryCard calc={calc} taxYear={profile.taxYearActive} />

      {/* gap bar */}
      <div
        style={{
          background: '#fff',
          borderRadius: tokens.radius.lg,
          padding: '13px 14px',
          marginTop: 11,
          border: `1px solid ${tokens.color.hairline}`,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            font: `600 11.5px ${tokens.font.family}`,
            color: tokens.color.inkMuted,
            marginBottom: 8,
          }}
        >
          <span>מקדמות ששולמו</span>
          <span className="num" style={{ color: tokens.color.ink }}>
            {formatNumber(calc.paidSoFar)} / {formatNumber(calc.totalLiability)} ₪
          </span>
        </div>
        <ProgressBar value={calc.paidSoFar} max={calc.totalLiability} />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 9, font: `700 12px ${tokens.font.family}` }}>
          <span style={{ color: tokens.color.inkMuted }}>
            פער צפוי{' '}
            <span className="num" style={{ color: tokens.color.ink }}>
              ~{formatNumber(Math.abs(calc.expectedBalance))}₪
            </span>
          </span>
          <span style={{ color: tokens.color.accentDeep }}>הפרש החודש ~{formatNumber(calc.monthlyReserve)}₪</span>
        </div>
      </div>

      {/* mini chart */}
      <div
        style={{
          background: '#fff',
          borderRadius: tokens.radius.lg,
          padding: '13px 14px 10px',
          marginTop: 11,
          border: `1px solid ${tokens.color.hairline}`,
        }}
      >
        <div style={{ font: `600 11.5px ${tokens.font.family}`, color: tokens.color.inkMuted, marginBottom: 9 }}>
          הכנסה חודשית · בפועל / צפוי
        </div>
        <MiniBarChart monthly={calc.monthly} currentMonthIndex={yearData.currentMonthIndex} />
      </div>

      <button
        onClick={onExplain}
        style={{
          marginTop: 11,
          width: '100%',
          border: `1px solid ${tokens.color.hairlineStrong}`,
          background: 'transparent',
          color: tokens.color.brand,
          font: `700 13px ${tokens.font.family}`,
          padding: 13,
          borderRadius: tokens.radius.lg,
        }}
      >
        איך חושב זה? →
      </button>
    </div>
  );
}
