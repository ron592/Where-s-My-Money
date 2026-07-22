import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Button from '../components/ui/Button.jsx';
import ProvenanceDot from '../components/ui/ProvenanceDot.jsx';
import { MONTHS_HE } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';

const CATEGORY_HE = {
  self: 'עצמאי', project: 'פרויקט', oneoff: 'חד-פעמי', salary: 'שכר',
  grant: 'מענק', other: 'אחר', general: 'כללי',
};

/** Month detail — list a month's entered items and edit each amount / remove it. */
export default function MonthDetailPage() {
  const { index } = useParams();
  const mi = Number(index);
  const navigate = useNavigate();
  const { status, error, yearData, profile, updateYearData, reload } = useAppData();

  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const month = yearData.months?.[mi];
  if (!month) {
    return (
      <div style={{ padding: '10px 18px' }}>
        <ScreenHeader title="חודש לא נמצא" onBack={() => navigate('/timeline')} />
      </div>
    );
  }

  function editAmount(kind, idx, amount) {
    const next = structuredClone(yearData);
    next.months[mi][kind][idx].amount = amount;
    updateYearData(next);
  }

  function removeItem(kind, idx) {
    if (!confirm('למחוק פריט זה?')) return;
    const next = structuredClone(yearData);
    next.months[mi][kind].splice(idx, 1);
    updateYearData(next);
  }

  const income = month.income || [];
  const expenses = month.expenses || [];
  const empty = income.length === 0 && expenses.length === 0;

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader
        title={`${MONTHS_HE[mi]} ${profile.taxYearActive}`}
        subtitle="עריכת סכומים שהוזנו"
        onBack={() => navigate('/timeline')}
      />

      {empty ? (
        <div style={{ textAlign: 'center', color: tokens.color.muted, font: `500 12.5px/1.7 ${tokens.font.family}`, padding: '18px 8px' }}>
          אין פריטים בחודש זה עדיין.
        </div>
      ) : (
        <>
          {income.length > 0 && (
            <Group title="הכנסות">
              {income.map((item, idx) => (
                <AmountRow
                  key={`income-${idx}`}
                  item={item}
                  label={CATEGORY_HE[item.category] || 'הכנסה'}
                  onSave={(amt) => editAmount('income', idx, amt)}
                  onDelete={() => removeItem('income', idx)}
                />
              ))}
            </Group>
          )}

          {expenses.length > 0 && (
            <Group title="הוצאות">
              {expenses.map((item, idx) => (
                <AmountRow
                  key={`expense-${idx}`}
                  item={item}
                  label={CATEGORY_HE[item.category] || 'הוצאה'}
                  onSave={(amt) => editAmount('expenses', idx, amt)}
                  onDelete={() => removeItem('expenses', idx)}
                />
              ))}
            </Group>
          )}
        </>
      )}

      {(month.reserveDuty || []).length > 0 && (
        <p style={{ font: `500 11.5px/1.6 ${tokens.font.family}`, color: tokens.color.muted, marginTop: 12 }}>
          🎖️ בחודש זה יש גם רשומות מילואים — ניתן לערוך אותן ב<button
            onClick={() => navigate('/reserve')}
            style={{ border: 'none', background: 'transparent', color: tokens.color.brand, font: `700 11.5px ${tokens.font.family}`, cursor: 'pointer', padding: 0 }}
          >מרכז המילואים</button>.
        </p>
      )}

      <Button full style={{ marginTop: 16 }} onClick={() => navigate('/entry')}>
        + הוספת פריט
      </Button>
    </div>
  );
}

/** One editable item: provenance dot, label, editable amount, delete. */
function AmountRow({ item, label, onSave, onDelete }) {
  const [val, setVal] = useState(String(item.amount ?? ''));

  // Re-sync when the stored amount changes (e.g. after a save elsewhere).
  useEffect(() => {
    setVal(String(item.amount ?? ''));
  }, [item.amount]);

  function commit() {
    const n = Number(val);
    if (Number.isNaN(n) || n < 0) {
      setVal(String(item.amount ?? '')); // revert invalid input
      return;
    }
    if (n !== item.amount) onSave(n);
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0', borderBottom: `1px solid ${tokens.color.hairline}` }}>
      <ProvenanceDot type={item.received ? 'entered' : 'estimated'} size={8} style={{ marginInlineStart: 0 }} />
      <span style={{ flex: 1, font: `600 13px ${tokens.font.family}`, color: tokens.color.inkMuted }}>{label}</span>
      <input
        type="number"
        inputMode="decimal"
        step="0.01"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        style={{
          width: 110,
          textAlign: 'end',
          border: `1px solid ${tokens.color.hairlineStrong}`,
          borderRadius: tokens.radius.sm,
          padding: '8px 10px',
          font: `700 14px ${tokens.font.family}`,
          color: tokens.color.ink,
          background: '#fff',
          outline: 'none',
        }}
      />
      <span className="num" style={{ font: `700 13px ${tokens.font.family}`, color: tokens.color.muted }}>₪</span>
      <button
        type="button"
        onClick={onDelete}
        aria-label="מחק"
        title="מחק פריט"
        style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: tokens.color.faint, font: `700 16px ${tokens.font.family}`, lineHeight: 1, padding: '0 2px' }}
      >
        ✕
      </button>
    </div>
  );
}

function Group({ title, children }) {
  return (
    <div style={{ marginTop: 14 }}>
      <div style={{ font: `700 12px ${tokens.font.family}`, color: tokens.color.muted, marginBottom: 4 }}>{title}</div>
      <div style={{ background: '#fff', border: `1px solid ${tokens.color.hairline}`, borderRadius: tokens.radius.lg, padding: '4px 14px 10px' }}>
        {children}
      </div>
    </div>
  );
}
