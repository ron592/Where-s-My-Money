import { tokens } from '../../styles/tokens.js';

/** Loading state — centred spinner + message. */
export function LoadingState({ message = 'טוען…' }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        padding: 40,
        color: tokens.color.muted,
      }}
    >
      <span
        style={{
          width: 30,
          height: 30,
          borderRadius: '50%',
          border: `3px solid ${tokens.color.hairlineStrong}`,
          borderTopColor: tokens.color.brand,
          animation: 'spin .8s linear infinite',
        }}
      />
      <span style={{ font: `600 13px ${tokens.font.family}` }}>{message}</span>
    </div>
  );
}

/** Empty state — for a fresh year with no records yet. */
export function EmptyState({ title = 'אין עדיין נתונים', body, action, icon = '🗓️' }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 10,
        padding: '48px 30px',
      }}
    >
      <div style={{ fontSize: 40, opacity: 0.9 }}>{icon}</div>
      <div style={{ font: `800 17px ${tokens.font.family}`, color: tokens.color.ink }}>{title}</div>
      {body && (
        <div style={{ font: `500 13px/1.6 ${tokens.font.family}`, color: tokens.color.muted, maxWidth: 260 }}>{body}</div>
      )}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}

/** Error state — with a retry affordance. */
export function ErrorState({ error, onRetry }) {
  return (
    <div
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        gap: 10,
        padding: '48px 30px',
      }}
    >
      <div style={{ fontSize: 38 }}>⚠️</div>
      <div style={{ font: `800 17px ${tokens.font.family}`, color: tokens.color.ink }}>משהו השתבש</div>
      <div style={{ font: `500 13px/1.6 ${tokens.font.family}`, color: tokens.color.muted, maxWidth: 280 }}>
        {error?.message || 'לא הצלחנו לטעון את הנתונים.'}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            marginTop: 8,
            border: 'none',
            background: tokens.color.brand,
            color: '#fff',
            borderRadius: tokens.radius.md,
            padding: '11px 20px',
            font: `700 13px ${tokens.font.family}`,
          }}
        >
          נסה שוב
        </button>
      )}
    </div>
  );
}
