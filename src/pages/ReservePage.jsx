import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Button from '../components/ui/Button.jsx';
import { MONTHS_HE } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';
import { formatNumber } from '../engine/format.js';

/** Reserve-duty centre — records shown separately, with double-count guard (section 11). */
export default function ReservePage() {
  const navigate = useNavigate();
  const { status, error, yearData, reload } = useAppData();

  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const records = (yearData.months || []).flatMap((m) =>
    (m.reserveDuty || []).map((r) => ({ ...r, month: m.month })),
  );

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="מרכז המילואים 🎖️" subtitle="תגמולים מוצגים בנפרד, למניעת ספירה כפולה" onBack={() => navigate('/dashboard')} />

      {records.length === 0 ? (
        <EmptyState
          icon="🎖️"
          title="אין רשומות מילואים"
          body="הוסיפו תקופת שירות ותגמול כדי לראות את ההשפעה על החבות — ולוודא שהתגמול לא נספר פעמיים."
          action={<Button onClick={() => navigate('/entry')}>הוספת תקופת מילואים</Button>}
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {records.map((r, i) => (
            <div key={i} style={{ background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, padding: '14px 15px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink }}>{MONTHS_HE[r.month]}</span>
                <span className="num" style={{ font: `800 15px ${tokens.font.family}`, color: tokens.color.brand }}>
                  {r.amount ? `~${formatNumber(r.amount)} ₪` : 'חסר סכום'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', font: `600 11px ${tokens.font.family}`, color: tokens.color.muted }}>
                <Tag>{r.days || '—'} ימים</Tag>
                <Tag>{r.employmentStatus === 'self' ? 'כעצמאי' : r.employmentStatus === 'salary' ? 'כשכיר' : 'משולב'}</Tag>
                <Tag>{r.paidBy === 'bituachLeumi' ? 'ישירות מב״ל' : 'דרך המעסיק'}</Tag>
                <Tag>{r.isEstimate ? '🟡 מוערך' : '🔵 בפועל'}</Tag>
              </div>
              {!r.amount && (
                <div style={{ marginTop: 10, font: `700 11.5px ${tokens.font.family}`, color: tokens.color.provWarning }}>
                  🟠 חסר סכום תגמול לחודש זה — ההערכה פחות מהימנה.
                </div>
              )}
              {r.paidBy === 'employer' && (
                <div style={{ marginTop: 10, font: `700 11.5px ${tokens.font.family}`, color: tokens.color.provWarning }}>
                  🟠 שולם דרך המעסיק — ודאו שאינו כלול כבר בתלוש שהוזן (ספירה כפולה אפשרית).
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Tag({ children }) {
  return (
    <span style={{ background: tokens.color.trackBg, padding: '3px 9px', borderRadius: 20 }}>{children}</span>
  );
}
