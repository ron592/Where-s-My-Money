import { tokens } from '../../styles/tokens.js';
import { MONTHS_HE_SHORT } from '../../config/constants.js';

/**
 * Monthly income bars. Actual months are solid (accent), future months use the
 * muted "projected" fill, matching the approved design.
 * @param {Array<{income:number}>} monthly
 * @param {number} currentMonthIndex  last actual month (0-based)
 */
export default function MiniBarChart({ monthly = [], currentMonthIndex = 6, onDark = false, height = 56 }) {
  const max = Math.max(1, ...monthly.map((m) => m.income));
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height }}>
        {monthly.map((m, i) => {
          const isFuture = i > currentMonthIndex;
          const h = Math.max(4, (m.income / max) * 100);
          return (
            <div
              key={i}
              title={`${MONTHS_HE_SHORT[i]}: ${Math.round(m.income).toLocaleString('he-IL')} ₪`}
              style={{
                flex: 1,
                height: `${h}%`,
                background: isFuture
                  ? onDark
                    ? 'rgba(255,255,255,.22)'
                    : tokens.color.barProjected
                  : onDark
                    ? tokens.color.brandSoft
                    : tokens.color.accent,
                borderRadius: '3px 3px 0 0',
                transition: 'height .4s ease',
              }}
            />
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          font: `600 9px ${tokens.font.family}`,
          color: onDark ? tokens.color.brandSoft : tokens.color.faint,
          marginTop: 5,
        }}
      >
        <span>ינו׳</span>
        <span>יולי</span>
        <span>דצמ׳</span>
      </div>
    </div>
  );
}
