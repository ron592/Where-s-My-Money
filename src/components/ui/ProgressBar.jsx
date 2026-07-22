import { tokens } from '../../styles/tokens.js';

/** Horizontal progress bar (advances paid vs liability). */
export default function ProgressBar({ value, max, color = tokens.color.accent, height = 9 }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div style={{ height, borderRadius: height / 2, background: tokens.color.trackBg, overflow: 'hidden' }}>
      <div
        style={{
          width: `${pct}%`,
          height: '100%',
          background: color,
          borderRadius: height / 2,
          transition: 'width .4s ease',
        }}
      />
    </div>
  );
}
