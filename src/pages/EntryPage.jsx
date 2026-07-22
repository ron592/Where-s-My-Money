import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { validateIncomeItem } from '../utils/validation.js';
import { MONTHS_HE } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Field, { TextInput, Select } from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';

const CATEGORIES = {
  self: 'עצמאי',
  project: 'פרויקט',
  oneoff: 'חד-פעמי',
  salary: 'שכר',
  grant: 'מענק',
  other: 'אחר',
};

/** Income / expense entry form (the central + action). Real validation. */
export default function EntryPage() {
  const navigate = useNavigate();
  const { yearData, updateYearData } = useAppData();

  const [kind, setKind] = useState('income'); // income | expense
  const [values, setValues] = useState({
    amount: '',
    category: 'self',
    date: new Date().toISOString().slice(0, 10),
    received: true,
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (patch) => setValues((v) => ({ ...v, ...patch }));

  async function submit(e) {
    e.preventDefault();
    const { valid, errors: errs } = validateIncomeItem(values);
    if (!valid) {
      setErrors(errs);
      return;
    }
    setSaving(true);
    const monthIndex = new Date(values.date).getMonth();
    const next = structuredClone(yearData);
    const month = next.months[monthIndex];
    const record = { amount: Number(values.amount), category: values.category, received: values.received, date: values.date };
    if (kind === 'income') month.income.push(record);
    else month.expenses.push({ ...record });
    await updateYearData(next);
    setSaving(false);
    navigate('/dashboard');
  }

  return (
    <form onSubmit={submit} style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="הזנה מהירה" subtitle="פריט חדש לציר הזמן" onBack={() => navigate(-1)} />

      {/* kind toggle */}
      <div style={{ display: 'flex', background: tokens.color.trackBg, borderRadius: tokens.radius.md, padding: 4, marginBottom: 16 }}>
        {[
          ['income', 'הכנסה'],
          ['expense', 'הוצאה'],
        ].map(([k, label]) => (
          <button
            type="button"
            key={k}
            onClick={() => setKind(k)}
            style={{
              flex: 1,
              border: 'none',
              borderRadius: tokens.radius.sm,
              padding: '9px',
              font: `700 13px ${tokens.font.family}`,
              background: kind === k ? '#fff' : 'transparent',
              color: kind === k ? tokens.color.brand : tokens.color.muted,
              boxShadow: kind === k ? tokens.shadow.card : 'none',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <Field label="סכום ברוטו (₪)" error={errors.amount}>
        <TextInput
          type="number"
          inputMode="decimal"
          step="0.01"
          autoFocus
          value={values.amount}
          error={errors.amount}
          onChange={(e) => set({ amount: e.target.value })}
          placeholder="0"
        />
      </Field>

      <Field label="קטגוריה" error={errors.category}>
        <Select value={values.category} error={errors.category} onChange={(e) => set({ category: e.target.value })}>
          {Object.entries(CATEGORIES).map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="תאריך" error={errors.date} hint={`חודש: ${MONTHS_HE[new Date(values.date).getMonth()]}`}>
        <TextInput type="date" value={values.date} error={errors.date} onChange={(e) => set({ date: e.target.value })} />
      </Field>

      <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={values.received}
          onChange={(e) => set({ received: e.target.checked })}
          style={{ width: 18, height: 18, accentColor: tokens.color.brand }}
        />
        <span style={{ font: `600 13px ${tokens.font.family}`, color: tokens.color.inkMuted }}>
          {values.received ? '🔵 התקבל/שולם בפועל' : '🟡 מוערך (עתידי)'}
        </span>
      </label>

      <Button type="submit" full disabled={saving}>
        {saving ? 'שומר…' : 'הוסף לציר הזמן'}
      </Button>
    </form>
  );
}
