import { tokens } from '../../styles/tokens.js';

/** Labelled form field with inline validation error. Supports input & select. */
export default function Field({ label, error, hint, children, htmlFor }) {
  return (
    <label htmlFor={htmlFor} style={{ display: 'block', marginBottom: 14 }}>
      {label && (
        <span
          style={{ display: 'block', font: `600 12.5px ${tokens.font.family}`, color: tokens.color.inkMuted, marginBottom: 6 }}
        >
          {label}
        </span>
      )}
      {children}
      {error ? (
        <span style={{ display: 'block', font: `500 11.5px ${tokens.font.family}`, color: tokens.color.statusRed, marginTop: 5 }}>
          {error}
        </span>
      ) : hint ? (
        <span style={{ display: 'block', font: `500 11.5px ${tokens.font.family}`, color: tokens.color.muted, marginTop: 5 }}>
          {hint}
        </span>
      ) : null}
    </label>
  );
}

const baseControl = (error) => ({
  width: '100%',
  border: `1px solid ${error ? tokens.color.statusRed : tokens.color.hairlineStrong}`,
  borderRadius: tokens.radius.md,
  padding: '12px 13px',
  font: `500 14px ${tokens.font.family}`,
  color: tokens.color.ink,
  background: '#fff',
  outline: 'none',
});

export function TextInput({ error, style, ...rest }) {
  return <input style={{ ...baseControl(error), ...style }} {...rest} />;
}

export function Select({ error, children, style, ...rest }) {
  return (
    <select style={{ ...baseControl(error), appearance: 'none', ...style }} {...rest}>
      {children}
    </select>
  );
}
