import { useNavigate } from 'react-router-dom';
import { useAppData } from '../context/AppDataContext.jsx';
import { LoadingState } from '../components/ui/States.jsx';
import ScreenHeader from '../components/layout/ScreenHeader.jsx';
import Button from '../components/ui/Button.jsx';
import { storage } from '../services/storageService.js';
import { BUSINESS_TYPES } from '../config/constants.js';
import { tokens } from '../styles/tokens.js';

const VARIANTS = [
  ['1a', 'כרטיסים קלאסי'],
  ['1b', 'המספר האחד'],
  ['1c', 'ציר הזמן'],
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { status, profile, rulePack, updateProfile } = useAppData();

  if (status === 'loading' || !profile) return <LoadingState />;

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
    if (confirm('למחוק את כל הנתונים מהמכשיר? פעולה זו אינה הפיכה.')) {
      storage.wipeAll();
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
        <Row label="שנת מס פעילה" value={profile.taxYearActive} />
        <Row label="סוג עוסק" value={BUSINESS_TYPES[profile.businessType]} />
        <Row label="נקודות זיכוי" value={profile.creditPoints} />
        <Button variant="secondary" full style={{ marginTop: 10 }} onClick={() => navigate('/onboarding')}>
          עריכת פרטים
        </Button>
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
            מחיקת הכול
          </Button>
        </div>
      </Section>

      <Section title="כלים">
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
