import { tokens } from '../../styles/tokens.js';
import { IconChevron } from '../ui/icons.jsx';

/** Screen header used by secondary pages (title + optional back / trailing). */
export default function ScreenHeader({ title, subtitle, onBack, trailing, onDark = false }) {
  const ink = onDark ? '#fff' : tokens.color.ink;
  const sub = onDark ? tokens.color.brandSoft : tokens.color.muted;
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 4px 14px',
      }}
    >
      {onBack && (
        <button
          aria-label="חזרה"
          onClick={onBack}
          style={{
            border: 'none',
            background: 'transparent',
            color: ink,
            display: 'flex',
            padding: 4,
            transform: 'scaleX(-1)', // RTL: point back-arrow the other way
          }}
        >
          <IconChevron width={24} height={24} />
        </button>
      )}
      <div style={{ flex: 1 }}>
        <h1 style={{ margin: 0, font: `800 19px ${tokens.font.family}`, color: ink, letterSpacing: '-.3px' }}>{title}</h1>
        {subtitle && <div style={{ font: `500 11.5px ${tokens.font.family}`, color: sub, marginTop: 1 }}>{subtitle}</div>}
      </div>
      {trailing}
    </header>
  );
}
