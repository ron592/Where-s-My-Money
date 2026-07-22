import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Button from '../components/ui/Button.jsx';
import Field, { TextInput } from '../components/ui/Field.jsx';
import { storage } from '../services/storageService.js';
import { dataService } from '../services/dataService.js';
import { rulePackService } from '../services/rulePackService.js';
import { BUSINESS_TYPES } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';

const VARIANTS = [
  ['1a', 'כרטיסים קלאסי'],
  ['1b', 'המספר האחד'],
  ['1c', 'ציר הזמן'],
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { status, profile, rulePack, updateProfile, reload } = useAppData();

  if (status === 'loading' || !profile) return <LoadingState />;

  const years = rulePackService.years();

  function switchYear(value) {
    const year = Number(value);
    if (!year || year === profile.taxYearActive) return;
    // Keep the same profile (name + details); only change the active year.
    // Each year's entries stay saved separately, so switching never loses data.
    updateProfile({ taxYearActive: year });
    reload();
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(storage.exportAll(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `makdama-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function wipe() {
    if (confirm('למחוק את כל הנתונים מהמכשיר ולהתחיל מחדש? פעולה זו אינה הפיכה.')) {
      dataService.resetAll();
      window.location.reload();
    }
  }

  function loadDemo() {
    if (confirm('לטעון נתוני דוגמה (דנה)? הנתונים הנוכחיים שלך יוחלפו.')) {
      dataService.loadDemoData();
      window.location.reload();
    }
  }

  return (
    <div style={{ padding: '10px 18px 24px' }}>
      <ScreenHeader title="הגדרות" onBack={() => navigate('/dashboard')} />

      <Section title="תצוגת לוח המחוונים">
        <div style={{ display: 'flex', gap: 8 }}>
          {VARIANTS.map(([key, label]) => {
            const on = (profile.ui?.dashboardVariant || '1a') === key;
            return (
              <button
                key={key}
                onClick={() => updateProfile({ ui: { ...profile.ui, dashboardVariant: key } })}
                style={{
                  flex: 1,
                  border: `1.5px solid ${on ? tokens.color.brand : tokens.color.hairlineStrong}`,
                  background: on ? 'color-mix(in oklab, #14312a 5%, #fff)' : '#fff',
                  borderRadius: tokens.radius.md,
                  padding: '10px 6px',
                  font: `700 11px ${tokens.font.family}`,
                  color: on ? tokens.color.brand : tokens.color.muted,
                }}
              >
                <div style={{ font: `800 12px ${tokens.font.family}`, marginBottom: 2 }}>{key}</div>
                {label}
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="פרופיל">
        <Row label="שם" value={profile.displayName || '—'} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0' }}>
          <span style={{ font: `500 12.5px 'Assistant',sans-serif`, color: tokens.color.inkMuted }}>שנת מס פעילה</span>
          <select
            value={profile.taxYearActive}
            onChange={(e) => switchYear(e.target.value)}
            style={{
              font: `700 12.5px ${tokens.font.family}`,
              color: tokens.color.ink,
              border: `1.5px solid ${tokens.color.hairlineStrong}`,
              borderRadius: tokens.radius.sm,
              padding: '5px 10px',
              background: '#fff',
            }}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <Row label="סוג עוסק" value={BUSINESS_TYPES[profile.businessType]} />
        <Row label="נקודות זיכוי" value={profile.creditPoints} />
        <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, margin: '4px 0 0' }}>
          החלפת שנה שומרת את הפרטים שלך ואת נתוני כל שנה בנפרד.
        </p>
        <Button variant="secondary" full style={{ marginTop: 10 }} onClick={() => navigate('/onboarding')}>
          עריכת פרטים
        </Button>
      </Section>

      <Section title="ניכויים לעצמאי (מס הכנסה)">
        <DeductionField
          label="קרן השתלמות — הפקדה שנתית (₪)"
          hint={`מוכר אוטומטית עד ${Math.round((rulePack.selfEmployedDeductions?.trainingFundDeductibleRateOfIncome || 0) * 100)}% מההכנסה החייבת ועד ${Math.round(rulePack.selfEmployedDeductions?.trainingFundAnnualCap || 0).toLocaleString('he-IL')} ₪ בשנה.`}
          value={profile.deductions?.trainingFundAnnual ?? 0}
          onCommit={(n) => updateProfile({ deductions: { ...profile.deductions, trainingFundAnnual: n } })}
        />
        <DeductionField
          label="דמי ביטוח לאומי ששולמו כעצמאי (₪)"
          hint={`מוכר לניכוי ~${Math.round((rulePack.selfEmployedDeductions?.niDeductibleRate || 0) * 100)}% מהסכום ששולם.`}
          value={profile.deductions?.niPaidAnnual ?? 0}
          onCommit={(n) => updateProfile({ deductions: { ...profile.deductions, niPaidAnnual: n } })}
        />
        <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, margin: '8px 0 0' }}>
          ניכויים אלה מפחיתים את בסיס מס ההכנסה בלבד — לא את בסיס הביטוח הלאומי ומס הבריאות.
        </p>
      </Section>

      <Section title="גרסת כללי חישוב">
        <Row label="חבילה" value={rulePack.id} />
        <Row label="גרסה" value={rulePack.version} />
        <Row label="עודכן" value={rulePack.updatedDate} />
        <Row label="סטטוס אימות" value={rulePack.verified ? 'מאומת' : '🟠 טעון אימות'} />
        <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, margin: '8px 0 0' }}>
          {rulePack.verificationNote}
        </p>
      </Section>

      <Section title="פרטיות ונתונים">
        <Row label="אחסון" value={profile.privacy?.localOnly ? 'מקומי במכשיר בלבד' : 'כולל גיבוי ענן'} />
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <Button variant="secondary" style={{ flex: 1 }} onClick={exportData}>
            ייצוא נתונים
          </Button>
          <Button variant="danger" style={{ flex: 1 }} onClick={wipe}>
            אפס והתחל מחדש
          </Button>
        </div>
        <Button variant="secondary" full style={{ marginTop: 8 }} onClick={loadDemo}>
          טען נתוני דוגמה (דנה)
        </Button>
        <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, margin: '10px 0 0' }}>
          הנתונים שלך נשמרים במכשיר זה בלבד. ״אפס והתחל מחדש״ מוחק אותם ומחזיר את
          האפליקציה למצב התחלתי (אשף הקמה).
        </p>
      </Section>

      <Section title="כלים">
        <Button variant="secondary" full onClick={() => navigate('/calculator')} style={{ marginBottom: 8 }}>
          מחשבון שנתי 🧮
        </Button>
        <Button variant="secondary" full onClick={() => navigate('/whatif')} style={{ marginBottom: 8 }}>
          מתכנן תרחישים (מה אם)
        </Button>
        <Button variant="secondary" full onClick={() => navigate('/explain')}>
          מסך הסבר חישוב
        </Button>
      </Section>

      <p style={{ font: `500 11px/1.6 ${tokens.font.family}`, color: tokens.color.muted, marginTop: 16, textAlign: 'center' }}>
        מַקְדָּמָה · כלי תכנון והערכה בלבד · אינו מהווה ייעוץ מס או חישוב רשמי
      </p>
    </div>
  );
}

/** Editable annual-deduction amount, committed on blur. */
function DeductionField({ label, hint, value, onCommit }) {
  const [val, setVal] = useState(String(value ?? 0));

  useEffect(() => {
    setVal(String(value ?? 0));
  }, [value]);

  function commit() {
    const n = Number(val);
    if (Number.isNaN(n) || n < 0) {
      setVal(String(value ?? 0));
      return;
    }
    if (n !== Number(value)) onCommit(n);
  }

  return (
    <Field label={label} hint={hint}>
      <TextInput
        type="number"
        inputMode="decimal"
        step="0.01"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
        placeholder="0"
      />
    </Field>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ font: `700 12px ${tokens.font.family}`, color: tokens.color.muted, marginBottom: 8 }}>{title}</div>
      <div style={{ background: '#fff', borderRadius: tokens.radius.lg, border: `1px solid ${tokens.color.hairline}`, padding: '13px 14px' }}>
        {children}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0' }}>
      <span style={{ font: `500 12.5px 'Assistant',sans-serif`, color: tokens.color.inkMuted }}>{label}</span>
      <span style={{ font: `700 12.5px 'Assistant',sans-serif`, color: tokens.color.ink }}>{value}</span>
    </div>
  );
}
