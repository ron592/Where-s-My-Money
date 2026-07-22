import { tokens } from '../../styles/tokens.js';
import { formatNumber, formatCompact } from '../../engine/format.js';
import KpiCard from '../ui/KpiCard.jsx';
import LiabilitySummaryCard from './LiabilitySummaryCard.jsx';
import { IconChevron } from '../ui/icons.jsx';

/** Dashboard direction 1c — timeline-forward, cash-flow graph as the hero. */
export default function DashboardTimeline({ profile, calc, yearData, onExplain }) {
  const max = Math.max(1, ...calc.monthly.map((m) => m.income));
  const current = yearData.currentMonthIndex;
  const reserve = (yearData.months || []).flatMap((m) => (m.reserveDuty || []).map((r) => ({ ...r, month: m.month })))[0];

  return (
    <div style={{ padding: '6px 0 18px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2px 18px 12px' }}>
        <div style={{ font: `800 18px ${tokens.font.family}`, color: tokens.color.brand }}>מַקְדָּמָה</div>
        <div
          style={{
            font: `600 11px ${tokens.font.family}`,
            color: tokens.color.muted,
            background: '#fff',
            padding: '5px 11px',
            borderRadius: 20,
            border: `1px solid ${tokens.color.hairline}`,
          }}
        >
          {profile.taxYearActive} · צפוי ▾
        </div>
      </div>

      {/* hero chart card */}
      <div
        style={{
          margin: '0 14px',
          background: tokens.color.brand,
          borderRadius: 22,
          padding: '16px 16px 13px',
          color: '#fff',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ font: `600 11px ${tokens.font.family}`, color: tokens.color.brandSoft }}>חבות מוערכת לשנה</div>
            <div className="num" style={{ font: `800 30px ${tokens.font.family}`, marginTop: 1 }}>
              ~{formatNumber(calc.totalLiability)} ₪
            </div>
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ font: `600 10.5px ${tokens.font.family}`, color: tokens.color.brandSoft }}>פער צפוי</div>
            <div className="num" style={{ font: `800 17px ${tokens.font.family}`, color: tokens.color.statusAmberBright }}>
              {formatNumber(Math.abs(calc.expectedBalance))} ₪
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 70, marginTop: 14 }}>
          {calc.monthly.map((m, i) => {
            const isFuture = i > current;
            const h = Math.max(6, (m.income / max) * 100);
            const isToday = i === current;
            return (
              <div key={i} style={{ flex: 1, height: `${h}%`, position: 'relative' }}>
                <div
                  style={{
                    height: '100%',
                    background: isFuture ? 'rgba(255,255,255,.22)' : tokens.color.brandSoft,
                    borderRadius: 3,
                  }}
                />
                {isToday && (
                  <div
                    style={{
                      position: 'absolute',
                      top: -8,
                      bottom: -14,
                      insetInlineStart: -3,
                      width: 2,
                      background: tokens.color.statusAmberBright,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            font: `600 9px ${tokens.font.family}`,
            color: '#7f9a8f',
            marginTop: 7,
          }}
        >
          <span>בפועל 🔵</span>
          <span style={{ color: tokens.color.statusAmberBright }}>היום</span>
          <span>צפוי 🟡</span>
        </div>
      </div>

      {/* KPI strip */}
      <div style={{ display: 'flex', gap: 8, padding: '11px 14px 0' }}>
        <div style={{ flex: 1 }}>
          <KpiCard label="הכנסה" value={formatCompact(calc.incomeActual)} provenance="entered" compact />
        </div>
        <div style={{ flex: 1 }}>
          <KpiCard label="צפי" value={formatCompact(calc.annualGross)} provenance="estimated" compact />
        </div>
        <div style={{ flex: 1 }}>
          <KpiCard label="רווח" value={formatCompact(calc.taxableProfit)} provenance="calculated" compact />
        </div>
      </div>

      {/* organized tax summary */}
      <div style={{ padding: '0 14px' }}>
        <LiabilitySummaryCard calc={calc} taxYear={profile.taxYearActive} />
      </div>

      {/* recommend row */}
      <button
        onClick={onExplain}
        style={{
          margin: '11px 14px 0',
          width: 'calc(100% - 28px)',
          background: tokens.color.accent,
          border: 'none',
          borderRadius: tokens.radius.lg,
          padding: '13px 15px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          color: '#fff',
        }}
      >
        <span style={{ textAlign: 'start' }}>
          <span style={{ display: 'block', font: `600 11px ${tokens.font.family}`, color: '#e4f0ea' }}>
            הפרשה מומלצת החודש
          </span>
          <span className="num" style={{ font: `800 20px ${tokens.font.family}` }}>~{formatNumber(calc.monthlyReserve)} ₪</span>
        </span>
        <IconChevron width={26} height={26} />
      </button>

      {/* reserve row */}
      {reserve && (
        <div
          style={{
            margin: '9px 14px 0',
            background: '#fff',
            borderRadius: tokens.radius.md,
            padding: '11px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            border: `1px solid ${tokens.color.hairline}`,
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: '#f0ede6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
            }}
          >
            🎖️
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ font: `700 12px ${tokens.font.family}`, color: tokens.color.ink }}>תגמול מילואים צפוי</div>
            <div style={{ font: `500 10.5px ${tokens.font.family}`, color: tokens.color.muted }}>
              ~{formatNumber(reserve.amount)}₪ · {reserve.isEstimate ? '🟡 מוערך' : '🔵 בפועל'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
