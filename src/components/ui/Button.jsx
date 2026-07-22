import { tokens } from '../../styles/tokens.js';

/** Primary / secondary / ghost button. */
export default function Button({ variant = 'primary', full, children, style, ...rest }) {
  const base = {
    border: 'none',
    borderRadius: tokens.radius.lg,
    padding: '14px 18px',
    font: `700 13.5px ${tokens.font.family}`,
    width: full ? '100%' : undefined,
    transition: 'transform .08s ease, opacity .15s ease',
  };
  const variants = {
    primary: { background: tokens.color.brand, color: '#fff' },
    onDark: { background: '#fff', color: tokens.color.brand },
    accent: { background: tokens.color.accent, color: '#fff' },
    secondary: {
      background: 'transparent',
      color: tokens.color.brand,
      border: `1px solid ${tokens.color.hairlineStrong}`,
    },
    ghost: { background: 'transparent', color: tokens.color.inkMuted, padding: '10px 12px' },
    danger: { background: 'transparent', color: tokens.color.statusRed, border: `1px solid color-mix(in oklab, ${tokens.color.statusRed} 30%, transparent)` },
  };
  return (
    <button style={{ ...base, ...variants[variant], ...style }} {...rest}>
      {children}
    </button>
  );
}
