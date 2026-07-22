import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { rulePackService } from '../services/rulePackService.js';
import { BUSINESS_TYPES } from '../config/constants.js';
import { validateProfile } from '../utils/validation.js';
import { tokens } from '../styles/tokens.js';
import Field, { TextInput, Select } from '../components/ui/Field.jsx';
import Button from '../components/ui/Button.jsx';

const STEPS = ['פרטים', 'סוג עוסק', 'נקודות זיכוי', 'מקדמות', 'פרטיות'];

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { profile, updateProfile, reload } = useAppData();
  // Only tax years with a registered rule pack are selectable (others crash
  // the calculation engine). Today that is 2026.
  const years = rulePackService.years();
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    displayName: profile?.displayName || '',
    taxYearActive: years.includes(profile?.taxYearActive) ? profile.taxYearActive : years[0],
    businessType: profile?.businessType || 'murshe',
    creditPoints: profile?.creditPoints ?? 2.25,
    knownAdvances: '',
    defaultScenario: 'expected',
    privacy: { localOnly: true, biometricLock: false },
  });

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  function next() {
    if (step === 2) {
      const { valid, errors: e } = validateProfile(form);
      if (!valid) {
        setErrors(e);
        return;
      }
    }
    setErrors({});
    if (step < STEPS.length - 1) setStep(step + 1);
    else finish();
  }

  function finish() {
    updateProfile({
      displayName: form.displayName,
      taxYearActive: Number(form.taxYearActive),
      businessType: form.businessType,
      creditPoints: Number(form.creditPoints),
      defaultScenario: form.defaultScenario,
      onboardingComplete: true,
      privacy: { ...profile?.privacy, ...form.privacy },
    });
    // Reload so the active tax year's data is (re)fetched for the saved profile.
    reload();
    navigate('/dashboard');
  }

  return (
    <div style={{ padding: '18px 22px 24px', display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      {/* progress */}
      <div style={{ display: 'flex', gap: 5, marginBottom: 22 }}>
        {STEPS.map((s, i) => (
          <div
            key={s}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              background: i <= step ? tokens.color.brand : tokens.color.trackBg,
              transition: 'background .3s',
            }}
          />
        ))}
      </div>

      <div style={{ font: `800 22px ${tokens.font.family}`, color: tokens.color.brand, marginBottom: 4 }}>מַקְדָּמָה</div>
      <div style={{ font: `600 13px ${tokens.font.family}`, color: tokens.color.muted, marginBottom: 22 }}>
        שלב {step + 1} מתוך {STEPS.length} · {STEPS[step]}
      </div>

      <div style={{ flex: 1 }}>
        {step === 0 && (
          <>
            <Field label="איך לפנות אליך?">
              <TextInput
                value={form.displayName}
                onChange={(e) => set({ displayName: e.target.value })}
                placeholder="השם שלך"
              />
            </Field>
            <Field label="שנת מס" error={errors.taxYearActive}>
              <Select value={form.taxYearActive} onChange={(e) => set({ taxYearActive: e.target.value })}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Select>
            </Field>
          </>
        )}

        {step === 1 && (
          <Field label="סוג העוסק" error={errors.businessType} hint="ניתן לשנות בהמשך בהגדרות">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {Object.entries(BUSINESS_TYPES).map(([key, label]) => (
                <ChoiceRow
                  key={key}
                  selected={form.businessType === key}
                  onClick={() => set({ businessType: key })}
                  title={label}
                  desc={key === 'patur' ? 'עד תקרת המחזור השנתית' : 'מעל התקרה / גובה מע״מ'}
                />
              ))}
            </div>
          </Field>
        )}

        {step === 2 && (
          <Field
            label="נקודות זיכוי"
            error={errors.creditPoints}
            hint="⚪ ברירת מחדל: 2.25 לגבר / 2.75 לאישה — ניתן לשינוי"
          >
            <TextInput
              type="number"
              step="0.25"
              value={form.creditPoints}
              onChange={(e) => set({ creditPoints: e.target.value })}
            />
          </Field>
        )}

        {step === 3 && (
          <Field label="מקדמות שנקבעו (אם ידועות)" hint="סכום המקדמה החודשית שקבעה רשות המסים — לא חובה">
            <TextInput
              type="number"
              value={form.knownAdvances}
              onChange={(e) => set({ knownAdvances: e.target.value })}
              placeholder="לדוגמה 1,500"
            />
          </Field>
        )}

        {step === 4 && (
          <div>
            <div
              style={{
                background: '#fff',
                border: `1px solid ${tokens.color.hairline}`,
                borderRadius: tokens.radius.lg,
                padding: '16px 16px',
              }}
            >
              <div style={{ fontSize: 26, marginBottom: 8 }}>🔒</div>
              <div style={{ font: `800 15px ${tokens.font.family}`, color: tokens.color.ink, marginBottom: 6 }}>
                הנתונים נשמרים במכשירך
              </div>
              <div style={{ font: `500 13px/1.6 ${tokens.font.family}`, color: tokens.color.inkMuted }}>
                איננו מתחברים לבנק, לרשות המסים או לביטוח לאומי. כל ההזנה ידנית, והמידע נשאר אצלך. אפשר לייצא או למחוק הכול בכל רגע.
              </div>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 14, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.privacy.biometricLock}
                onChange={(e) => set({ privacy: { ...form.privacy, biometricLock: e.target.checked } })}
                style={{ width: 18, height: 18, accentColor: tokens.color.brand }}
              />
              <span style={{ font: `600 13px ${tokens.font.family}`, color: tokens.color.inkMuted }}>
                הפעל נעילה ביומטרית לכניסה לאפליקציה
              </span>
            </label>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)} style={{ flex: 1 }}>
            הקודם
          </Button>
        )}
        <Button onClick={next} style={{ flex: 2 }}>
          {step === STEPS.length - 1 ? 'סיום והתחלה' : 'המשך'}
        </Button>
      </div>
    </div>
  );
}

function ChoiceRow({ selected, onClick, title, desc }) {
  return (
    <button
      onClick={onClick}
      style={{
        textAlign: 'start',
        border: `1.5px solid ${selected ? tokens.color.brand : tokens.color.hairlineStrong}`,
        background: selected ? 'color-mix(in oklab, #14312a 5%, #fff)' : '#fff',
        borderRadius: tokens.radius.md,
        padding: '13px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
      }}
    >
      <span
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          border: `2px solid ${selected ? tokens.color.brand : tokens.color.faint}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 'none',
        }}
      >
        {selected && <span style={{ width: 10, height: 10, borderRadius: '50%', background: tokens.color.brand }} />}
      </span>
      <span>
        <span style={{ display: 'block', font: `700 13.5px ${tokens.font.family}`, color: tokens.color.ink }}>{title}</span>
        <span style={{ display: 'block', font: `500 11.5px ${tokens.font.family}`, color: tokens.color.muted }}>{desc}</span>
      </span>
    </button>
  );
}
