import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState, ErrorState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Field, { TextInput, Select } from '../components/ui/Field.jsx';
import { MONTHS_HE } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';
import { formatNumber } from '../engine/format.js';

const EMPLOYMENT = { self: 'כעצמאי', salary: 'כשכיר', mixed: 'משולב' };
const PAID_BY = { bituachLeumi: 'ישירות מב״ל', employer: 'דרך המעסיק' };

/** Reserve-duty centre — add periods, track the running list, double-count guard. */
export default function ReservePage() {
  const navigate = useNavigate();
  const { status, error, yearData, updateYearData, reload } = useAppData();
  const [adding, setAdding] = useState(false);

  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState error={error} onRetry={reload} />;

  // Flatten every month's reserve records, keeping where each one lives so it
  // can be removed. `month` is the 0-based month index (matches the data shape).
  const records = (yearData.months || []).flatMap((m) =>
    (m.reserveDuty || []).map((r, idx) => ({ ...r, month: m.month, idx })),
  );

  const totalDays = records.reduce((s, r) => s + (Number(r.days) || 0), 0);
  const totalAmount = records.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  function remove(monthIndex, idx) {
    if (!confirm('להסיר תקופת מילואים זו?')) return;
    const next = structuredClone(yearData);
    next.months[monthIndex].reserveDuty.splice(idx, 1);
    updateYearData(next);
  }

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader
        title="מרכז המילואים 🎖️"
        subtitle="תגמולים מוצגים בנפרד, למניעת ספירה כפולה"
        onBack={() => navigate('/dashboard')}
      />

      {/* Summary strip — quick tracking at a glance */}
      <div
        style={{
          display: 'flex',
          gap: 8,
          marginBottom: 14,
          background: '#fff',
          border: `1px solid ${tokens.color.hairline}`,
          borderRadius: tokens.radius.lg,
          padding: '12px 10px',
        }}
      >
        <Stat label="תקופות" value={records.length} />
        <Divider />
        <Stat label="סה״כ ימים" value={totalDays || '—'} />
        <Divider />
        <Stat label="סה״כ תגמול" value={totalAmount ? `${formatNumber(totalAmount)} ₪` : '—'} />
      </div>

      {!adding && (
        <Button full style={{ marginBottom: 14 }} onClick={() => setAdding(true)}>
          + הוספת תקופת מילואים
        </Button>
      )}

      {adding && (
        <AddReserveForm
          yearData={yearData}
          onCancel={() => setAdding(false)}
          onSave={async (record, monthIndex) => {
            const next = structuredClone(yearData);
            if (!next.months[monthIndex].reserveDuty) next.months[monthIndex].reserveDuty = [];
            next.months[monthIndex].reserveDuty.push(record);
            await updateYearData(next);
            setAdding(false);
          }}
        />
      )}

      {records.length === 0 && !adding ? (
        <div
          style={{
            textAlign: 'center',
            color: tokens.color.muted,
            font: `500 12.5px/1.7 ${tokens.font.family}`,
            padding: '18px 8px',
          }}
        >
          עדיין אין רשומות מילואים. הוסיפו תקופת שירות ותגמול כדי לעקוב אחריהן כאן
          ולוודא שהתגמול לא נספר פעמיים.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {records.map((r) => (
            <div
              key={`${r.month}-${r.idx}`}
              style={{ background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, padding: '14px 15px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink }}>{MONTHS_HE[r.month]}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="num" style={{ font: `800 15px ${tokens.font.family}`, color: tokens.color.brand }}>
                    {r.amount ? `~${formatNumber(r.amount)} ₪` : 'חסר סכום'}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(r.month, r.idx)}
                    aria-label="הסר"
                    title="הסר תקופה"
                    style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: tokens.color.faint, font: `700 16px ${tokens.font.family}`, lineHeight: 1, padding: '0 2px' }}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', font: `600 11px ${tokens.font.family}`, color: tokens.color.muted }}>
                <Tag>{r.days || '—'} ימים</Tag>
                <Tag>{EMPLOYMENT[r.employmentStatus] || 'משולב'}</Tag>
                <Tag>{PAID_BY[r.paidBy] || '—'}</Tag>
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

/** Inline form to add one reserve-duty period to a chosen month. */
function AddReserveForm({ yearData, onSave, onCancel }) {
  const defaultMonth = yearData.currentMonthIndex ?? new Date().getMonth();
  const [v, setV] = useState({
    month: String(defaultMonth),
    days: '',
    amount: '',
    employmentStatus: 'self',
    paidBy: 'bituachLeumi',
    received: true,
  });
  const [errors, setErrors] = useState({});
  const set = (patch) => setV((prev) => ({ ...prev, ...patch }));

  function submit(e) {
    e.preventDefault();
    const errs = {};
    const days = Number(v.days);
    if (v.days === '' || Number.isNaN(days) || days <= 0) errs.days = 'יש להזין מספר ימים';
    else if (days > 300) errs.days = 'מספר ימים גבוה מדי';
    if (v.amount !== '' && Number(v.amount) < 0) errs.amount = 'הסכום לא יכול להיות שלילי';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    onSave(
      {
        days,
        amount: v.amount === '' ? undefined : Number(v.amount),
        employmentStatus: v.employmentStatus,
        paidBy: v.paidBy,
        isEstimate: !v.received,
      },
      Number(v.month),
    );
  }

  return (
    <form
      onSubmit={submit}
      style={{ background: '#fff', border: `1px solid ${tokens.color.hairlineStrong}`, borderRadius: tokens.radius.lg, padding: '15px 15px 16px', marginBottom: 14 }}
    >
      <div style={{ font: `800 14px ${tokens.font.family}`, color: tokens.color.ink, marginBottom: 12 }}>תקופת מילואים חדשה</div>

      <Field label="חודש">
        <Select value={v.month} onChange={(e) => set({ month: e.target.value })}>
          {MONTHS_HE.map((name, i) => (
            <option key={i} value={i}>{name}</option>
          ))}
        </Select>
      </Field>

      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ flex: 1 }}>
          <Field label="ימים" error={errors.days}>
            <TextInput type="number" inputMode="numeric" value={v.days} error={errors.days} onChange={(e) => set({ days: e.target.value })} placeholder="0" />
          </Field>
        </div>
        <div style={{ flex: 1 }}>
          <Field label="תגמול (₪) — לא חובה" error={errors.amount}>
            <TextInput type="number" inputMode="decimal" step="0.01" value={v.amount} error={errors.amount} onChange={(e) => set({ amount: e.target.value })} placeholder="0" />
          </Field>
        </div>
      </div>

      <Field label="מעמד">
        <Select value={v.employmentStatus} onChange={(e) => set({ employmentStatus: e.target.value })}>
          {Object.entries(EMPLOYMENT).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </Select>
      </Field>

      <Field label="שולם על ידי" hint="״דרך המעסיק״ עלול להיכלל כבר בתלוש — שימו לב לספירה כפולה">
        <Select value={v.paidBy} onChange={(e) => set({ paidBy: e.target.value })}>
          {Object.entries(PAID_BY).map(([k, label]) => (
            <option key={k} value={k}>{label}</option>
          ))}
        </Select>
      </Field>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 0 16px', cursor: 'pointer' }}>
        <input type="checkbox" checked={v.received} onChange={(e) => set({ received: e.target.checked })} style={{ width: 18, height: 18, accentColor: tokens.color.brand }} />
        <span style={{ font: `600 13px ${tokens.font.family}`, color: tokens.color.inkMuted }}>
          {v.received ? '🔵 התקבל בפועל' : '🟡 מוערך (עתידי)'}
        </span>
      </label>

      <div style={{ display: 'flex', gap: 8 }}>
        <Button type="button" variant="secondary" style={{ flex: 1 }} onClick={onCancel}>ביטול</Button>
        <Button type="submit" style={{ flex: 2 }}>הוסף לרשימה</Button>
      </div>
    </form>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ flex: 1, textAlign: 'center' }}>
      <div className="num" style={{ font: `800 17px ${tokens.font.family}`, color: tokens.color.brand }}>{value}</div>
      <div style={{ font: `600 10.5px ${tokens.font.family}`, color: tokens.color.muted, marginTop: 2 }}>{label}</div>
    </div>
  );
}

function Divider() {
  return <div style={{ width: 1, background: tokens.color.hairlineStrong, alignSelf: 'stretch' }} />;
}

function Tag({ children }) {
  return <span style={{ background: tokens.color.trackBg, padding: '3px 9px', borderRadius: 20 }}>{children}</span>;
}
