import { SCENARIOS } from '../../config/constants.js';
import { tokens } from '../../styles/tokens.js';

/** Inline scenario switcher (שמרני / צפוי / אופטימי) — accessible native select. */
export default function ScenarioSwitcher({ value, onChange, onDark = false }) {
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
      תרחיש:{' '}
      <select
        aria-label="בחירת תרחיש"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          appearance: 'none',
          border: 'none',
          background: 'transparent',
          font: `700 inherit ${tokens.font.family}`,
          fontSize: 'inherit',
          color: onDark ? '#fff' : 'inherit',
          padding: '0 2px',
          cursor: 'pointer',
        }}
      >
        {Object.values(SCENARIOS).map((s) => (
          <option key={s.key} value={s.key}>
            {s.label}
          </option>
        ))}
      </select>
      ▾
    </span>
  );
}
