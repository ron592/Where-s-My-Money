import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState, EmptyState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import ProvenanceDot from '../components/ui/ProvenanceDot.jsx';
import Button from '../components/ui/Button.jsx';
import { MONTHS_HE } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';
import { formatNumber } from '../engine/format.js';

/** The annual 12-month timeline — the heart of the product (section 9). */
export default function TimelinePage() {
  const navigate = useNavigate();
  const { status, error, yearData, profile, reload } = useAppData();

  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  const hasData = (yearData.months || []).some((m) => m.income.length || m.expenses.length);
  if (!hasData) {
    return (
      <div style={{ padding: '10px 18px' }}>
        <ScreenHeader title="ציר הזמן" subtitle={`שנת מס ${profile.taxYearActive}`} onBack={() => navigate('/dashboard')} />
        <EmptyState title="השנה עוד ריקה" body="הוסיפו הכנסות והוצאות כדי לבנות את התמונה השנתית." action={<Button onClick={() => navigate('/entry')}>הזנה ראשונה</Button>} />
      </div>
    );
  }

  const current = yearData.currentMonthIndex;

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="ציר הזמן" subtitle={`שנת מס ${profile.taxYearActive} · 12 חודשים`} onBack={() => navigate('/dashboard')} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {yearData.months.map((m, i) => {
          const income = m.income.reduce((s, x) => s + x.amount, 0);
          const actual = m.income.filter((x) => x.received).reduce((s, x) => s + x.amount, 0);
          const est = income - actual;
          const expenses = m.expenses.reduce((s, x) => s + x.amount, 0);
          const reserve = (m.reserveDuty || []).length > 0;
          const state = i < current ? 'עבר' : i === current ? 'נוכחי' : 'עתידי';
          const future = i > current;
          return (
            <div
              key={i}
              onClick={() => navigate(`/month/${i}`)}
              style={{
                background: '#fff',
                borderRadius: tokens.radius.md,
                border: `1px solid ${i === current ? tokens.color.accent : tokens.color.hairline}`,
                padding: '12px 14px',
                opacity: future ? 0.82 : 1,
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink }}>{MONTHS_HE[i]}</span>
                  <span style={{ font: `600 10px ${tokens.font.family}`, color: tokens.color.faint, background: tokens.color.trackBg, padding: '2px 7px', borderRadius: 10 }}>{state}</span>
                  {reserve && <span title="מילואים">🎖️</span>}
                </div>
                <span className="num" style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink }}>
                  {formatNumber(income)} ₪
                </span>
              </div>
              {(income > 0 || expenses > 0) && (
                <div style={{ display: 'flex', gap: 14, marginTop: 8, font: `600 11px ${tokens.font.family}`, color: tokens.color.muted }}>
                  {actual > 0 && (
                    <span>
                      <ProvenanceDot type="entered" size={6} />
                      בפועל {formatNumber(actual)}
                    </span>
                  )}
                  {est > 0 && (
                    <span>
                      <ProvenanceDot type="estimated" size={6} />
                      מוערך {formatNumber(est)}
                    </span>
                  )}
                  {expenses > 0 && <span>הוצאות {formatNumber(expenses)}</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
