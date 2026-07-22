import { tokens } from '../../styles/tokens.js';
import ProvenanceDot from './ProvenanceDot.jsx';

/** A single KPI tile (label + big number + optional provenance dot). */
export default function KpiCard({ label, value, unit = '₪', provenance, dark = false, compact = false }) {
  return (
    <div
      style={{
        background: dark ? tokens.color.brand : tokens.color.card,
        borderRadius: compact ? tokens.radius.md : tokens.radius.lg,
        padding: compact ? '10px 11px' : '12px 13px',
        border: dark ? 'none' : `1px solid ${tokens.color.hairline}`,
      }}
    >
      <div
        style={{
          font: `600 ${compact ? 10 : 11}px ${tokens.font.family}`,
          color: dark ? tokens.color.brandSoft : tokens.color.muted,
          marginBottom: 5,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {label}
        {provenance && <ProvenanceDot type={provenance} size={compact ? 6 : 8} />}
      </div>
      <div
        className="num"
        style={{ font: `800 ${compact ? 15 : 21}px ${tokens.font.family}`, color: dark ? '#fff' : tokens.color.ink }}
      >
        {value}
        {unit && !compact && (
          <span style={{ fontSize: 13, color: dark ? tokens.color.brandSoft : tokens.color.muted }}> {unit}</span>
        )}
      </div>
    </div>
  );
}
