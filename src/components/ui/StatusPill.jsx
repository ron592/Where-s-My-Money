import { STATUS_META } from '../../config/constants.js';
import { tokens } from '../../styles/tokens.js';

/** Traffic-light status pill (green / amber / red / grey). */
export default function StatusPill({ status = 'amber', showLabel = true, onDark = false }) {
  const meta = STATUS_META[status] || STATUS_META.amber;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        background: onDark ? 'rgba(255,255,255,.14)' : `color-mix(in oklab, ${meta.color} 16%, transparent)`,
        padding: '4px 10px',
        borderRadius: 20,
        font: `700 10.5px ${tokens.font.family}`,
        color: onDark ? '#fff' : meta.color,
      }}
    >
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: meta.color }} />
      {showLabel && meta.label}
    </span>
  );
}
